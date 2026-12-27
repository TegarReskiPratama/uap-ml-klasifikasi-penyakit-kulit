"""Uji lokal opsional pada data asli berizin. Cetak hanya ringkasan numerik."""
from __future__ import annotations

import argparse
import csv
import io
import json
from pathlib import Path
import re
import sys
import time
import zipfile

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import explanations, inference, models, photos


def _rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def _require(ok, reason):
    if not ok:
        raise ValueError(reason)


def _peak_mib():
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes as w

        class Counters(ctypes.Structure):
            _fields_ = [("cb", w.DWORD), ("faults", w.DWORD)] + [
                (key, ctypes.c_size_t) for key in "peak rss paged p np np2 page peakpage".split()
            ]

        pc = Counters()
        pc.cb = ctypes.sizeof(pc)
        proc = ctypes.windll.kernel32.GetCurrentProcess
        proc.restype = w.HANDLE
        memory = ctypes.windll.psapi.GetProcessMemoryInfo
        memory.argtypes = [w.HANDLE, ctypes.POINTER(Counters), w.DWORD]
        return pc.peak / 2**20 if memory(proc(), ctypes.byref(pc), pc.cb) else None
    import resource

    unit = 2**20 if sys.platform == "darwin" else 2**10
    return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / unit


def _input(archive, row):
    entry = archive.getinfo(row["path"])
    _require(0 < entry.file_size == int(row["bytes"]) <= photos.FILE_MB * photos.MIB, "Ukuran sumber berbeda.")
    upload = io.BytesIO(archive.read(entry))
    upload.name = entry.filename
    decoded = photos.preview(upload)
    _require(decoded["_digest"] == row["sha256"], "Checksum foto berbeda.")
    return upload, photos.decode_png(decoded["input"])


def _predict(bundle, image):
    ranking = inference.predict_image(image, bundle)
    explanations.validate_scores(ranking, bundle[1])
    return np.array([s["probability"] for s in sorted(ranking, key=lambda s: s["class_id"])])


def _prediction_test(run, archive, index, bundle):
    tag = bundle[1]["tag"]
    validation = _rows(run / "evaluation/reload_ids.csv")
    _require(len({r["image_id"] for r in validation}) == len(validation) == 32, "ID validasi berbeda.")
    delta = 0.0
    for record in validation:
        row = index[record["image_id"]]
        _require(row["split"] == "validation", "Split reload salah.")
        raw, image = _input(archive, row)
        direct, app = _predict(bundle, raw), _predict(bundle, image)
        _require(direct.argmax() == app.argmax(), "Top-1 hasil praproses berbeda.")
        delta = max(delta, float(abs(direct - app).max()))
    _require(delta <= 1e-4, "Galat praproses melampaui toleransi.")
    with np.load(run / "evaluation" / f"{tag}_prob.npz", allow_pickle=False) as ref:
        ids, probs, y = ref["ids"], ref["probs"], ref["y"]
        _require(str(ref["tag"]) == tag and len(set(ids)) == len(ids) == 3961
                 and probs.shape == (3961, 10) and np.isfinite(probs).all()
                 and np.all((probs >= 0) & (probs <= 1)) and np.allclose(probs.sum(1), 1, atol=1e-5)
                 and y.shape == (3961,) and all(index[k]["split"] == "test"
                 and int(index[k]["class_id"]) == y[i] for i, k in enumerate(ids)), "NPZ test tidak sesuai.")
    predicted, times = [], []
    for key in ids[:32]:
        _, image = _input(archive, index[key])
        t0 = time.perf_counter()
        predicted.append(_predict(bundle, image))
        times.append(1000 * (time.perf_counter() - t0))
    diff = float(abs(np.asarray(predicted) - probs[:32]).max())
    _require(np.array_equal(np.argmax(predicted, 1), probs[:32].argmax(1)) and diff <= 1e-4,
             "Top-1 atau probabilitas test berbeda di luar toleransi.")
    print(json.dumps(dict(tag=tag, validasi=32, galat_praproses=delta, test=32, galat_test=diff,
                          rerata_ms=float(np.mean(times)), median_ms=float(np.median(times)))), flush=True)


def _xai_test(run, archive, index, bundles, full):
    from scipy.stats import spearmanr

    root = run / "xai/9b273b951b78"
    key = _rows(root / "subset.csv")[1]["image_id"]
    target = int(index[key]["class_id"])
    _, image = _input(archive, index[key])
    rows = _rows(root / "timing_and_mass.csv")
    start, cpu = time.perf_counter(), time.process_time()
    for budget, params in explanations.BUDGETS.items():
        if budget == "Standar" and not full:
            break
        for bundle in bundles.values():
            tag = bundle[1]["tag"]
            probability = _predict(bundle, image)[target]
            for method in explanations.METHODS:
                r = inference.explain_image(bundle, image, target, method, seed=42, blur=31, **params)
                m = r["map"]
                diff = float(abs(probability - r["probability"]))
                _require(r["target"] == target and r["status"] == "ok" and r["method"] == method
                         and diff <= 1e-4 and m.shape == (224, 224) and np.isfinite(m).all()
                         and np.min(m) != np.max(m), "Peta atau skor target tidak sesuai.")
                checks = dict(tag=tag, metode=method, mode=budget, detik=r["seconds"], galat_target=diff)
                if budget == "Standar":
                    row, = [x for x in rows if x["image_id"] == key and x["tag"] == tag
                            and x["method"] == method and x["seed"] == "42" and x["brightness"] == "1.0"
                            and x["status"] == "ok" and int(x["target"]) == target]
                    _require(re.fullmatch(r"[0-9a-f]{28}\.npz", row["cache"]), "Nama peta tidak valid.")
                    with np.load(root / tag / row["cache"], allow_pickle=False) as source:
                        reference = source["map"]
                    rho = float(spearmanr(m.ravel(), reference.ravel()).statistic)
                    checks.update(galat_peta=float(abs(m - reference).max()), spearman=rho)
                    _require(np.isfinite(rho) and abs(probability - float(row["target_p"])) <= 1e-4,
                             "Periksa peta dan probabilitas acuan.")
                print(json.dumps(checks, allow_nan=False), flush=True)
    print(json.dumps(dict(detik_xai=time.perf_counter() - start, detik_cpu=time.process_time() - cpu,
                          puncak_proses_MiB=_peak_mib())), flush=True)


def check(run, archive_path, full):
    split = json.loads((run / "splits/lock.json").read_bytes())
    _require(split["id"] == "6b1cffbe5870d342d118f64efa151c1e0b8847ac28088b812e8a1eddabb1e046",
             "Fingerprint pembagian data berbeda.")
    index = {row["image_id"]: row for row in _rows(run / "splits/manifest.csv")}
    _require(len(index) == 26412, "Jumlah citra tidak sesuai.")
    with zipfile.ZipFile(archive_path) as archive:
        _require(len(set(archive.namelist())) == len(archive.infolist()), "Anggota ZIP ganda.")
        bundles = {arch: models.bundle(arch) for arch in models.PINS}
        for bundle in bundles.values():
            _prediction_test(run, archive, index, bundle)
        _xai_test(run, archive, index, bundles, full)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run", required=True, type=Path, help="Folder lengkap run 01_da4ec591c01c.")
    parser.add_argument("--archive", required=True, type=Path, help="ZIP citra asli yang berizin.")
    parser.add_argument("--full", action="store_true", help="Tambahkan XAI Standar dan perbandingan dengan arsip.")
    args = parser.parse_args()
    check(args.run, args.archive, args.full)

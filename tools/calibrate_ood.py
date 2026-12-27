"""Kalibrasi lokal untuk satu run UAP dan subset Open Images berizin.

Gunakan --help dan docs/OOD.md. Hanya statistik agregat yang ditulis.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy.fftpack import dct
from sklearn.metrics import roc_auc_score

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import domain_check as domain, models

MANIFEST = "de9debfafce99e4128c0a025652741e3f38558b52922c7be70a36fc934ca4ca4"
GROUPS = {
    "oi_bangunan": {"Building", "House"},
    "oi_fauna": {"Dog", "Cat", "Bird", "Fish", "Horse", "Animal", "Elephant"},
    "oi_transport": {"Vehicle", "Car", "Boat", "Truck", "Bus", "Airplane", "Land vehicle"},
    "oi_vegetasi": {"Tree", "Plant", "Flower"},
}
PARTS = ("kalibrasi", "laporan")
QUANTILES = {"edge": .99, "flat": .995, "projection": .95, "msp": .95, "energy": .99}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def rows(file):
    with file.open(encoding="utf-8-sig", newline="") as stream:
        yield from csv.DictReader(stream)


def inside(root, relative):
    path = (root / relative).resolve(strict=True)
    require(path.is_relative_to(root.resolve()) and path.is_file(), "Jalur citra di luar sumber.")
    return path


def partition(records):
    """Kontrak antarbagian. Identitas dan asal disimpan hanya selama audit."""
    seen = {}
    for row in records:
        require(row["part"] in PARTS and row["source"], "Bagian atau sumber kosong.")
        for key in ("sha", "group"):
            value = row[key]
            require(value, "Grup atau SHA-256 kosong.")
            previous = seen.setdefault((key, value), row["part"])
            require(previous == row["part"], "Irisan citra atau grup antarbagian.")
    require(len({r["sha"] for r in records}) == len(records), "Duplikat berkas.")
    for part in PARTS:
        labels = Counter(r["label"] for r in records if r["part"] == part)
        require(set(labels) == set(range(-1, 10)), "Cakupan kelas tidak lengkap.")
        for group in GROUPS:
            n = sum(r["part"] == part and r["source"] == group for r in records)
            require(n >= 50, "Sedikitnya 50 foto per kelompok dan bagian diperlukan untuk protokol ini.")


def validation(manifest, images, assignment):
    require(hashlib.sha256(manifest.read_bytes()).hexdigest() == MANIFEST,
            "Gunakan manifest asli 01_da4ec591c01c dengan urutan dan byte sumber.")
    full = list(rows(manifest))
    used = {}
    for r in full:
        for key in ("group_id", "sha256", "image_id"):
            previous = used.setdefault((key, r[key]), r["split"])
            require(previous == r["split"], "Kebocoran split pada manifest asal.")
    subset = [r for r in full if r["split"] == "validation"]
    require(len(subset) == 3962, "Ukuran validation berubah.")
    # Pakai pembagian yang sudah dicatat sebelum menghitung skor baru.
    if assignment:
        split = json.loads(assignment.read_bytes())["rows"]
        require(len(split) == len(subset), "Panjang pembagian tidak cocok.")
    result = []
    for i, r in enumerate(subset):
        number, group = int(r["class_id"]), r["group_id"]
        if assignment:
            saved = split[i]
            require(saved["kelas"] == number and saved["sumber"] == "validasi"
                    and saved["peran"] == "in", "Urutan pembagian tidak cocok.")
            part = saved["bagian"]
        else:
            # Kebutuhan kalibrasi mandiri. Jangan mencampur hasil dengan partisi rilis.
            part = PARTS[hashlib.sha256(("bricklab-1/" + group).encode()).digest()[0] % 2]
        result.append(dict(path=inside(images, r["path"]), part=part, label=number,
                           source="validasi", group=group, sha=r["sha256"], ph=r["phash"]))
    return result, {r["sha256"] for r in full}, {int(r["phash"], 16) for r in full}


def open_images(root, known):
    credits = json.loads((root / "kredit-lokal.json").read_bytes())
    lookup = {r["kode"]: r for r in credits}
    require(len(credits) == len(lookup), "ID eksternal berulang.")
    with (root / "classes.csv").open(encoding="utf-8-sig", newline="") as stream:
        names = dict(csv.reader(stream))
    confirmed, boxes = set(), set()
    for table, subset in (("val", "validation"), ("test", "test")):
        for row in rows(root / f"{table}.csv"):
            uid = row["ImageID"]
            if uid in lookup:
                ref = lookup[uid]
                require(row["Subset"] == ref["subset"] == subset
                        and row["OriginalMD5"] == ref["md5"]
                        and row["License"] == ref["license"] == "https://creativecommons.org/licenses/by/2.0/"
                        and row["AuthorProfileURL"] == ref["author"]
                        and row["OriginalLandingURL"] == ref["url"], "Metadata kredit tidak cocok.")
                confirmed.add(uid)
        for row in rows(root / ("val_bbox.csv" if table == "val" else "bbox.csv")):
            uid = row["ImageID"]
            if (uid in lookup and lookup[uid]["subset"] == subset and float(row["Confidence"]) > 0
                    and names.get(row["LabelName"]) in GROUPS[lookup[uid]["kategori"]]):
                boxes.add(uid)
    require(confirmed == boxes == set(lookup), "Anotasi atau lisensi tidak lengkap.")
    result = []
    for r in credits:
        uid = r["kode"]
        require(re.fullmatch("[0-9a-f]{16}", uid) and r["sha256"] not in known, "Nama atau SHA eksternal bermasalah.")
        result.append(dict(path=inside(root, f"openimages/{uid}.jpg"), label=-1,
                           part="kalibrasi" if r["subset"] == "validation" else "laporan",
                           group=r["author"], source=r["kategori"], sha=r["sha256"],
                           md5=r["md5"], url=r["url"]))
    for k in ("url", "md5"):
        require(len({r[k] for r in result}) == len(result), "Foto sumber berulang.")
    return result


def phash(image):
    gray = image.convert("L").resize((32, 32), Image.Resampling.LANCZOS)
    coeff = dct(dct(np.asarray(gray).astype(float), axis=0), axis=1)[:8, :8]
    return np.packbits(coeff > np.median(coeff)).tobytes().hex()


def load(row):
    with row["path"].open("rb") as stream:
        require(hashlib.file_digest(stream, "sha256").hexdigest() == row["sha"], "Citra lokal berubah.")
    with Image.open(row["path"]) as im:
        require(im.width * im.height <= 45_000_000, "Citra terlalu besar.")
        ph = phash(im)
        require(ph == row.get("ph", ph), "Sidik perseptual tidak sesuai.")
        rgb = ImageOps.exif_transpose(im).convert("RGB").resize((224, 224), Image.Resampling.BILINEAR)
        return rgb, domain.texture(rgb), int(ph, 16)


def distance(a, b):
    gap = min((x ^ y).bit_count() for x in a for y in b)
    require(gap > 4, "Temuan pHash sangat mirip. Periksa dan kelompokkan sumber.")
    return gap


def leakage(records, hashes, known):
    values = {}
    for row, ph in zip(records, hashes, strict=True):
        key = (row["label"] == -1, row["part"])
        values.setdefault(key, set()).add(ph)
    a, b = PARTS
    return dict(min_phash_id=distance(values[False, a], values[False, b]),
                min_phash_ood=distance(values[True, a], values[True, b]),
                min_phash_cross=distance(known, values[True, a] | values[True, b]),
                distinct_groups={p: {k: len({r["group"] for r in records
                                             if r["part"] == p and ((r["label"] < 0) == (k == "ood"))})
                                     for k in ("id", "ood")} for p in PARTS},
                overlap_sha256=0, overlap_groups=0)


def collect(records, device):
    from core.inference import load_bundle, prepare_image
    import torch

    torch.set_num_threads(min(torch.get_num_threads(), 4))
    loaded = {}
    output = {}
    for arch in domain.DIM:
        models.verify(arch)
        net, cfg = load_bundle(models.ROOT / arch, device=device)
        require(domain.digest(cfg) == models.PINS[arch][0], "Konfigurasi berubah.")
        loaded[arch] = net, cfg
        output[arch], output[arch + "_f"] = [], []
    textures, hashes = [], []
    with ThreadPoolExecutor(4) as pool:
        for start in range(0, len(records), 16):
            batch = list(pool.map(load, records[start:start + 16]))
            textures.extend(x[1] for x in batch)
            hashes.extend(x[2] for x in batch)
            for arch, (net, cfg) in loaded.items():
                x = torch.cat([prepare_image(img, cfg) for img, _, _ in batch]).to(device)
                z, f = domain.forward(net, x)
                output[arch].append(z)
                output[arch + "_f"].append(f)
            if start % 512 == 0:
                print(f"Sudah dihitung {start + len(batch)} dari {len(records)}", flush=True)
    return {k: np.concatenate(v) for k, v in output.items()}, np.asarray(textures), hashes


def rules(values, selected):
    result = {}
    for k, v in values.items():
        require(np.isfinite(v).all(), "Skor tidak berhingga.")
        a, b, limit = np.quantile(v[selected], [.25, .75, QUANTILES[k]])
        require(b > a, "Sebaran kalibrasi tidak memadai.")
        result[k] = dict(limit=float(limit), iqr=float(b - a), quantile=QUANTILES[k])
    return result


def measure(score, known, held, correct, sources):
    accepted = score <= 0
    pos = held & ~known
    neg = held & known
    n_accepted = int((accepted & neg).sum())
    result = dict(auroc_ood=float(roc_auc_score(~known[held], score[held])),
                  false_accept_ood=int((accepted & pos).sum()), far=float(accepted[pos].mean()),
                  false_reject_id=int((~accepted & neg).sum()), frr=float((~accepted[neg]).mean()),
                  accepted_id=n_accepted, coverage=float(accepted[neg].mean()),
                  accepted_ood_by_source={k: int((accepted & pos & (sources == k)).sum()) for k in GROUPS})
    if correct is not None:
        result["correct_accepted_id"] = int((accepted & neg & correct).sum())
        result["accuracy_accepted_id"] = (result["correct_accepted_id"] / n_accepted if n_accepted else None)
    return result


def calibrate(records, activations, texture, audit, device, allocation):
    labels = np.asarray([r["label"] for r in records])
    sources = np.asarray([r["source"] for r in records])
    selected = np.asarray([r["part"] == PARTS[0] for r in records])
    known = labels >= 0
    cal = selected & known
    counts = {p: dict(Counter(r["source"] for r in records if r["part"] == p)) for p in PARTS}
    values = dict(zip(domain.COMMON, texture.T, strict=True))
    common = rules(values, cal)
    common_score = domain.margin(values, common)
    doc = dict(version=domain.VERSION, created_utc=datetime.now(timezone.utc).isoformat(timespec="seconds"),
               run="01_da4ec591c01c", manifest_sha256=MANIFEST, device=device, allocation=allocation,
               source_id="validation", source_ood="Open Images V5 bbox + metadata 2018-04, CC BY 2.0",
               partition_sha256=domain.digest([(r["sha"], r["part"]) for r in records]),
               temperature=1., direction="reject_above", common=common,
               samples=counts, audit=audit, models={})
    frozen = {}
    for arch in domain.DIM:
        cfg = models.CONFIG[arch]
        f = activations[arch + "_f"]
        # Centroid kedua kelompok dihitung di bagian kalibrasi saja.
        direction = (domain.normalize(domain.normalize(f[selected & ~known]).mean(axis=0))
                     - domain.normalize(domain.normalize(f[cal]).mean(axis=0)))
        v = domain.scores(activations[arch], f, direction, doc["temperature"])
        limits = rules(v, cal)
        doc["models"][arch] = dict(tag=cfg["tag"], sha256=cfg["sha256"],
                                   config_sha256=domain.digest(cfg),
                                   preprocess={k: cfg[k] for k in ("image", "size", "mean", "std")},
                                   rules=limits, projection=direction.tolist())
        frozen[arch] = {k: domain.margin(v, {k: limits[k]}) for k in limits}
        frozen[arch]["combined"] = np.maximum(common_score, domain.margin(v, limits))
    # Bagian laporan baru diukur sesudah kedua aturan ditetapkan.
    report = dict(version=domain.VERSION, config_sha256=domain.digest(doc), samples=counts,
                  common=measure(common_score, known, ~selected, None, sources), models={})
    for arch, methods in frozen.items():
        correct = activations[arch].argmax(axis=1) == labels
        report["models"][arch] = {k: measure(v, known, ~selected, correct, sources) for k, v in methods.items()}
    return doc, report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, required=True, help="splits/manifest.csv yang asli")
    parser.add_argument("--images", type=Path, required=True, help="Induk IMG_CLASSES")
    parser.add_argument("--ood", type=Path, required=True, help="Direktori Open Images dan kredit lokal")
    parser.add_argument("--assignment", type=Path, help="Pembagian validasi terdahulu, tanpa membaca skor")
    parser.add_argument("--out", type=Path, required=True, help="Direktori baru atau kosong, di luar aplikasi")
    parser.add_argument("--device", choices=("cpu", "cuda"), default="cpu")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    require(not any(args.out.iterdir()), "Pilih direktori kosong agar hasil lama tetap utuh.")
    records, known, original = validation(args.manifest, args.images, args.assignment)
    records += open_images(args.ood, known)
    partition(records)
    features, texture, hashes = collect(records, args.device)
    audit = leakage(records, hashes, original)
    doc, report = calibrate(records, features, texture, audit, args.device,
                            "prespecified" if args.assignment else "group_hash_v1")
    for name, obj in [("ood_config", doc), ("ood_metrics", report)]:
        (args.out / f"{name}.json").write_text(json.dumps(obj, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    print("Tinjau hasil sebelum memperbarui CONFIG_DIGEST.", domain.digest(doc))


if __name__ == "__main__":
    main()


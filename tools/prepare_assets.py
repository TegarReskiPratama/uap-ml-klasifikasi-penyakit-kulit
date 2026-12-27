"""Bangun arsip publik dari eksperimen terkunci. Tidak mengekstrak kode atau bobot."""
import argparse
import csv
import hashlib
import io
import json
import os
from collections import Counter
from pathlib import Path
import stat
import tempfile
import zipfile

TRUST = json.loads(Path(__file__).with_name("research_checksums.json").read_text("utf8"))["run"]
SHORT = "Atopic BCC BKL Eczema Nevi Melanoma Psoriasis Seborrheic Tinea Warts".split()
TAGS = [a + "-" + b + s for a in ("CN", "RN") for b in "OG" for s in "12"]
SELECTED = ["CN-O2", "RN-O2"]
XAI = "xai/9b273b951b78/"
MIB = 1 << 20


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def digest(b):
    return hashlib.sha256(b).hexdigest()


def safe(name):
    parts = name.replace("\\", "/").removesuffix("/").split("/")
    for p in parts:
        require(p and p not in (".", "..") and ":" not in p and p == p.rstrip(". ")
                and not any(ord(c) < 32 for c in p), "Jalur anggota tidak aman")
    return "/".join(parts)


def check_link(path):
    require(not path.is_symlink() and not getattr(path, "is_junction", lambda: False)(),
            "Tautan simbolik atau junction tidak diizinkan")


def source_files(path):
    """Baca hanya anggota yang diizinkan. Nama anggota tidak pernah menjadi tujuan ekstraksi."""
    check_link(path)
    files, seen = {}, set()

    def register(name, size, read):
        name = safe(name)
        require(name.casefold() not in seen, "Nama berkas ganda")
        seen.add(name.casefold())
        require(len(seen) <= 150000, "Terlalu banyak anggota")
        suffix = "/".join(name.split("/")[-3:])
        for rel in (suffix, "/".join(name.split("/")[-2:]), name.split("/")[-1]):
            if rel in TRUST:
                require(rel not in files, f"Berkas ganda {rel}")
                require(size <= (120 if rel.endswith(".pt") else 16)*MIB, "Ukuran di luar batas")
                files[rel] = (name[:-len(rel)], size, read)
                return

    if path.is_dir():
        for directory, dirs, names in os.walk(path):
            for name in dirs + names:
                check_link(Path(directory) / name)
            for name in names:
                f = Path(directory) / name
                register(f.relative_to(path).as_posix(), f.stat().st_size, f.read_bytes)
    else:
        with zipfile.ZipFile(path) as z:
            for item in z.infolist():
                safe(item.filename)
                require(not stat.S_ISLNK(item.external_attr >> 16) and not item.flag_bits & 1,
                        "ZIP berisi symlink atau berkas terenkripsi")
                if not item.is_dir():
                    register(item.filename, item.file_size, lambda entry=item: z.read(entry))
            return verify(files, len(seen))
    return verify(files, len(seen))


def read_csv(data):
    reader = csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    require(reader.fieldnames and len(set(reader.fieldnames)) == len(reader.fieldnames), "Header CSV tidak sah")
    return list(reader)


def verify(files, count):
    require(files and len({v[0] for v in files.values()}) == 1, "Sumber tidak dikenal atau akar eksperimen ganda")
    accepted, data, rejected = {}, {}, []
    for name, (_, size, read) in files.items():
        content = read()
        if digest(content) != TRUST[name] or len(content) != size:
            rejected.append(name)
            continue
        accepted[name] = dict(bytes=size, sha256=TRUST[name])
        if not name.startswith("deployment/") or name.endswith("config.json"):
            data[name] = content
    if "daftar_berkas.csv" in data:
        for row in read_csv(data["daftar_berkas.csv"]):
            f = safe(row["file"])
            if accepted.get(f) != dict(bytes=int(row["bytes"]), sha256=row["sha256"]):
                rejected.append(f)
    missing = sorted(set(TRUST) - set(files) - {"daftar_berkas.csv"})
    print(f"Diterima {len(accepted)}, diabaikan {count-len(files)}, ditolak {len(set(rejected))}, belum tersedia {len(missing)}")
    if missing:
        print("Tidak ada", ", ".join(missing))
    require(not rejected, "Karantina, checksum atau ukuran berbeda untuk " + ", ".join(sorted(set(rejected))))
    return data, accepted


def numeric(v):
    if v in ("", "NA", "NaN"):
        return None
    if v in ("True", "False"):
        return v == "True"
    try:
        return int(v)
    except ValueError:
        try:
            return float(v)
        except ValueError:
            return v


def diagnostics(content, tag, lock, test, matrix, metric):
    import numpy as np
    from sklearn.metrics import roc_curve, auc
    with np.load(io.BytesIO(content), allow_pickle=False) as z:
        require(set(z.files) == set("ids y probs key tag ms batch device".split()), "Skema NPZ salah")
        require(z["tag"].item() == tag and z["key"].item() == lock["id"], "Kunci test salah")
        ids, y, probs = z["ids"].tolist(), z["y"], z["probs"].astype(np.float64)
    require(ids == lock["ordered_ids"] and len(set(ids)) == len(ids) == 3961, "ID test atau urutan salah")
    require(y.dtype.kind in "iu" and y.tolist() == [test[i] for i in ids] and set(y) == set(range(10)), "Label salah")
    require(probs.shape == (3961, 10) and np.isfinite(probs).all() and probs.min() >= 0
            and probs.max() <= 1 and np.allclose(probs.sum(1), 1, rtol=0, atol=1e-5), "Probabilitas salah")
    pred = probs.argmax(1)
    require(np.array_equal(np.bincount(y*10 + pred, minlength=100).reshape(10, 10), matrix), "Matriks berbeda")
    conf, hit = probs.max(1), y == pred
    bins = []
    idx = np.minimum((10*conf).astype(int), 9)
    for k in range(10):
        mask = idx == k
        bins.append(dict(lo=k/10, hi=(k+1)/10, n=int(mask.sum()),
                         confidence=float(conf[mask].mean()) if mask.any() else None,
                         accuracy=float(hit[mask].mean()) if mask.any() else None))
    ece = sum(a["n"]*abs(a["confidence"] - a["accuracy"]) for a in bins if a["n"]) / len(y)
    curves = []
    for k in range(10):
        fp, tp, _ = roc_curve(y == k, probs[:, k])
        curves.append(dict(auc=float(auc(fp, tp)), xy=np.column_stack((fp, tp)).round(6).tolist()))
    require(abs(np.mean([c["auc"] for c in curves]) - metric["auc_ovr_macro"]) < 1e-7, "AUC tidak cocok")
    return dict(bins=bins, ece=ece, roc=curves,
                logloss=float(-np.log(probs[np.arange(len(y)), y].clip(1e-15, 1)).mean()),
                brier=float(((probs - np.eye(10)[y])**2).sum(1).mean()))


def aggregate(data):
    def table(name, n=None):
        rows = read_csv(data[name + ".csv"])
        require(n is None or len(rows) == n, "Jumlah baris salah " + name)
        return [{k: numeric(v) for k, v in row.items()} for row in rows]

    def obj(name):
        return json.loads(data[name + ".json"].decode("utf-8-sig"))

    classes = table("audit/jumlah", 10)
    for i, (c, s, w) in enumerate(zip(classes, table("splits/distribusi", 10), table("logs/bobot_train", 10))):
        require(c["class_id"] == s["class_id"] == i and c["kelas"] == w["kelas"]
                and c["lolos"] == s["train"]+s["validation"]+s["test"] and w["n_train"] == s["train"],
                "Urutan kelas atau distribusi berbeda")
        c.update(s, short=SHORT[i], weight=w["bobot_CE"])
    require([sum(row[k] for row in classes) for k in ("arsip","lolos","train","validation","test")]
            == [27153,26412,18489,3962,3961], "Total split tidak cocok")
    metrics = table("evaluation/metrik", 8)
    valid = table("evaluation/peringkat_validasi", 8)
    require([a["tag"] for a in metrics] == TAGS and all(a["n"] == 3961 for a in metrics), "Tag test berbeda")
    require([a["tag"] for a in sorted(valid, key=lambda a: (-a["macro_f1"], a["loss"])) if a["tag"][:2]=="CN"][:1] == ["CN-O2"]
            and next(a["tag"] for a in valid if a["tag"].startswith("RN")) == "RN-O2", "Pilihan tidak cocok")
    for tag in SELECTED:
        if "deployment/"+tag[:2]+"/config.json" in data:
            cfg = obj("deployment/"+tag[:2]+"/config")
            require(cfg["classes"] == [r["kelas"] for r in classes] and cfg["tag"] == tag
                    and cfg["sha256"] == TRUST["deployment/"+tag[:2]+"/model.pt"], "Paket ekspor berbeda")
    audit = dict(exact_duplicate=501, label_conflict=240, candidates=1090, groups=25615, largest=79)
    if "splits/manifest.csv" in data:
        manifest = read_csv(data["splits/manifest.csv"])
        groups = Counter(t["group_id"] for t in manifest)
        require(len(groups)==audit["groups"] and max(groups.values())==audit["largest"], "Jumlah grup salah")
        test = {t["image_id"]: int(t["class_id"]) for t in manifest if t["split"] == "test"}
        require(obj("splits/lock")["id"].startswith("6b1cffbe5870") and len(test)==3961, "Split berbeda")
        if "audit/eksklusi.csv" in data:
            counts = Counter(a["reason"] for a in read_csv(data["audit/eksklusi.csv"]))
            require(all(audit[k] == counts[k] for k in counts), "Eksklusi salah")
    logs, cm, extra = {}, {}, {}
    for m in metrics:
        tag = m["tag"]
        best = next(a for a in valid if a["tag"]==tag)
        rows = table("logs/"+tag)
        require([a["epoch"] for a in rows] == list(range(1, len(rows)+1)) and
                all(a["tag"] == tag for a in rows) and
                abs(rows[best["epoch"]-1]["val_macro_f1"]-best["macro_f1"]) < 1e-8, "Riwayat epoch salah")
        logs[tag] = [{k:v for k,v in row.items() if not k.endswith("urutan")} for row in rows]
        prefix = "evaluation/"+tag
        if prefix+"_cm_d.csv" in data:
            raw, norm = table(prefix+"_cm_d",10), table(prefix+"_cm_2f",10)
            require([r["aktual"] for r in raw] == SHORT and list(raw[0])[1:] == SHORT, "Sumbu kelas salah")
            matrix = [[row[k] for k in SHORT] for row in raw]
            require(all(sum(row)==classes[i]["test"] and all(abs(row[j]/sum(row)-norm[i][k])<1e-9
                        for j,k in enumerate(SHORT)) for i,row in enumerate(matrix)), "Normalisasi salah")
            cm[tag] = matrix
            if prefix+"_prob.npz" in data and "splits/manifest.csv" in data:
                extra[tag] = diagnostics(data[prefix+"_prob.npz"], tag, obj("metadata/test_lock"), test, matrix, m)
    xai = table(XAI+"summary",6)
    coverage = table(XAI+"coverage_by_class",60)
    require(sum(a["valid"] for a in coverage)==600 and len({(a["tag"],a["method"]) for a in xai})==6,
            "Cakupan XAI salah")
    qa = []
    for entry in data["latihan_uap.md"].decode("utf-8-sig").replace("\r","").split("\n\n"):
        if ". **" in entry:
            q, a = entry.split(". **",1)[1].split("**",1)
            qa.append([q,a.strip().replace("**","")])
    require(len(qa)==10, "Latihan tidak lengkap")
    return dict(run="01_da4ec591c01c", version="UAP-2.2-final-1", seed=42, split="6b1cffbe5870",
                selected=SELECTED, classes=classes, metrics=metrics, validation=valid, logs=logs, cm=cm, extra=extra,
                xai=xai, coverage=coverage, fractions=table(XAI+"fidelity_by_fraction",18),
                perClass=table("evaluation/kelas",80), errors=table("evaluation/pasangan_tertukar"),
                deltas={k:table("evaluation/delta_"+k,4) for k in ["Arsitektur","Fine-tuning","Guard"]},
                guard=table("evaluation/intervensi/efek_guard",12), interventions=table("evaluation/intervensi/ringkasan",24),
                internal=obj("watermark/internal"), wm=table("watermark/coverage",2), prevalence=table("watermark/prevalence",30),
                statuses=table("evaluation/akurasi_status",24), modalities=table("evaluation/modalitas",32),
                params=table("metadata/model",4), reload=table("evaluation/reload_cpu",2), qa=qa,
                audit=audit, overlap=table("splits/irisan",3), checks=table("metadata/pemeriksaan_akhir"),
                figures=sorted(name for name in data if name.startswith("figures/")))


def atomic(path, content):
    path.parent.mkdir(exist_ok=True, parents=True)
    for part in (path.absolute(), *path.absolute().parents):
        check_link(part)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(content)
    try:
        os.replace(tmp.name, path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def write_json(path, obj):
    atomic(path,(json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",",":"))+"\n").encode())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--out", type=Path, default=Path("data/public"))
    parser.add_argument("--figures", type=Path, help="Tujuan PNG, bawaan di bawah --out kecuali data/public")
    parser.add_argument("--verify-only", action="store_true")
    args = parser.parse_args()
    data, accepted = source_files(args.source)
    result = aggregate(data)
    print("Validasi selesai. Konfigurasi",len(result["metrics"]), "ROC",len(result["extra"]),
          "peta XAI",sum(t["valid"] for t in result["coverage"]))
    if args.verify_only:
        return
    folder = args.figures or (Path("brick_lab/figures") if args.out.resolve()==Path("data/public").resolve()
                              else args.out/"figures")
    for f in result["figures"]:
        atomic(folder / Path(f).name, data[f])
    write_json(args.out/"research.json", result)
    write_json(args.out/"manifest.json",dict(run=result["run"], split=result["split"], accepted=accepted,
               outputs={"research.json":digest((args.out/"research.json").read_bytes())},
               extra=list(result["extra"]), precision="angka CSV asli, koordinat ROC dibulatkan 6 desimal"))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, zipfile.BadZipFile) as exc:
        raise SystemExit(f"Impor ditolak. {exc}") from None

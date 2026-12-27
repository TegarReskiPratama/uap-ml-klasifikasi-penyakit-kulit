"""Evaluasi tertutup di kohort independen berizin. Tidak mengubah data portal."""
import argparse
import csv
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from core import models, photos


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def validate(manifest, reference, labels):
    # Acuan mencakup semua split, bukan hanya subset test.
    lock = json.loads((ROOT/"tools/research_checksums.json").read_text("utf8"))["run"]
    if hashlib.sha256(reference.read_bytes()).hexdigest() != lock["splits/manifest.csv"]:
        raise ValueError("Manifest pembanding bukan manifest run yang terkunci.")
    original = rows(reference)
    seen = {r["sha256"] for r in original}
    groups = {r["group_id"] for r in original}
    cohort = rows(manifest)
    if not cohort or set(cohort[0]) != {"path","label","group_id","source"}:
        raise ValueError("Skema CSV harus memuat path, label, group_id, source.")
    accepted = []
    base = manifest.resolve().parent
    for i, row in enumerate(cohort, 2):
        group, src = row["group_id"].strip(), row["source"].strip()
        path = Path(row["path"].replace("\\","/"))
        if (not src or not group or group in groups or path.is_absolute() or ".." in path.parts
                or not (base/path).resolve().is_relative_to(base) or (base/path).is_symlink()
                or row["label"] not in labels or not (base/path).is_file()
                or "ismailpromus" in src.lower() or "skin-diseases-image-dataset" in src.lower()):
            raise ValueError(f"Baris {i} gagal pemeriksaan sumber, label, jalur atau grup.")
        image = base / path
        if image.stat().st_size > photos.FILE_MB * photos.MIB:
            raise ValueError(f"Berkas baris {i} terlalu besar.")
        digest = hashlib.sha256(image.read_bytes()).hexdigest()
        if digest in seen:
            raise ValueError(f"Duplikat atau tumpang tindih pada baris {i}.")
        seen.add(digest)
        accepted.append((image, labels.index(row["label"]), digest))
    return accepted


def evaluate(args):
    from sklearn.metrics import accuracy_score, f1_score, confusion_matrix
    import base64
    labels = models.config("CN")["classes"]
    records = validate(args.manifest, args.reference, labels)
    from core.inference import predict_image
    y = [r[1] for r in records]
    ids = sorted(set(y))
    doc = dict(n=len(y), class_ids=ids, classes=labels, scope="Uji eksternal tertutup tanpa gerbang OOD",
               groups=len({r["group_id"] for r in rows(args.manifest)}), results={})
    for a in ("CN","RN"):
        b = models.bundle(a)
        pred = []
        for path, _, digest in records:
            raw = path.read_bytes()
            if hashlib.sha256(raw).hexdigest() != digest:
                raise ValueError("Citra berubah setelah verifikasi.")
            encoded = dict(name=path.name, data=base64.b64encode(raw).decode())
            x = photos.decode_png(photos.preview(encoded)["input"])
            pred.append(predict_image(x,b)[0]["class_id"])
        doc["results"][b[1]["tag"]] = dict(accuracy=float(accuracy_score(y,pred)),
            macro_f1_on_present_classes=float(f1_score(y,pred,labels=ids,average="macro",zero_division=0)),
            confusion=confusion_matrix(y,pred,labels=list(range(10))).tolist())
    if args.out.resolve().is_relative_to(ROOT):
        raise ValueError("Simpan keluaran di luar proyek publik.")
    with args.out.open("x", encoding="utf8") as f:
        json.dump(doc,f,ensure_ascii=False,indent=2,allow_nan=False)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("manifest","reference","out"):
        p.add_argument("--"+name, type=Path, required=True)
    p.add_argument("--reviewed", action="store_true", required=True,
                   help="Izin, label, sumber independen, kemiripan dan pasien telah ditinjau manual.")
    evaluate(p.parse_args())

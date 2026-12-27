"""Validasi ringan tanpa mengimpor tensor atau membuka data pribadi."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from core import domain_check, models


def need(ok, message):
    if not ok:
        raise ValueError(message)


def verify(require_models=False):
    folder = ROOT / "data/public"
    manifest = json.loads((folder / "manifest.json").read_bytes())
    raw = (folder / "research.json").read_bytes()
    need(sha256(raw).hexdigest() == manifest["outputs"]["research.json"], "Checksum agregat")
    r = json.loads(raw)
    need(r["run"] == "01_da4ec591c01c" and r["split"] == "6b1cffbe5870", "Run atau split")
    need([row["class_id"] for row in r["classes"]] == list(range(10)), "Urutan kelas")
    for col, total in zip(("arsip", "lolos", "train", "validation", "test"), (27153,26412,18489,3962,3961)):
        need(sum(row[col] for row in r["classes"]) == total, col)
    expected = {a+"-"+b+c for a in ("CN","RN") for b in "OG" for c in "12"}
    need({x["tag"] for x in r["metrics"]} == expected, "Konfigurasi")
    for row in r["metrics"]:
        tag = row["tag"]
        need(row["n"] == 3961, "Ukuran test")
        if tag in r["cm"]:
            cm = r["cm"][tag]
            need([sum(x) for x in cm] == [x["test"] for x in r["classes"]], "Baris CM")
            need(abs(sum(cm[j][j] for j in range(10))/3961-row["accuracy"]) < 1e-8, "Diagonal CM")
    primary = [x for x in r["xai"] if x["scope"] == "utama"]
    need(len(primary)==6 and sum(x["valid"] for x in r["coverage"])==600, "Cakupan XAI")
    need(all(x["mass_manual"] is None for x in primary), "NA mask manual")
    for name in r["figures"]:
        need(name.startswith("figures/") and Path(name).name == name[8:], "Nama grafik")
        need(sha256((ROOT / "brick_lab" / name).read_bytes()).hexdigest() ==
             manifest["accepted"][name]["sha256"], "Grafik tidak cocok")
    for a in ("CN","RN"):
        cfg = models.config(a)
        need(cfg["classes"] == [x["kelas"] for x in r["classes"]], "Nama kelas "+a)
        need(domain_check.ready(a), "Konfigurasi OOD "+a)
        if require_models or (models.ROOT / a / "model.pt").exists():
            models.verify(a)
            print(a, "bobot lokal terverifikasi")
        else:
            print(a, "tanpa bobot lokal. Gunakan stasiun 01 untuk mengunduh.")
    print("Arsip terverifikasi. 10 kelas, 8 konfigurasi, 3.961 citra uji, 600 peta XAI.")
    return r


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--require-models", action="store_true")
    verify(parser.parse_args().require_models)

"""Kontrak paket CPU run 01_da4ec591c01c. Tidak memuat model saat diimpor."""
from __future__ import annotations

import hashlib
import json
import os
import tempfile
import threading
import time
from functools import lru_cache
from importlib.util import find_spec
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "models"
LOCK = threading.RLock()
RELEASE = ("https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/"
           "releases/download/bobot-v1/")
# Hash JSON kanonis menyertakan semua properti, termasuk urutan kelas,
# praproses, versi, guard, storage, training dan SHA-256 model.pt.
PINS = {
    "CN": ("d8709f5ec0f8fe448595a1af91f4ef513f0a2c5067901f2c5d146febe3cd68f0", 111432335),
    "RN": ("7920db5c0bac2d7a92de8500904ff619d9706a3c76ad779b1e36ebd63cf38da2", 94498105),
}


class PackageError(ValueError):
    """Pesan tetap yang aman ditampilkan kepada pengunjung."""


def config(arch: str, directory: Path | None = None) -> dict:
    if arch not in PINS:
        raise PackageError("Arsitektur tidak didukung.")
    try:
        cfg = json.loads(((directory or ROOT / arch) / "config.json").read_bytes())
    except (ValueError, OSError, RecursionError):
        raise PackageError(f"Model belum tersedia. Periksa models/{arch}/config.json.") from None
    digest = hashlib.sha256(json.dumps(cfg, sort_keys=True).encode()).hexdigest()
    if digest != PINS[arch][0]:
        raise PackageError(f"Konfigurasi {arch} berbeda dari ekspor UAP yang diverifikasi.")
    return cfg


CONFIG = {}
for _arch in PINS:
    try:
        CONFIG[_arch] = config(_arch)
    except PackageError:
        pass  # Mode riset tetap dapat dibuka tanpa paket model.


@lru_cache(maxsize=8)
def _sha256(path, signature):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def verify(arch: str) -> tuple:
    cfg = config(arch)
    path = ROOT / arch / "model.pt"
    try:
        info = path.stat()
        signature = (info.st_size, info.st_mtime_ns, info.st_ctime_ns, info.st_ino)
        if info.st_size != PINS[arch][1] or _sha256(path, signature) != cfg["sha256"]:
            raise PackageError(f"Ukuran atau checksum bobot {arch} tidak cocok. Pulihkan model.pt asli.")
    except OSError:
        raise PackageError(f"Model belum tersedia. Siapkan models/{arch}/model.pt.") from None
    return cfg["sha256"], signature


def inspect(arch: str) -> dict:
    result = dict(ready=False, downloadable=False, tag=f"{arch}-O2")
    try:
        config(arch)
        if not all(find_spec(pkg) for pkg in ("torch", "torchvision")):
            raise PackageError("Model belum tersedia. Pasang torch dan torchvision sesuai requirements.txt.")
        if not (ROOT / arch / "model.pt").exists():
            result["downloadable"] = os.getenv("BRICKLAB_OFFLINE") != "1"
        verify(arch)
    except PackageError as exc:
        result["message"] = str(exc)
    else:
        result.update(ready=True, message="Bobot dan konfigurasi terverifikasi.")
    return result


def _fetch(arch: str, expected: str, path: Path) -> None:
    import requests

    limit = PINS[arch][1]
    start = time.monotonic()
    digest = hashlib.sha256()
    # Destinasi dan nama aset berasal dari registri lokal, tanpa input URL.
    url = f"{RELEASE}{arch}-O2.pt"
    with requests.get(url, stream=True, timeout=(6, 25)) as response:
        response.raise_for_status()
        if not response.url.startswith("https://"):
            raise PackageError("Unduhan memerlukan HTTPS.")
        with path.open("wb") as output:
            for block in response.iter_content(2**20):
                if output.tell() + len(block) > limit or time.monotonic() - start > 180:
                    raise PackageError("Unduhan melampaui batas ukuran atau waktu.")
                digest.update(block)
                output.write(block)
    if path.stat().st_size != limit or digest.hexdigest() != expected:
        raise PackageError("Ukuran atau checksum unduhan tidak cocok. Bobot tidak disimpan.")


def prepare(arch: str) -> None:
    """Hanya setelah permintaan eksplisit. Jangan timpa paket lokal rusak."""
    with LOCK:
        info = inspect(arch)
        if info["ready"]:
            return
        if not info["downloadable"]:
            raise PackageError(info["message"])
        cfg = config(arch)
        dst = ROOT / arch / "model.pt"
        for attempt in range(2):
            try:
                with tempfile.TemporaryDirectory(dir=dst.parent) as folder:
                    path = Path(folder) / "partial"
                    _fetch(arch, cfg["sha256"], path)
                    if not dst.exists():
                        path.replace(dst)
                verify(arch)
                return
            except PackageError:
                raise
            except (OSError, ImportError):
                if attempt:
                    raise PackageError(f"Unduhan {arch} gagal. Periksa jaringan atau pasang model.pt lokal.") from None
                time.sleep(0.5)


@lru_cache(maxsize=1)
def _loader():
    # Dekorator hanya diaktifkan pada pemanggilan model pertama.
    import streamlit as st

    @st.cache_resource(max_entries=2, show_spinner=False)
    def load_model(arch, version):
        from . import inference

        inference.torch.set_num_threads(min(4, inference.torch.get_num_threads()))
        want_gpu = os.getenv("BRICKLAB_DEVICE", "cpu").lower() in {"auto", "cuda"}
        device = "cuda" if want_gpu and inference.torch.cuda.is_available() else "cpu"
        try:
            net, cfg = inference.load_bundle(ROOT / arch, device=device)
        except inference.torch.cuda.OutOfMemoryError:
            inference.torch.cuda.empty_cache()
            net, cfg = inference.load_bundle(ROOT / arch, device="cpu")
        if cfg != config(arch) or cfg["sha256"] != version[0]:
            raise PackageError("Konfigurasi berubah. Muat ulang aplikasi.")
        return net, cfg

    return load_model


def bundle(arch: str):
    with LOCK:
        return _loader()(arch, verify(arch))

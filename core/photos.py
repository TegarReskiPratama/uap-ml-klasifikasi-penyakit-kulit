"""Validasi dan pratinjau dalam memori tiap sesi."""
import base64
import binascii
import hashlib
import io
import json
import os
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

FORMATS = {".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG", ".webp": "WEBP"}
MIB = 2**20


def _limit(key, default, maximum):
    try:
        value = int(os.getenv(key, default))
        return value if 1 <= value <= maximum else default
    except ValueError:
        return default


FILE_MB = _limit("BRICKLAB_FILE_MB", 12, 40)
TOTAL_MB = _limit("BRICKLAB_TOTAL_MB", 40, 100)
PIXELS = _limit("BRICKLAB_MEGAPIXELS", 45, 45) * 1_000_000


class InputError(ValueError):
    """Hanya untuk keterangan yang aman dikirim ke peramban."""


def demo_manifest():
    """Daftar operator hanya untuk contoh berizin dengan label acuan."""
    path = os.getenv("BRICKLAB_DEMO_MANIFEST")
    if not path:
        return {}
    try:
        rows = json.loads(Path(path).read_bytes())
        if isinstance(rows, dict) and rows and all(
            re.fullmatch("[0-9a-f]{64}", digest) and type(label) is int and 0 <= label < 10
            for digest, label in rows.items()
        ):
            return rows
    except (ValueError, OSError, RecursionError):
        pass
    return {}


def _encoded(file):
    value = file.get("data", "")
    if not isinstance(value, str):
        raise InputError("Muatan gambar tidak sah.")
    return value.split(",", 1)[-1] if value.startswith("data:") else value


def size(file):
    if isinstance(file, dict):
        data = _encoded(file)
        return max(0, (3 * len(data)) // 4 - int(data.endswith("=")) - int(data.endswith("==")))
    return file.size if hasattr(file, "size") else len(file.getvalue())


def _read(file):
    if size(file) > FILE_MB * MIB:
        raise InputError(f"Berkas melebihi {FILE_MB} MiB.")
    if isinstance(file, dict):
        try:
            return file.get("name", ""), base64.b64decode(_encoded(file), validate=True)
        except (ValueError, binascii.Error):
            raise InputError("Data gambar rusak.") from None
    return file.name, file.getvalue()


def encode_png(image):
    buf = io.BytesIO()
    # Hanya piksel. Jangan teruskan informasi PIL, EXIF atau profil berkas.
    clean = Image.frombytes(image.mode, image.size, image.tobytes())
    clean.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def decode_png(value):
    with Image.open(io.BytesIO(base64.b64decode(value.split(",", 1)[1])), formats=["PNG"]) as im:
        return im.copy()


def _quality(pixels, width, height):
    messages = []
    if min(width, height) < 224:
        messages.append("Sisi pendek kurang dari 224 piksel. Detail bisa hilang.")
    gray = np.asarray(pixels.convert("L"), dtype=np.float32)
    if gray.mean() < 32:
        messages.append("Foto tampak terlalu gelap. Coba cahaya merata.")
    elif gray.mean() > 225:
        messages.append("Foto tampak terlalu terang. Hindari pantulan.")
    laplacian = (gray[:-2, 1:-1] + gray[2:, 1:-1] + gray[1:-1, :-2]
                 + gray[1:-1, 2:] - 4 * gray[1:-1, 1:-1])
    if laplacian.var() < 30:
        messages.append("Detail lemah atau buram. Periksa fokus kamera.")
    return messages


def preview(file):
    name, raw = _read(file)
    if not raw:
        raise InputError("Berkas kosong.")
    if len(raw) > FILE_MB * MIB:
        raise InputError(f"Berkas melebihi {FILE_MB} MiB.")
    fmt = FORMATS.get(Path(name).suffix.lower())
    if not fmt:
        raise InputError("Pilih berkas JPG, JPEG, PNG atau WebP statis.")
    try:
        with Image.open(io.BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as src:
            if src.format != fmt:
                raise InputError("Ekstensi berbeda dari format gambar sebenarnya.")
            if src.width * src.height > PIXELS:
                raise InputError(f"Dimensi melebihi batas {PIXELS // 1_000_000} megapiksel.")
            if getattr(src, "is_animated", False) or getattr(src, "n_frames", 1) > 1:
                raise InputError("Gambar animasi tidak didukung.")
            src.verify()
        with Image.open(io.BytesIO(raw), formats=[fmt]) as src:
            ImageOps.exif_transpose(src, in_place=True)
            original = src if src.mode == "RGB" else src.convert("RGB")
            width, height = original.size
            exact = original.resize((224, 224), Image.Resampling.BILINEAR)
            original.thumbnail((448, 448), Image.Resampling.BILINEAR)
            return dict(preview=encode_png(original), input=encode_png(exact),
                        width=width, height=height, quality=_quality(exact, width, height),
                        _digest=hashlib.sha256(raw).hexdigest())
    except InputError:
        raise
    except Image.DecompressionBombError:
        raise InputError("Dimensi gambar tidak aman untuk didekode.") from None
    except Exception:
        raise InputError("Gambar rusak atau tidak dapat dibaca. Coba ekspor ulang sebagai JPG atau PNG.") from None

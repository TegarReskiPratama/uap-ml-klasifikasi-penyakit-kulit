"""Penolakan eksperimental yang terikat ke model dan versi kalibrasi UAP."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import ImageOps, Image

from . import models

UNKNOWN = "Maaf, gambar tidak diketahui."
UNVALIDATED = "Pemeriksaan gambar di luar cakupan belum tervalidasi."
VERSION = "bricklab-ood-1"
CONFIG_PATH = Path(__file__).resolve().parents[1] / "data" / "ood" / "ood_config.json"
# Pin JSON kanonis setelah audit operator. Mengubah baris akhir di Windows aman.
CONFIG_DIGEST = "fe9e6b68c69b6c64b43c542a8296dc63974966e580c13915919004920157edd8"
DIM = {"CN": 768, "RN": 2048}
COMMON = ("edge", "flat")
MODEL = ("projection", "msp", "energy")


def digest(data):
    raw = json.dumps(data, sort_keys=True, allow_nan=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def _config(cfg):
    """Gagal tertutup bila berkas hilang, rusak atau dari versi lain."""
    try:
        if isinstance(cfg, str):
            cfg = models.CONFIG[cfg]
        arch = cfg["arch"]
        if digest(cfg) != models.PINS[arch][0]:
            return None
        doc = json.loads(CONFIG_PATH.read_bytes())
        if digest(doc) != CONFIG_DIGEST or doc["version"] != VERSION:
            return None
        record = doc["models"][arch]
        if (record["sha256"] != cfg["sha256"] or record["config_sha256"] != digest(cfg)
                or record["tag"] != cfg["tag"] or doc["direction"] != "reject_above"
                or len(record["projection"]) != DIM[arch]):
            return None
        return doc
    except (OSError, ValueError, TypeError, KeyError, RecursionError, OverflowError):
        return None


def ready(cfg=None):
    """Menerima 'CN' / 'RN' atau konfigurasi dari paket yang telah diverifikasi."""
    if cfg is None:
        return any(ready(key) for key in DIM)
    return _config(cfg) is not None


def texture(image):
    """Variasi antar piksel luminans tetangga. Tanpa ambang warna kulit."""
    rgb = ImageOps.exif_transpose(image).convert("RGB").resize((224, 224), Image.Resampling.BILINEAR)
    gray = np.asarray(rgb.convert("L"), dtype=np.int16)
    diffs = np.concatenate([np.abs(np.diff(gray, axis=i)).ravel() for i in (0, 1)])
    return float(diffs.mean()), float((diffs == 0).mean())


def forward(net, batch):
    """Ambil masukan lapisan linear terakhir hanya selama satu forward."""
    import torch

    layer = net.backbone.classifier[-1] if net.arch == "CN" else net.backbone.fc
    captured = []
    with models.LOCK, torch.inference_mode():
        hook = layer.register_forward_pre_hook(lambda _, args: captured.append(args[0]))
        try:
            logits = net.eval()(batch)
            if len(captured) != 1:
                raise ValueError("Aktivasi model tidak lengkap.")
            return logits.cpu().numpy(), captured[0].cpu().numpy()
        finally:
            hook.remove()
            captured.clear()


def normalize(values):
    values = np.asarray(values, dtype=np.float64)
    length = np.linalg.norm(values, axis=-1, keepdims=True)
    if not np.isfinite(length).all() or (length <= 0).any():
        raise FloatingPointError("Aktivasi model tidak valid.")
    return values / length


def scores(logits, features, direction, temperature=1.0):
    """Skor makin besar berarti makin asing. Stabil saat logit ekstrem."""
    z = np.asarray(logits, dtype=np.float64)
    features = np.asarray(features, dtype=np.float64)
    if (z.ndim != 2 or z.shape[1] != 10 or len(z) == 0 or not np.isfinite(z).all()
            or features.shape != (len(z), len(direction))
            or not np.isfinite(temperature) or temperature <= 0):
        raise FloatingPointError("Masukan pemeriksaan domain tidak valid.")
    peak = z.max(axis=1)
    shifted = z - peak[:, None]
    msp = 1 - 1 / np.exp(shifted).sum(axis=1)
    energy = -peak - temperature * np.log(np.exp(shifted / temperature).sum(axis=1))
    values = dict(projection=normalize(features) @ direction, msp=msp, energy=energy)
    if not all(np.isfinite(v).all() for v in values.values()):
        raise FloatingPointError("Skor domain tidak valid.")
    return values


def margin(values, rules):
    """Maksimum jarak bertanda dalam satuan IQR. Nilai positif menolak."""
    return np.maximum.reduce([
        (np.asarray(values[k]) - rule["limit"]) / rule["iqr"]
        for k, rule in rules.items()
    ])


def check(bundle, image):
    """Kembalikan keputusan saja. Kegagalan teknis diteruskan ke pengelola batch."""
    net, cfg = bundle
    doc = _config(cfg)

    def result(accepted, reason, scope):
        return dict(accepted=accepted, reason=reason, scope=scope, version=VERSION,
                    status="accepted" if accepted else "rejected")

    if doc is None or net.arch != cfg["arch"] or net.guarded:
        return dict(accepted=False, reason=UNVALIDATED, scope="model",
                    status="unavailable", version=VERSION)
    if margin(dict(zip(COMMON, texture(image))), doc["common"]) > 0:
        return result(False, UNKNOWN, "common")
    from .inference import prepare_image

    record = doc["models"][cfg["arch"]]
    x = prepare_image(image, cfg).to(next(net.parameters()).device)
    z, features = forward(net, x)
    values = scores(z, features, record["projection"], doc["temperature"])
    if margin(values, record["rules"])[0] > 0:
        return result(False, UNKNOWN, "model")
    return result(True, "", "model")


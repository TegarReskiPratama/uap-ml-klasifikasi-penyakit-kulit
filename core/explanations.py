"""Validasi nilai atribusi sebelum membuat lapisan visual bertanda."""
import math

import numpy as np
from PIL import Image

from .photos import encode_png

BUDGETS = {
    "Cepat": dict(lime_samples=48, shap_evals=32, segments=25, batch_size=8),
    "Standar": dict(lime_samples=1000, shap_evals=500, segments=100, batch_size=16),
}
METHODS = ("Grad-CAM++", "LIME", "SHAP")


def validate_scores(scores, cfg):
    if len(scores) != 10 or {s["class_id"] for s in scores} != set(range(10)):
        raise ValueError("ID kelas tidak lengkap.")
    total = 0.0
    previous = 1.0
    for s in scores:
        idx = s["class_id"]
        if type(idx) is not int or cfg["classes"][idx] != s["label"]:
            raise ValueError("Nama kelas berbeda.")
        p = s["probability"]
        if not math.isfinite(p) or not 0 <= p <= previous:
            raise ValueError("Urutan atau nilai skor tidak sah.")
        previous, total = p, total + p
    if abs(total - 1.0) > 1e-5:
        raise ValueError("Jumlah skor berbeda dari satu.")


def _render(values, signed):
    scale = values / np.max(np.abs(values))
    overlay = np.empty((*values.shape, 4), dtype=np.uint8)
    overlay[..., :3] = (255, 224, 64)
    if signed:
        overlay[scale >= 0, :3] = (236, 49, 53)
        overlay[scale < 0, :3] = (20, 106, 241)
    overlay[..., 3] = np.rint(255 * np.abs(scale) ** 0.65)
    return encode_png(Image.fromarray(overlay))


def explain(bundle, image, result, target, method, budget):
    from .inference import explain_image

    probability = next(s["probability"] for s in result["scores"] if s["class_id"] == target)
    info = explain_image(bundle, image, target, method, seed=42, blur=31, **BUDGETS[budget])
    values = info["map"]
    if (info["method"] != method or info["target"] != target
            or info["signed"] != (method != "Grad-CAM++")
            or values.shape != (224, 224) or not np.isfinite(values).all()
            or not math.isfinite(info["probability"])
            or abs(info["probability"] - probability) > 1e-4):
        raise ValueError("Peta tidak cocok dengan prediksi.")
    if info["status"] != "ok" or np.min(values) == np.max(values):
        return dict(method=method, budget=budget, target=target, status="error",
                    message="Peta nol, konstan atau tidak valid. Tidak ada pola untuk ditampilkan.")
    details = {k: v for k, v in info["details"].items()
               if isinstance(v, str) or math.isfinite(v)}
    details.update(min=float(np.min(values)), max=float(np.max(values)))
    return dict(method=method, budget=budget, target=target, status="ok", message="",
                seconds=info["seconds"], details=details, seed=info["seed"],
                map=_render(values, info["signed"]))

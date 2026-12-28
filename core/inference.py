
import torch
from torch import nn
from torch.nn import functional as F
from torchvision.models import convnext_tiny, resnet50


class SkinModel(nn.Module):
    """Proyeksi mengikuti bidang penerimaan operasi nyata, tanpa hook persisten."""
    def __init__(self, arch, guard=None):
        super().__init__()
        self.arch = arch
        self.guarded = guard is not None
        if arch == "CN":
            self.backbone = convnext_tiny(weights=None, num_classes=10)
        elif arch == "RN":
            self.backbone = resnet50(weights=None, num_classes=10)
        else:
            raise ValueError("Arsitektur harus CN atau RN.")
        mask = torch.zeros((224, 224), dtype=torch.bool) if guard is None else torch.as_tensor(guard, dtype=torch.bool)
        if mask.shape != (224, 224) or self.guarded and not mask.any():
            raise ValueError("Guard harus berupa bidang 224 × 224 dengan area aktif.")
        self.register_buffer("guard", mask[None, None].clone())
        first, pooled = self.project(self.guard)
        self.register_buffer("guard_stem", first)
        self.register_buffer("guard_pool", pooled)

    @staticmethod
    def support(mask, op):
        # ANY pada setiap footprint. Padding di luar citra tidak menambah dukungan.
        return F.max_pool2d(mask.float(), op.kernel_size, op.stride, op.padding,
                            op.dilation, ceil_mode=getattr(op, "ceil_mode", False)) > 0

    def project(self, mask):
        b = self.backbone
        if self.arch == "CN":
            first = self.support(mask, b.features[0][0])
            return first, first
        first = self.support(mask, b.conv1)
        return first, self.support(first, b.maxpool)

    def forward(self, x, train_guard=None):
        b = self.backbone
        if not self.guarded:
            return b(x)
        if train_guard is not None:
            if not self.training or train_guard.shape != (x.size(0), 1, 224, 224):
                raise ValueError("Mask dinamis hanya untuk batch latih yang selaras.")
            first, pooled = self.project(train_guard)
        else:
            first, pooled = self.guard_stem, self.guard_pool
        if self.arch == "CN":
            x = b.features[0](x).masked_fill(first, 0.)
            for block in list(b.features.children())[1:]:
                x = block(x)
            return b.classifier(b.avgpool(x))
        x = b.relu(b.bn1(b.conv1(x))).masked_fill(first, 0.)
        x = b.maxpool(x).masked_fill(pooled, 0.)
        x = b.layer4(b.layer3(b.layer2(b.layer1(x))))
        return b.fc(torch.flatten(b.avgpool(x), 1))

    def load_state_dict(self, *args, **kwargs):
        result = super().load_state_dict(*args, **kwargs)
        a, b = self.project(self.guard)
        if bool(self.guard.any()) != self.guarded or not torch.equal(a, self.guard_stem) or not torch.equal(b, self.guard_pool):
            raise ValueError("Kondisi atau proyeksi mask checkpoint tidak sesuai.")
        return result

from pathlib import Path
import json
import hashlib
from PIL import Image, ImageOps

def load_bundle(directory, device="cpu"):
    root = Path(directory)
    # Tambahan Brick Lab. Tolak kontrak yang berbeda sebelum deserialisasi.
    from .models import config
    arch = json.loads((root/"config.json").read_text(encoding="utf-8-sig"))["arch"]
    cfg = config(arch, root)
    path = root/"model.pt"
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(2**20), b""):
            h.update(block)
    if h.hexdigest() != cfg["sha256"]:
        raise ValueError("Checksum bobot berubah.")
    state = torch.load(path, map_location="cpu", weights_only=True)
    guard = state["guard"][0,0] if cfg["guarded"] else None
    net = SkinModel(cfg["arch"], guard)
    net.load_state_dict(state, strict=True)
    if len(cfg["classes"]) != 10 or cfg["tag"][3] != ("G" if net.guarded else "O"):
        raise ValueError("Konfigurasi kelas atau guard tidak sesuai.")
    return net.to(device).requires_grad_(False).eval(), cfg

def prepare_image(image, cfg):
    if not isinstance(image, Image.Image):
        with Image.open(image) as im:
            return prepare_image(im, cfg)
    if image.width * image.height > 45_000_000:
        raise ValueError("Dimensi melebihi batas 45 megapiksel.")
    im = ImageOps.exif_transpose(image).convert("RGB")
    im = im.resize((cfg["size"], cfg["size"]), Image.Resampling.BILINEAR)
    x = torch.frombuffer(bytearray(im.tobytes()), dtype=torch.uint8)
    x = x.view(1, cfg["size"], cfg["size"], 3).permute(0,3,1,2).float() / 255.
    return (x - torch.tensor(cfg["mean"])[None,:,None,None]) / torch.tensor(cfg["std"])[None,:,None,None]

@torch.inference_mode()
def predict_image(image, bundle):
    net, cfg = bundle
    x = prepare_image(image, cfg).to(next(net.parameters()).device)
    p = net.eval()(x).softmax(1)[0].cpu()
    if not torch.isfinite(p).all():
        raise FloatingPointError("Probabilitas tidak valid.")
    return [{"class_id": int(j), "label": cfg["classes"][j], "probability": float(p[j])}
            for j in p.argsort(descending=True, stable=True)]

def gradcam_pp(image, bundle, target):
    net, cfg = bundle
    layer = net.backbone.features[-1] if net.arch == "CN" else net.backbone.layer4[-1]
    if not 0 <= int(target) < len(cfg["classes"]):
        raise ValueError("Target di luar rentang kelas.")
    features = []
    handle = layer.register_forward_hook(lambda m, i, out: features.append(out))
    try:
        with torch.inference_mode(False), torch.enable_grad():
            x = prepare_image(image, cfg).to(next(net.parameters()).device).requires_grad_(True)
            z = net.eval()(x)
            a = features[0]
            g = torch.autograd.grad(z[0, int(target)], a)[0].detach().float()
            a = a.detach().float()
        g2 = g.square()
        denominator = 2 * g2 + a.sum((-2,-1), keepdim=True) * g2 * g
        alpha = torch.where(g != 0, g2 / (denominator + 1e-6), 0.)
        weights = (alpha * g.relu()).sum((-2,-1), keepdim=True)
        cam = (a * weights).sum(1, keepdim=True).relu()
        size = cfg["size"]
        return F.interpolate(cam, size=(size, size), mode="bilinear", align_corners=False)[0,0].cpu().numpy()
    finally:
        handle.remove()
        features.clear()

# Penjelasan lokal untuk paket yang dimuat dengan load_bundle.
import operator
import threading
import time
import numpy as np

XAI_METHODS = ("Grad-CAM++", "LIME", "SHAP")
from contextvars import ContextVar
_XAI_ACTIVITY = ContextVar("xai_activity", default=None)
_EXPLAIN_LOCK = threading.RLock()


def _xai_int(name, value, low, high):
    try:
        num = operator.index(value)
    except TypeError as exc:
        raise ValueError(f"{name} harus bilangan bulat.") from exc
    if isinstance(value, (bool, np.bool_)) or not low <= num <= high:
        raise ValueError(f"{name} harus berada di rentang {low}–{high}.")
    return num


def _xai_pixels(image, size):
    if isinstance(image, np.ndarray):
        if image.dtype != np.uint8 or image.ndim != 3 or image.shape[-1] != 3:
            raise ValueError("Array citra harus RGB uint8 berbentuk H × W × 3.")
        if image.shape[0] * image.shape[1] > 45_000_000:
            raise ValueError("Dimensi melebihi batas 45 megapiksel.")
        image = Image.fromarray(image)
    if not isinstance(image, Image.Image):
        with Image.open(image) as im:
            return _xai_pixels(im, size)
    if image.width * image.height > 45_000_000:
        raise ValueError("Dimensi melebihi batas 45 megapiksel.")
    image = ImageOps.exif_transpose(image).convert("RGB")
    return np.array(image.resize((size, size), Image.Resampling.BILINEAR), dtype=np.uint8)


def _xai_predictor(bundle, batch_size):
    net, cfg = bundle
    net.eval()
    device = next(net.parameters()).device
    shape = (cfg["size"], cfg["size"], 3)
    mean = torch.tensor(cfg["mean"], dtype=torch.float32)[None, :, None, None]
    std = torch.tensor(cfg["std"], dtype=torch.float32)[None, :, None, None]

    @torch.inference_mode()
    def predict(images):
        nonlocal batch_size
        arr = np.asarray(images)
        if arr.dtype != np.uint8 or arr.ndim != 4 or arr.shape[1:] != shape or not len(arr):
            raise ValueError("Diperlukan batch RGB uint8 berbentuk N × 224 × 224 × 3.")
        chunks, pos = [], 0
        while pos < len(arr):
            block = np.array(arr[pos:pos + batch_size], copy=True, order="C")
            x = torch.from_numpy(block).permute(0, 3, 1, 2).float() / 255.
            try:
                p = net(((x - mean) / std).to(device)).float().softmax(1).cpu().numpy()
            except torch.cuda.OutOfMemoryError:
                if batch_size == 1:
                    raise
                batch_size = max(1, batch_size // 2)
                torch.cuda.empty_cache()
                continue
            chunks.append(p)
            pos += len(block)
            activity = _XAI_ACTIVITY.get()
            if activity is not None:
                activity(len(block))
        probs = np.concatenate(chunks)
        if (probs.shape != (len(arr), len(cfg["classes"])) or not np.isfinite(probs).all()
                or not np.allclose(probs.sum(1), 1., atol=1e-5)):
            raise FloatingPointError("Probabilitas XAI tidak valid.")
        return probs

    return predict


def _xai_lime(rgb, predict, target, seed, samples, segments, batch_size):
    from lime.lime_image import LimeImageExplainer
    from skimage.segmentation import slic

    class BatchLIME(LimeImageExplainer):
        def data_labels(self, image, fudged_image, segments, classifier_fn, num_samples, batch_size=10):
            switches = self.random_state.randint(0, 2, (num_samples, int(segments.max()) + 1))
            switches[0] = 1
            preds = []
            for i in range(0, num_samples, batch_size):
                visible = switches[i:i + batch_size, segments].astype(bool)
                batch = np.where(visible[..., None], image, fudged_image)
                preds.append(classifier_fn(batch))
            return switches, np.concatenate(preds)

    parts = slic(rgb, n_segments=segments, compactness=10, sigma=1, start_label=0, channel_axis=-1)
    _, ids = np.unique(parts, return_inverse=True)
    parts = ids.reshape(parts.shape)
    n = int(parts.max()) + 1
    local = BatchLIME(random_state=seed, feature_selection="none").explain_instance(
        rgb, predict, labels=(target,), top_labels=None, num_features=n, hide_color=None,
        num_samples=samples, batch_size=batch_size, segmentation_fn=lambda _: parts, random_seed=seed)
    coef = dict(local.local_exp[target])
    values = np.array([coef[i] for i in range(n)])[parts]
    return values, {"segments": n, "r2": float(local.score), "samples": samples}


def _xai_shap(rgb, predict, target, seed, classes, probability, evals, blur, batch_size):
    import shap

    # PartitionExplainer memakai RNG NumPy untuk prioritas yang sama.
    state = np.random.get_state()
    try:
        np.random.seed(seed)
        mask = shap.maskers.Image(f"blur({blur},{blur})", rgb.shape)
        explainer = shap.Explainer(predict, mask, algorithm="partition", output_names=classes)
        exp = explainer(rgb[None], outputs=[target], max_evals=evals, batch_size=batch_size, silent=True)
    finally:
        np.random.set_state(state)
    values = np.asarray(exp.values).reshape(rgb.shape).sum(axis=-1)
    base = float(np.asarray(exp.base_values).item())
    return values, {"base_value": base, "residual": float(probability - base - values.sum()),
                    "max_evals": evals, "blur": blur}


def explain_image(model, rgb, target, method, *, seed=42, lime_samples=1000, shap_evals=500,
                  segments=100, blur=31, batch_size=16):
    """Gunakan hasil load_bundle sebagai model dan ID kelas tetap sebagai target.

    Terima gambar PIL, RGB uint8 HWC, atau berkas lokal. Peta float32 memiliki
    skala asli. Grad-CAM++ menunjukkan aktivasi positif, LIME dan SHAP bertanda.
    Periksa status sebelum menormalisasi peta untuk tampilan.
    """
    net, cfg = model
    if method not in XAI_METHODS:
        raise ValueError("Pilih Grad-CAM++, LIME, atau SHAP.")
    target = _xai_int("target", target, 0, len(cfg["classes"]) - 1)
    seed = _xai_int("seed", seed, 0, 2**32 - 1)
    batch_size = _xai_int("batch_size", batch_size, 1, 32)
    if method == "LIME":
        lime_samples = _xai_int("lime_samples", lime_samples, 2, 5000)
        segments = _xai_int("segments", segments, 2, 500)
    elif method == "SHAP":
        shap_evals = _xai_int("shap_evals", shap_evals, 4, 2000)
        blur = _xai_int("blur", blur, 3, cfg["size"])
    pixels = _xai_pixels(rgb, cfg["size"])
    with _EXPLAIN_LOCK:
        started = time.perf_counter()
        predict = _xai_predictor(model, batch_size)
        probability = float(predict(pixels[None])[0, target])
        if method == "Grad-CAM++":
            values = gradcam_pp(Image.fromarray(pixels), model, target)
            details = {"layer": "features[-1]" if net.arch == "CN" else "layer4[-1]"}
        elif method == "LIME":
            values, details = _xai_lime(pixels, predict, target, seed, lime_samples, segments, batch_size)
        else:
            values, details = _xai_shap(pixels, predict, target, seed, cfg["classes"],
                                        probability, shap_evals, blur, batch_size)
        seconds = time.perf_counter() - started
    values = np.asarray(values, dtype=np.float32)
    if values.shape != pixels.shape[:2] or not np.isfinite(values).all():
        raise FloatingPointError("Dimensi atau nilai peta atribusi tidak valid.")
    status = "zero" if not np.any(values) else "constant" if np.ptp(values) == 0 else "ok"
    return {"map": values, "status": status, "target": target, "method": method,
            "signed": method != "Grad-CAM++", "probability": probability, "seconds": seconds,
            "seed": seed, "details": details}



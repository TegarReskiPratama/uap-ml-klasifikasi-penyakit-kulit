"""Uji alur privat dengan fixture. Tidak mengukur mutu penolakan domain."""
import base64
import csv
import hashlib
import io
import json
from pathlib import Path

import numpy as np
import pytest
from PIL import Image, ImageOps

from core import analysis, domain_check, explanations, models, photos, reports
from core.analysis import UNKNOWN, UNVALIDATED, handle

ROOT = Path(__file__).resolve().parents[1]
LABELS = models.CONFIG["CN"]["classes"]


class Upload(io.BytesIO):
    def __init__(self, data, name="pribadi.png"):
        super().__init__(data)
        self.name = name
        self.size = len(data)


def image_file(fmt="PNG", color=72, *, exif=False, animated=False):
    buf = io.BytesIO()
    image = Image.new("RGB", (130, 252), (color, color, color))
    kwargs = {}
    if exif:
        image.paste((0, 0, 0), (0, 0, 65, 125))
        meta = image.getexif()
        meta[274] = 6
        meta[315] = "identitas-pribadi"
        kwargs.update(exif=meta.tobytes())
    if animated:
        kwargs.update(save_all=True, append_images=[Image.new("RGB", image.size, "blue")])
    image.save(buf, fmt, **kwargs)
    return Upload(buf.getvalue(), "=pribadi." + fmt.lower())


def call(session, action, **kw):
    out = handle(dict(type=action, **kw), session)
    json.dumps(out, allow_nan=False)
    return out


def preview(session, *files):
    return call(session, "preview", files=list(files), mode="batch" if len(files) > 1 else "single",
                consent=True)["items"]


def rank():
    return [dict(class_id=i, label=l, probability=0.55 if i == 0 else 0.05)
            for i, l in enumerate(LABELS)]


def accepted(arch, image, demo):
    return analysis._outcome(arch, "accepted", "Contoh berlabel.", scores=rank(), guard=False,
                             ms=12.1, version=models.CONFIG[arch]["sha256"]), False


def test_switch_model_resets_only_current_predictions(monkeypatch):
    session = {}
    monkeypatch.setattr(analysis, "_predict", accepted)
    first, broken = preview(session, image_file(), Upload(b"invalid"))
    result = call(session, "analyze", consent=True, models=["CN"])
    assert result["items"][0]["status"] == "accepted"
    stale = call(session, "reset_results", ids=[first["id"]])
    assert stale["error"] and stale["items"] == result["items"]
    clean = call(session, "reset_results", ids=[first["id"], broken["id"]])
    row, error = clean["items"]
    assert not clean["error"] and error == result["items"][1]
    assert error["status"] == "error" and error["message"] == broken["message"]
    assert row["input"] == first["input"] and row["status"] == "preview"
    assert not (row["results"] or row["maps"] or row["xai"])
    other = call(session, "analyze", consent=True, models=["RN"])
    assert set(other["items"][0]["results"]) == {"RN"}


def exported(session, uid, fmt, **kw):
    resp = call(session, "export", id=uid, format=fmt, **kw)
    assert not resp["error"]
    return base64.b64decode(resp["download"]["data"])


@pytest.mark.parametrize("fmt", ["JPEG", "PNG", "WEBP"])
def test_orientation_without_exif_or_filename(fmt):
    f = image_file(fmt, exif=True)
    s = {}
    out = preview(s, f)[0]
    shown = photos.decode_png(out["preview"])
    assert shown.size == (252, 130) and not shown.getexif()
    with Image.open(f) as src:
        reference = ImageOps.exif_transpose(src).convert("RGB").resize((224, 224), Image.Resampling.BILINEAR)
    assert photos.decode_png(out["input"]).tobytes() == reference.tobytes()
    assert "pribadi" not in json.dumps(s)
    assert "_digest" not in out


def test_invalid_files_and_warnings(monkeypatch):
    invalid = [Upload(b""), Upload(b"broken"), Upload(image_file().getvalue(), "x.jpg"),
               image_file(animated=True), Upload(image_file().getvalue()[:64])]
    rows = preview({}, *invalid)
    assert len(rows) == 5 and all(r["status"] == "error" for r in rows)
    assert "kosong" in rows[0]["message"] and "animasi" in rows[3]["message"]
    dark, bright = preview({}, image_file(color=1), image_file(color=254))
    assert "gelap" in str(dark["quality"]) and "terang" in str(bright["quality"])
    assert "buram" in str(dark["quality"]) and "224" in str(dark["quality"])
    monkeypatch.setattr(photos, "PIXELS", 200)
    assert "megapiksel" in preview({}, image_file())[0]["message"]


def test_limits_and_consent():
    f = image_file()
    f.size = photos.FILE_MB * 2**20 + 1
    assert "MiB" in preview({}, f)[0]["message"]
    f.size = photos.TOTAL_MB * 2**20
    assert "gabungan" in call({}, "preview", mode="batch", consent=True, files=[f, f])["error"]
    for n in (1, 11):
        assert call({}, "preview", mode="batch", consent=True, files=[image_file()] * n)["error"]
    s = {}
    preview(s, image_file())
    assert call(s, "analyze", consent=False)["error"] and not s
    assert call(s, "preview", files=[image_file()])["error"] and not s


def test_sessions_dedup_and_history():
    s = {}
    f = image_file()
    f.name = "foto.png"
    js = dict(name=f.name, data=base64.b64encode(f.getvalue()).decode())
    a, b = preview(s, f, js)
    assert "Duplikat" in str(b["quality"]) and b["id"] != a["id"]
    assert not call({}, "state")["items"]
    assert "Duplikat" not in str(preview({}, f))
    assert call(s, "delete", id=a["id"])["items"] == [b]
    for _ in range(12):
        preview(s, Upload(b""))
    state = call(s, "state")
    assert len(state["history"]) == 10
    assert "data:image" not in json.dumps(state["history"])
    assert len(call(s, "delete", id=state["history"][0]["id"])["history"]) == 9
    assert not call(s, "clear")["items"] and not s


def test_mixed_batch_and_partial(monkeypatch):
    s = {}
    rows = preview(s, image_file(), Upload(b"broken"), image_file(color=255))
    monkeypatch.setattr(analysis, "_predict", lambda a, image, demo:
        accepted(a, image, demo) if a == "CN" else (analysis._outcome(a, "rejected", UNKNOWN), False))
    calls = []
    out = call(s, "analyze", models=["CN", "RN"], ids=[r["id"] for r in rows],
               consent=True, progress=lambda d, n: calls.append((d, n)))
    assert calls == [(1, 3), (2, 3), (3, 3)]
    assert [i["status"] for i in out["items"]] == ["partial", "error", "partial"]
    first = out["items"][0]
    assert first["results"]["CN"]["scores"] == rank()
    assert first["results"]["RN"]["message"] == UNKNOWN
    assert "scores" not in first["results"]["RN"]
    data = exported(s, first["id"], "csv").decode("utf-8-sig")
    parsed = list(csv.DictReader(io.StringIO(data)))
    assert len(parsed) == 5
    assert all(not i["top_1"] and not i["skor_1"] for i in parsed if i["tag"] != "CN-O2")
    assert reports._cell(" =1+1").startswith("'")
    assert call(s, "xai", id=first["id"], models=["RN"], target=1,
                method="SHAP", budget="Cepat")["error"]


def test_xai_switch_keeps_matching_maps_and_export(monkeypatch):
    session, calls = {}, []
    monkeypatch.setattr(analysis, "_predict", accepted)
    monkeypatch.setattr(models, "bundle", lambda arch: (arch, models.CONFIG[arch]))

    def record(bundle, image, result, target, method, budget):
        calls.append((bundle[0], target, method, budget))
        return dict(method=method, budget=budget, status="ok", target=target, seconds=0)

    monkeypatch.setattr(explanations, "explain", record)
    uid = preview(session, image_file())[0]["id"]
    call(session, "analyze", consent=True, models=["CN", "RN"])

    def run(selected, target=0, budget="Standar"):
        result = call(session, "xai", id=uid, models=selected, target=target,
                      methods=list(explanations.METHODS), budget=budget)
        assert not result["error"]
        return result["items"][0]["maps"]

    run(["CN"])
    both = run(["RN"])
    assert set(both) == {"CN", "RN"}
    for selected in (["CN"], ["RN"], ["CN", "RN"]):
        assert run(selected) == both
    assert len(calls) == 6
    report = json.loads(exported(session, uid, "json"))
    assert [len(row["xai"]) for row in report["model"]] == [3, 3]
    assert set(run(["RN"], target=2)) == {"RN"}
    assert set(run(["CN"], target=2, budget="Cepat")) == {"CN"}
    assert len(calls) == 12
    assert not call(session, "clear")["items"] and not session


def test_rejection_after_acceptance(monkeypatch):
    PdfReader = pytest.importorskip("pypdf").PdfReader
    s = {}
    uid = preview(s, image_file())[0]["id"]
    monkeypatch.setattr(analysis, "_predict", accepted)
    call(s, "analyze", consent=True)
    assert LABELS[0] in exported(s, uid, "json").decode()
    assert len(PdfReader(io.BytesIO(exported(s, uid, "pdf"))).pages[0].images) == 0
    assert len(PdfReader(io.BytesIO(exported(s, uid, "pdf", include_image=True))).pages[0].images) == 1
    monkeypatch.setattr(analysis, "_predict", lambda a, im, d:
        accepted(a, im, d) if a == "CN" else (analysis._outcome(a, "rejected", UNKNOWN), True))
    row = call(s, "analyze", consent=True, models=["CN", "RN"])["items"][0]
    assert row["status"] == "rejected" and row["message"] == "Maaf, gambar tidak diketahui."
    assert all("scores" not in x for x in row["results"].values())
    assert not row["xai"] and not row["maps"]
    for fmt in ("json", "csv", "pdf"):
        raw = exported(s, uid, fmt, include_image=True, include_map=True)
        if fmt == "pdf":
            page = PdfReader(io.BytesIO(raw)).pages[0]
            assert not page.images
            text = page.extract_text()
        else:
            text = raw.decode()
        assert UNKNOWN in text and "%" not in text and "data:image" not in text
        assert not any(label in text for label in LABELS)
    preview(s, image_file(color=14))
    assert not any(label in json.dumps(call(s, "state")) for label in LABELS)
    assert call(s, "analyze", ids=[uid], consent=True)["error"]


def test_late_result(monkeypatch):
    s = {}
    preview(s, image_file())
    monkeypatch.setattr(analysis, "_predict", accepted)
    response = call(s, "analyze", consent=True, progress=lambda *_: call(s, "clear"))
    assert not response["items"] and response["error"] and not s


def test_missing_uncalibrated_and_invalid_weights(tmp_path, monkeypatch):
    root = tmp_path / "CN"
    root.mkdir()
    monkeypatch.setattr(models, "ROOT", tmp_path)
    assert not models.inspect("CN")["ready"]
    path = root / "config.json"
    original = models.CONFIG["CN"]
    for bad in [dict(original, classes=LABELS[::-1]), dict(original, mode="uji"),
                dict(original, guarded=True), dict(original, arch="RN"), dict(original, size=256)]:
        path.write_text(json.dumps(bad), encoding="utf-8")
        with pytest.raises(models.PackageError):
            models.config("CN")
    path.write_text(json.dumps(original), encoding="utf-8")
    assert not models.inspect("CN")["ready"]
    dummy = b"invalid"
    monkeypatch.setitem(models.PINS, "CN", (models.PINS["CN"][0], len(dummy)))
    (root / "model.pt").write_bytes(dummy)
    with pytest.raises(models.PackageError, match="checksum"):
        models.verify("CN")
    monkeypatch.setattr(models, "inspect", lambda arch: dict(ready=True))
    monkeypatch.setattr(domain_check, "ready", lambda arch: False)
    monkeypatch.setattr(models, "bundle", lambda arch: pytest.fail("Model tidak boleh dimuat."))
    assert analysis._predict("CN", None, False)[0]["message"] == UNVALIDATED


def test_network_failure(tmp_path, monkeypatch):
    root = tmp_path / "RN"
    root.mkdir()
    (root / "config.json").write_text(json.dumps(models.CONFIG["RN"]), encoding="utf8")
    monkeypatch.setattr(models, "ROOT", tmp_path)
    monkeypatch.setattr(models, "inspect", lambda _: dict(ready=False, downloadable=True))
    monkeypatch.setattr(models.time, "sleep", lambda _: None)
    calls = []

    def broken(arch, key, path):
        calls.append(1)
        path.write_bytes(b"partial")
        raise OSError("rahasia")

    monkeypatch.setattr(models, "_fetch", broken)
    with pytest.raises(models.PackageError, match="Unduhan RN gagal"):
        models.prepare("RN")
    assert len(calls) == 2 and [p.name for p in root.iterdir()] == ["config.json"]


def test_demo_manifest(tmp_path, monkeypatch):
    path = tmp_path / "demo.json"
    digest = hashlib.sha256(image_file().getvalue()).hexdigest()
    monkeypatch.setenv("BRICKLAB_DEMO_MANIFEST", str(path))
    for bad in ({digest: True}, {digest: 10}, {"invalid": 0}, []):
        path.write_text(json.dumps(bad), encoding="utf-8")
        assert not photos.demo_manifest()
    path.write_text(json.dumps({digest: 0}), encoding="utf-8")
    assert photos.demo_manifest() == {digest: 0}


def test_scores_and_overlay():
    cfg = models.CONFIG["RN"]
    explanations.validate_scores(rank(), cfg)
    for bad in (dict(probability=float("nan")), dict(probability=-1),
                dict(probability=0.32), dict(label="salah"), dict(class_id=9)):
        with pytest.raises(ValueError):
            explanations.validate_scores([dict(rank()[0], **bad)] + rank()[1:], cfg)
    data = np.linspace(-1, 1, 224 * 224, dtype=np.float32).reshape((224, 224))
    result = photos.decode_png(explanations._render(data, True))
    assert result.mode == "RGBA"
    assert result.getpixel((0, 0))[2] > result.getpixel((0, 0))[0]
    assert result.getpixel((223, 223))[0] > result.getpixel((223, 223))[2]

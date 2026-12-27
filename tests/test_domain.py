"""Uji kontrak dan alur, terpisah dari estimasi mutu pada foto sungguhan."""
import json
from types import SimpleNamespace

import numpy as np
import pytest
from PIL import Image

from core import domain_check as gate, models


def test_contract_and_aggregates():
    doc = json.loads(gate.CONFIG_PATH.read_bytes())
    metrics = json.loads(gate.CONFIG_PATH.with_name("ood_metrics.json").read_bytes())
    assert gate.digest(doc) == gate.CONFIG_DIGEST == metrics["config_sha256"]
    assert metrics["samples"] == doc["samples"]
    assert doc["audit"]["overlap_groups"] == doc["audit"]["overlap_sha256"] == 0
    assert min(doc["audit"][k] for k in ("min_phash_id", "min_phash_ood", "min_phash_cross")) > 4
    for arch, dim in gate.DIM.items():
        assert gate.ready(arch) and gate.ready(models.CONFIG[arch])
        record = doc["models"][arch]
        assert len(record["projection"]) == dim
        assert np.isfinite(record["projection"]).all()
        assert set(record["rules"]) == set(gate.MODEL)
        for rule in (*record["rules"].values(), *doc["common"].values()):
            assert 0 < rule["quantile"] < 1 and rule["iqr"] > 0
        for row in metrics["models"][arch].values():
            assert row["accepted_id"] + row["false_reject_id"] == doc["samples"]["laporan"]["validasi"]
            assert sum(row["accepted_ood_by_source"].values()) == row["false_accept_ood"]
            assert row["accuracy_accepted_id"] == pytest.approx(row["correct_accepted_id"] / row["accepted_id"])
            assert row["coverage"] + row["frr"] == pytest.approx(1)
            assert 0 <= row["auroc_ood"] <= 1


@pytest.mark.parametrize("field,value", [
    ("sha256", "0" * 64), ("tag", "CN-G2"), ("size", 256),
    ("mean", [0, 0, 0]), ("guarded", True), ("classes", ["x"] * 10),
])
def test_incompatible_bundle(field, value):
    assert not gate.ready({**models.CONFIG["CN"], field: value})


def test_missing_or_modified_config_is_unavailable(monkeypatch, tmp_path):
    original = json.loads(gate.CONFIG_PATH.read_bytes())
    path = tmp_path / "ood_config.json"
    monkeypatch.setattr(gate, "CONFIG_PATH", path)
    assert not gate.ready()
    original["models"]["CN"]["rules"]["projection"]["limit"] += 1
    for value in ("{", "null", json.dumps(original)):
        path.write_text(value, encoding="utf-8")
        assert not gate.ready("CN")
        result = gate.check((None, models.CONFIG["CN"]), None)
        assert result["status"] == "unavailable"
        assert not result["accepted"]
        assert result["reason"] == "Pemeriksaan gambar di luar cakupan belum tervalidasi."


def test_baselines_and_boundary():
    s = gate.scores([[1000.] * 10], [[3., 4.]], [1., 0.], 2.)
    assert s["msp"][0] == pytest.approx(.9)
    assert s["energy"][0] == pytest.approx(-1000 - 2 * np.log(10))
    assert s["projection"][0] == pytest.approx(.6)
    r = {"x": {"limit": 2, "iqr": .5}}
    assert np.array_equal(gate.margin({"x": [1, 2, 3]}, r), [-2, 0, 2])
    with pytest.raises(FloatingPointError):
        gate.scores([[np.nan] * 10], [[1.]], [1.])
    with pytest.raises(FloatingPointError):
        gate.scores([[0.] * 10], [[0.]], [1.])


def test_rejection_before_inference():
    for arch in ("CN", "RN"):
        fake_net = SimpleNamespace(arch=arch, guarded=False)
        reply = gate.check((fake_net, models.CONFIG[arch]), Image.new("RGB", (224, 224), "gray"))
        assert reply == dict(accepted=False, scope="common", status="rejected",
                             version=gate.VERSION, reason="Maaf, gambar tidak diketahui.")


def test_model_abstention_and_hook_cleanup(monkeypatch):
    torch = pytest.importorskip("torch")
    lin = torch.nn.Linear(2048, 10)
    net = SimpleNamespace(arch="RN", guarded=False, backbone=SimpleNamespace(fc=lin))
    net.parameters = lin.parameters
    net.eval = lambda: lambda batch: lin(torch.ones(1, 2048))
    monkeypatch.setattr(gate, "texture", lambda _: (2., .2))
    with torch.no_grad():
        lin.weight.zero_()
        lin.bias.zero_()
    result = gate.check((net, models.CONFIG["RN"]), Image.new("RGB", (224, 224)))
    assert result["scope"] == "model" and result["status"] == "rejected"
    assert result["reason"] == "Maaf, gambar tidak diketahui."
    assert set(result) == {"scope", "reason", "accepted", "status", "version"}
    assert not lin._forward_pre_hooks
    net.eval = lambda: lambda batch: lin(torch.ones(1, 42))
    with pytest.raises(RuntimeError):
        gate.forward(net, None)
    assert not lin._forward_pre_hooks


def test_calibration_group_overlap():
    from tools.calibrate_ood import partition
    rows = [dict(part=part, group="g1", source="validasi", sha=part)
            for part in ("kalibrasi", "laporan")]
    with pytest.raises(ValueError, match="Irisan"):
        partition(rows)

def test_report_rows_cannot_move_thresholds_or_direction():
    """Data buatan untuk kontrak pemisahan saja. Bukan estimasi kemampuan OOD."""
    from tools.calibrate_ood import calibrate

    records = [
        dict(label=i % 10 if i % 3 else -1, source="validasi" if i % 3 else "oi_fauna",
             part="kalibrasi" if i < 30 else "laporan", sha=str(i))
        for i in range(60)
    ]
    angles = np.arange(60.)[:, None] / 7
    values = {}
    for arch, size in gate.DIM.items():
        values[arch] = np.sin(angles + np.arange(10))
        values[arch + "_f"] = np.cos(angles + np.arange(size))
    texture = np.column_stack((angles[:, 0], angles[:, 0] / 10))
    before, _ = calibrate(records, values, texture, {}, "cpu", "fixture")
    for array in values.values():
        array[30:] = -1000 * array[30:]
    texture[30:] = 42
    after, _ = calibrate(records, values, texture, {}, "cpu", "fixture")
    assert before["common"] == after["common"]
    assert before["models"] == after["models"]

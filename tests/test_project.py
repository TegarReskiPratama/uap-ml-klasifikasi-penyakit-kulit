from pathlib import Path
import pytest
from streamlit.testing.v1 import AppTest
from tools.verify_project import verify
from tools.prepare_assets import safe


def test_aggregate():
    r = verify()
    assert sum(len(rows) for rows in r["logs"].values()) == 123
    assert len(r["extra"]) == 8
    assert set(r["selected"]) == {"CN-O2", "RN-O2"}
    x = next(row for row in r["deltas"]["Arsitektur"] if row["A"] == "CN-O2")
    assert round(-x["CI_acc_hi"],3) == 1.072
    assert round(-x["CI_acc_lo"],3) == 3.625
    assert round(-x["delta_F1_pp"],3) == 2.954


def test_streamlit():
    at = AppTest.from_file(str(Path(__file__).resolve().parents[1]/"app.py"),default_timeout=20)
    for _ in range(2):
        at.run()
        assert not at.exception
        assert len(at.get("component_instance")) == 1


@pytest.mark.parametrize("bad", ["../test","folder/../etc","C:/data","/etc/password"])
def test_unsafe_path(bad):
    with pytest.raises(ValueError):
        safe(bad)

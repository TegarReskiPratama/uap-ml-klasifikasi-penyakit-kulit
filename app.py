"""Titik masuk untuk satu komponen dua arah dan dialog media Streamlit."""
import hashlib
import os
import json
from pathlib import Path
import re
import streamlit as st
from streamlit.components.v1 import declare_component
from core.brand import BRAND, NOTICE, TITLE

ROOT = Path(__file__).resolve().parent
st.set_page_config(page_title=BRAND, page_icon=str(ROOT / "brick_lab" / "logo.svg"),
                   layout="wide", initial_sidebar_state="collapsed")

st.html("""<style>
header[data-testid=stHeader], [data-testid=stAppDeployButton] {display:none}
[data-testid=stMainBlockContainer] {padding:0; max-width:none}
[data-testid=stMainBlockContainer] > div > [data-testid=stVerticalBlock] {gap:0}
.st-key-lab {position:fixed;inset:0;max-width:none!important;z-index:2}
.st-key-lab iframe {height:100dvh !important;display:block; border:none;width:100%}
.st-key-busy {position:fixed;bottom:48px;left:2%;width:min(320px,87vw);z-index:5;pointer-events:none}
.st-key-busy [data-testid=stProgress] {background:#091821;padding:16px;border:1px solid #53687a}
[data-testid=stDialog] [role=dialog] {border:1px solid #53687A; background:#0A151B}
</style>""")

@st.cache_data(max_entries=2, show_spinner=False)
def research(version):
    # Hanya agregat terpercaya. Perubahan sumber membatalkan cache.
    base = ROOT / "data/public"
    body = (base / "research.json").read_bytes()
    manifest = json.loads((base / "manifest.json").read_bytes())
    if hashlib.sha256(body).hexdigest() != manifest["outputs"]["research.json"]:
        return {}
    record = json.loads(body)
    if not (record["run"] == manifest["run"] == "01_da4ec591c01c" and
            len(record["classes"]) == 10 and len(record["metrics"]) == 8):
        return {}
    try:
        from core.domain_check import CONFIG_DIGEST
        report = json.loads((ROOT/"data/ood/ood_metrics.json").read_bytes())
        if report["config_sha256"] == CONFIG_DIGEST:
            for tag in ("CN", "RN"):
                if not isinstance(report["models"][tag]["combined"], dict):
                    raise ValueError("Metrik pemeriksaan cakupan tidak lengkap.")
            record["domain"] = report
    except (ImportError, KeyError, TypeError, ValueError, OSError):
        pass
    return record


def read_research():
    try:
        files = (ROOT/"data/public/research.json", ROOT/"data/public/manifest.json",
                 ROOT/"data/ood/ood_metrics.json")
        return research(tuple(f.stat().st_mtime_ns if f.is_file() else None for f in files))
    except (OSError, ValueError, TypeError, KeyError):
        return {}


def valid(event):
    return (isinstance(event, dict) and
            all(isinstance(event.get(k), str) and re.fullmatch(r"[a-zA-Z0-9-]{1,64}", event[k])
                for k in ("event_id", "request_id")) and
            type(event.get("station")) is int and 0 <= event["station"] <= 4 and
            event.get("type") in ("reset_results","acquire","prepare",
                                  "analyze","xai","export","clear","delete"))

@st.dialog("Penerimaan citra  /  01")
def acquire(mode, uid, status):
    st.caption(NOTICE)
    st.write("Gunakan foto tanpa identitas. Foto dikirim ke server untuk diproses dalam sesi ini. "
             "Aplikasi tidak menyimpan foto di disk.")
    agreed = st.checkbox("Saya berhak menggunakan foto dan menyetujui pemrosesan.",key=uid+"-izin")
    if not agreed:
        return
    multi = mode == "batch"
    if mode == "camera":
        st.caption("Izinkan kamera untuk satu jepretan. Bila akses ditolak, tutup lalu pilih Satu foto.")
        f = st.camera_input("Ambil foto", key=uid+"-camera")
    else:
        f = st.file_uploader("Pilih 2–10 foto" if multi else "Pilih satu foto",
                             type=["jpg","jpeg","png","webp"], accept_multiple_files=multi,
                             key=uid+"-image")
    files = f if multi else ([f] if f else [])
    if not files:
        return
    if not (2 if multi else 1) <= len(files) <= (10 if multi else 1) or \
            sum(i.size for i in files) > status['total_mb'] * 2**20:
        st.warning("Periksa jumlah berkas dan batas ukuran total " + str(status["total_mb"]) + " MiB.")
        return
    if st.button("Tinjau di lab", type="primary", width="stretch"):
        try:
            out = handle(dict(type="preview", consent=True, mode=mode, files=files), ss.media)
            ss.error = out.get("error","")
        except Exception:
            ss.error = "Pratinjau gagal. Coba berkas lain."
        ss.version += 1
        st.rerun()

ss = st.session_state
for k,v in dict(media={}, seen=[], version=0, error="", reply=None, station=0).items():
    ss.setdefault(k,v)
try:
    from core.analysis import handle, status
    health = status()
except (ImportError, OSError, ValueError):
    handle = None
    health = dict(models={}, labels=[], file_mb=12, total_mb=40)
with st.container(key="busy"):
    progress = st.empty()
event = ss.get("bridge")
dialog = None
download = None
if valid(event) and event["event_id"] not in ss.seen:
    ss.seen = [*ss.seen[-63:], event["event_id"]]
    ss.reply = event["request_id"]
    ss.station = event["station"]
    op = event["type"]
    ss.error = ""
    try:
        if not handle:
            ss.error = "Modul analisis belum tersedia. Periksa dependensi dan konfigurasi."
        elif op=="acquire":
            if event.get("mode") in ("camera","single","batch"):
                dialog = event["mode"]
        else:
            cmd = {key:event[key] for key in ("type","id","ids","models","method","target","budget",
                  "format","include_image","include_map","consent") if key in event}
            def update(done,total):
                if total:
                    progress.progress(float(done/total), text=f"Pemrosesan  ·  {done} dari {total}")
            if op in ("analyze","xai"):
                cmd["progress"] = update
                progress.progress(0.0, text="Menyiapkan model…" if op == "analyze"
                                  else "Menyiapkan peta XAI…")
            if op == "xai":
                from core.explanations import BUDGETS

                def on_step(arch, method, budget, done, total, count, seconds):
                    opts = BUDGETS[budget]
                    cap = opts["lime_samples"] if method == "LIME" else opts["shap_evals"]
                    ratio = min(count / cap, .99) if method != "Grad-CAM++" else 0
                    caption = f"{arch}-O2 · {method} {budget} · {seconds} dtk"
                    if method != "Grad-CAM++":
                        caption += f" · {count} evaluasi"
                    progress.progress(float((done + ratio) / total), text=caption)
                cmd["on_step"] = on_step
            out = handle(cmd, ss.media)
            ss.error = out.get("error","")
            download = out.get("download")
            health = status()
    except Exception:
        ss.error = "Proses tidak selesai. Periksa kesiapan model, dependensi, dan berkas."
    finally:
        progress.empty()
        ss.version += 1
state = handle(dict(type="state"), ss.media) if handle else {"items":[], "history":[]}
# Peta yang berhasil sudah berada di maps. Hindari mengirimnya dua kali.
for item in state["items"]:
    item["xai"] = {a: entry for a, entry in item["xai"].items() if entry["status"] != "ok"}
lab = declare_component("brick_lab", path=str(ROOT/"brick_lab"))
with st.container(key="lab"):
    lab(brand=BRAND, local=os.getenv("BRICKLAB_LOCAL") == "1", title=TITLE, notice=NOTICE, research=read_research(), health=health,
        state=state, error=ss.error, version=ss.version, reply=ss.reply, station=ss.station,
        download=download, key="bridge", default=None)
if dialog:
    acquire(dialog, ss.reply, health)

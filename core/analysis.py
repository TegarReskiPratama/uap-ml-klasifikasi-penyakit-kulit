"""Alur foto untuk Streamlit. Hanya resource model yang boleh dibagi antarsesi."""
from __future__ import annotations

import secrets
import time
from datetime import datetime, timezone

from . import explanations, models, photos
from .photos import InputError

UNKNOWN = "Maaf, gambar tidak diketahui."
UNVALIDATED = "Pemeriksaan gambar di luar cakupan belum tervalidasi."
_STATE = "_bricklab_photos"
_HISTORY = 10


def status():
    result = {}
    for arch in models.PINS:
        info = models.inspect(arch)
        try:
            from . import domain_check

            info["calibrated"] = bool(domain_check.ready(arch))
        except Exception:
            info["calibrated"] = False
        result[arch] = info
    labels = next((cfg["classes"] for cfg in models.CONFIG.values()), [])
    return dict(models=result, demo=bool(photos.demo_manifest()), labels=labels,
                file_mb=photos.FILE_MB, total_mb=photos.TOTAL_MB,
                megapixels=photos.PIXELS // 1_000_000)


def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _select(cmd):
    selection = cmd.get("models", ["CN"])
    if (not isinstance(selection, (list, tuple)) or not 1 <= len(selection) <= 2
            or any(a not in ("CN", "RN") for a in selection)
            or len(set(selection)) != len(selection)):
        raise InputError("Pilih satu atau dua model yang tersedia.")
    return selection


def _progress(cmd, done, total):
    callback = cmd.get("progress")
    if callable(callback):
        callback(done, total)


def _record(item):
    # Riwayat lintas unggahan hanya menyimpan ringkasan dan sidik duplikat lokal.
    methods = sorted({name for maps in item["maps"].values() for name in maps})
    return dict(id=item["id"], status=item["status"], time=item["time"], message=item["message"],
                method=", ".join(methods), methods=methods, tags=[r["tag"] for r in item["results"].values()],
                _digest=item.get("_digest"))


def _preview(cmd, state):
    old = [_record(i) for i in state["items"] if i["status"] != "preview"]
    state["history"] = (old + state["history"])[:_HISTORY]
    state["items"] = []
    files, mode = cmd.get("files", []), cmd.get("mode", "single")
    if mode not in ("single", "batch", "camera") or not isinstance(files, (list, tuple)):
        raise InputError("Pilih satu foto, banyak foto atau kamera.")
    if mode == "batch" and not 2 <= len(files) <= 10:
        raise InputError("Pilih 2 hingga 10 foto.")
    if mode != "batch" and len(files) != 1:
        raise InputError("Pilih satu foto.")
    if sum(photos.size(f) for f in files) > photos.TOTAL_MB * photos.MIB:
        raise InputError(f"Ukuran gabungan melampaui {photos.TOTAL_MB} MiB.")
    seen = {row["_digest"] for row in state["history"]}
    for pos, file in enumerate(files, 1):
        item = dict(id=secrets.token_hex(6), time=_now(), status="preview", message="Pratinjau",
                    results={}, xai={}, maps={}, quality=[], preview="", input="", mode=mode)
        try:
            item.update(photos.preview(file))
            if item["_digest"] in seen:
                item["quality"].append("Duplikat berkas dalam sesi ini.")
            seen.add(item["_digest"])
        except InputError as exc:
            item.update(status="error", message=str(exc))
        except Exception:
            item.update(status="error", message="Berkas tidak dapat diproses.")
        state["items"].append(item)
        _progress(cmd, pos, len(files))


def _outcome(arch, status, message, **extra):
    return dict(tag=f"{arch}-O2", status=status, message=message, **extra)


def _predict(arch, image, demo):
    info = models.inspect(arch)
    if not info["ready"]:
        return _outcome(arch, "blocked", info["message"]), False
    try:
        from . import domain_check

        if not demo and not domain_check.ready(arch):
            return _outcome(arch, "blocked", UNVALIDATED), False
        with models.LOCK:
            bundle = models.bundle(arch)
            if not demo:
                gate = domain_check.check(bundle, image)
                common = gate.get("scope") == "common"
                if gate["status"] == "unavailable":
                    return _outcome(arch, "blocked", UNVALIDATED), common
                if gate["status"] != "accepted" or gate["accepted"] is not True:
                    return _outcome(arch, "rejected", UNKNOWN), common
            from .inference import predict_image

            started = time.perf_counter()
            scores = predict_image(image, bundle)
            ms = (time.perf_counter() - started) * 1_000
            cfg = bundle[1]
            explanations.validate_scores(scores, cfg)
            message = "Contoh riset berlabel. Demonstrasi terbatas." if demo else "Lolos pemeriksaan cakupan."
            return _outcome(arch, "accepted", message, ms=ms, scores=scores, guard=cfg["guarded"],
                            version=cfg["sha256"], demo=demo), False
    except Exception:
        return _outcome(arch, "error", "Analisis gagal. Periksa paket dan dependensi model."), False


def _analyze(cmd, state):
    selection = _select(cmd)
    actual = [i["id"] for i in state["items"]]
    if not actual or cmd.get("ids", actual) != actual:
        raise InputError("Pilihan foto berubah. Tinjau kembali unggahan.")
    demos = photos.demo_manifest()
    for pos, item in enumerate(state["items"], 1):
        # Selalu ganti skor dan peta secara bersamaan, termasuk pada penolakan.
        item.update(results={}, xai={}, maps={}, time=_now())
        if item.get("input"):
            image = photos.decode_png(item["input"])
            demo = item.get("_digest") in demos
            for arch in selection:
                outcome, common = _predict(arch, image, demo)
                if common:
                    item["results"] = {a: _outcome(a, outcome["status"], outcome["message"]) for a in selection}
                    break
                item["results"][arch] = outcome
            states = [r["status"] for r in item["results"].values()]
            if all(s == "accepted" for s in states):
                item.update(status="accepted", message=item["results"][selection[0]]["message"])
            elif "accepted" in states:
                item.update(status="partial", message="Perbandingan tidak lengkap.")
            else:
                chosen = next((r for r in item["results"].values() if r["status"] == "rejected"),
                              item["results"][selection[0]])
                item.update(status=chosen["status"], message=chosen["message"])
        _progress(cmd, pos, len(actual))


def _item(cmd, state):
    for item in state["items"]:
        if item["id"] == cmd.get("id"):
            return item
    raise InputError("Foto tidak lagi aktif dalam sesi.")


def _xai(cmd, state):
    item = _item(cmd, state)
    methods = cmd.get("methods", [cmd.get("method")])
    target, budget = cmd.get("target"), cmd.get("budget")
    selection = _select(cmd)
    if (not isinstance(methods, (tuple, list)) or not 1 <= len(methods) <= 3
            or any(m not in explanations.METHODS for m in methods) or len(set(methods)) != len(methods)
            or type(target) is not int or target not in range(10) or budget not in explanations.BUDGETS):
        raise InputError("Periksa target, metode dan anggaran XAI.")
    if any(item["results"].get(arch, {}).get("status") != "accepted" for arch in selection):
        raise InputError("XAI hanya tersedia untuk prediksi yang diterima.")
    image = photos.decode_png(item["input"])
    item["xai"] = {}
    # Memilih satu arsitektur di stasiun XAI tidak membatalkan hasil model
    # lain pada foto, target, dan anggaran yang sama. Batasi ke enam peta.
    cache = {}
    for arch, maps in item["maps"].items():
        result = item["results"].get(arch, {})
        if result.get("status") != "accepted" or result["version"] != models.CONFIG[arch]["sha256"]:
            continue
        matching = {name: entry for name, entry in maps.items()
                    if entry["target"] == target and entry["budget"] == budget}
        if matching:
            cache[arch] = matching
    item["maps"] = cache
    done = 0
    for arch in selection:
        accepted = item["results"][arch]
        for method in methods:
            maps = cache.setdefault(arch, {})
            try:
                with models.LOCK:
                    bundle = models.bundle(arch)
                    if accepted["version"] != bundle[1]["sha256"]:
                        raise InputError("Versi bobot berubah. Ulangi analisis.")
                    if method not in maps:
                        notify = cmd.get("on_step")
                        if callable(notify):
                            from .inference import _XAI_ACTIVITY
                            count = -1  # Prediksi acuan mendahului perturbasi.
                            started = time.monotonic()
                            last = started - 2

                            def activity(n):
                                nonlocal count, last
                                count += n
                                now = time.monotonic()
                                if now - last >= 1.5:
                                    last = now
                                    notify(arch, method, budget, done, len(selection) * len(methods),
                                           count, int(now - started))

                            token = _XAI_ACTIVITY.set(activity)
                        try:
                            entry = explanations.explain(bundle, image, accepted, target, method, budget)
                        finally:
                            if callable(notify):
                                _XAI_ACTIVITY.reset(token)
                        if entry["status"] == "ok":
                            maps[method] = entry
                    else:
                        entry = maps[method]
            except ImportError:
                entry = dict(method=method, target=target, budget=budget, status="error",
                             message=f"Dependensi {method} tidak lengkap. Periksa requirements.txt di server.")
            except Exception:
                entry = dict(method=method, target=target, budget=budget, status="error",
                             message="Peta gagal dihitung. Periksa dependensi XAI atau coba mode cepat.")
            item["xai"][arch] = entry
            done += 1
            _progress(cmd, done, len(selection) * len(methods))


def _view(state):
    return {k: [{name: v for name, v in item.items() if not name.startswith("_")}
                for item in state[k]] for k in ("items", "history")}


def handle(cmd: dict, session: dict) -> dict:
    """Terima hanya perintah, jangan pernah menerima skor, model atau URL dari klien."""
    previous = session.get(_STATE, dict(items=[], history=[]))
    state = {k: [dict(i) for i in previous[k]] for k in ("items", "history")}
    action = cmd.get("type", "state")
    if action == "state":
        return dict(**_view(state), error="")
    if action == "clear" or (action in ("preview", "analyze") and cmd.get("consent") is not True):
        session.pop(_STATE, None)
        return dict(items=[], history=[], error="" if action == "clear" else "Persetujuan diperlukan.")
    request_id = secrets.token_hex(12)
    session[_STATE] = dict(previous, request_id=request_id)
    error = ""
    download = None
    try:
        if action == "prepare":
            errors = []
            for arch in _select(cmd):
                try:
                    models.prepare(arch)
                except models.PackageError as exc:
                    errors.append(str(exc))
            error = " ".join(errors)
        elif action == "preview":
            _preview(cmd, state)
        elif action == "reset_results":
            if cmd.get("ids") != [item["id"] for item in state["items"]]:
                raise InputError("Pilihan foto berubah. Tinjau kembali unggahan.")
            for item in state["items"]:
                if item.get("input"):
                    item.update(status="preview", message="Pratinjau", results={}, xai={}, maps={})
        elif action == "analyze":
            _analyze(cmd, state)
        elif action == "xai":
            _xai(cmd, state)
        elif action == "delete":
            for key in ("items", "history"):
                state[key] = [i for i in state[key] if i["id"] != cmd.get("id")]
        elif action == "export":
            from .reports import export

            rows = state["items"] if cmd.get("format") == "csv" else [_item(cmd, state)]
            download = export(cmd, rows)
        else:
            raise InputError("Perintah tidak dikenali.")
    except InputError as exc:
        error = str(exc)
    except Exception:
        error = "Pemrosesan gagal. Periksa berkas dan dependensi."
    current = session.get(_STATE, {})
    if current.get("request_id") != request_id:
        return dict(items=[], history=[], error="Permintaan lama dibatalkan.")
    session[_STATE] = dict(state, request_id=request_id)
    response = dict(**_view(state), error=error)
    if download is not None:
        response["download"] = download
    return response

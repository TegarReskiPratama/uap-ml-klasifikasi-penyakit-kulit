"""Ekspor di RAM. Hanya prediksi yang diterima boleh membawa skor atau peta."""
import base64
import csv
import io
import json

from .brand import BRAND, NOTICE
from .photos import InputError, decode_png

MEANING = "Softmax adalah skor relatif di antara 10 kelas. Skor ini bukan peluang diagnosis."
LIMITS = "Kelas sehat tidak tersedia. Penolakan tidak menyatakan kulit sehat."
STATUS = dict(accepted="Diterima", rejected="Ditolak", error="Gagal", partial="Sebagian diterima",
              blocked="Ditahan", preview="Pratinjau")


def _public(item, images, overlays):
    accepted = item["status"] in ("accepted", "partial")
    doc = dict(id=item["id"], waktu_utc=item["time"], status=STATUS[item["status"]],
               pesan=item["message"], model=[], penafian=NOTICE, batas=LIMITS)
    if accepted:
        doc["skor"] = MEANING
        if images:
            doc["masukan"] = item["input"]
    for arch, result in item["results"].items():
        model = dict(tag=result["tag"], status=STATUS[result["status"]], pesan=result["message"])
        if accepted and result["status"] == "accepted":
            model.update(ms=result["ms"], guard=result["guard"], peringkat=result["scores"], xai=[])
            for entry in item["maps"].get(arch, {}).values():
                if entry["status"] != "ok":
                    continue
                model["xai"].append({k: v for k, v in entry.items() if k != "map" or overlays})
        doc["model"].append(model)
    return doc


def _cell(value):
    if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


def _csv(rows):
    out = io.StringIO(newline="")
    writer = csv.writer(out)
    writer.writerow(["id", "waktu_utc", "status_foto", "tag", "status_model", "pesan", "ms",
                     "top_1", "skor_1", "top_2", "skor_2", "top_3", "skor_3",
                     "metode_target_id_mode_detik", "arti_skor", "batasan", "penafian"])
    for doc in rows:
        for model in doc["model"] or [{}]:
            top = [v for s in model.get("peringkat", [])[:3] for v in (s["label"], s["probability"])]
            methods = " | ".join(
                f'{m["method"]} / {m["target"]} / {m["budget"]} / {m["seconds"]:.4f}'
                for m in model.get("xai", [])
            )
            fields = [doc["id"], doc["waktu_utc"], doc["status"], model.get("tag", ""),
                      model.get("status", ""), model.get("pesan", doc["pesan"]), model.get("ms", ""),
                      *(top or [""] * 6), methods, doc.get("skor", "") if top else "", LIMITS, NOTICE]
            writer.writerow([_cell(v) for v in fields])
    return out.getvalue().encode("utf-8-sig")


def _pdf(doc):
    from reportlab.lib.colors import HexColor
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.utils import ImageReader, simpleSplit
    from reportlab.pdfgen.canvas import Canvas

    out = io.BytesIO()
    c = Canvas(out, pagesize=A4, pageCompression=1)
    c.setTitle("Laporan satu foto")
    c.setAuthor(BRAND)
    paper, ink, teal, gray = "#EFF7FA", "#0A1D26", "#106762", "#3A5865"
    w, h = A4

    def block(x, y, width, height, color):
        c.setFillColor(HexColor(color))
        c.rect(x, y, width, height, fill=1, stroke=0)

    def label(x, y, s, size=10, color=ink, bold=False, right=False):
        c.setFillColor(HexColor(color))
        c.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        (c.drawRightString if right else c.drawString)(x, y, s)

    def lines(x, y, text, width, size=9):
        for index, line in enumerate(simpleSplit(text, "Helvetica", size, width)):
            label(x, y - (size + 4) * index, line, size, gray)

    def num(n):
        return f"{n:.2f}".replace(".", ",")

    block(0, h - 104, w, 104, ink)
    block(0, h - 108, w, 4, "#13746D")
    label(35, 805, BRAND, 13, "#B3F5FF", True)
    label(35, 765, "Laporan satu foto", 25, paper, True)
    label(w - 35, 804, "04    /    SESI PRIBADI", 10, "#FFCC4A", True, True)
    label(w - 35, 776, f'ID {doc["id"]}', 10, paper, True, True)
    label(w - 35, 760, doc["waktu_utc"][:19].replace("T", "  ") + " UTC", 9, paper, False, True)
    label(35, 706, doc["status"].upper(), 10, teal, True)
    label(35, 683, doc["pesan"], 12, ink, True)

    media = []
    if "masukan" in doc:
        media.append(("Masukan", doc["masukan"]))
    for idx, model in enumerate(doc["model"]):
        x = 35 + 268 * idx
        block(x, 622, 257, 36, ink)
        label(x + 10, 635, model["tag"], 12, paper, True)
        label(x + 247, 635, model["status"], 10, "#B3F5FF", True, True)
        lines(x + 5, 605, model["pesan"], 247)
        if "peringkat" not in model:
            continue
        label(x + 5, 583, "Guard nonaktif   /   CPU", 9, gray)
        label(x + 252, 583, num(model["ms"]) + " ms", 9, gray, False, True)
        for rank, row in enumerate(model["peringkat"]):
            y = 558 - rank * 18
            if rank < 3:
                block(x, y - 5, 257, 18, "#DDF1F0")
            elif rank % 2 == 0:
                block(x, y - 5, 257, 18, paper)
            label(x + 6, y, str(rank + 1), 8, teal, True)
            label(x + 20, y, row["label"], 8.5, ink, rank == 0)
            label(x + 251, y, num(row["probability"] * 100) + "%", 9, ink, rank == 0, True)
        if model["xai"]:
            target = model["xai"][0]["target"]
            name = next(r["label"] for r in model["peringkat"] if r["class_id"] == target)
            label(x + 5, 369, f"Target XAI  /  {target}", 9, teal, True)
            label(x + 5, 354, name, 9, ink, True)
            for j, entry in enumerate(model["xai"]):
                row = f'{entry["method"]}    /    {entry["budget"]}    /    seed {entry["seed"]}'
                label(x + 5, 337 - j * 15, row, 9, gray)
                label(x + 251, 337 - j * 15, num(entry["seconds"]) + " dtk", 9, gray, False, True)
                if entry.get("map"):
                    media.append((model["tag"][:2] + " " + entry["method"], entry["map"]))
        else:
            label(x + 5, 369, "Belum ada peta XAI yang valid.", 9, gray)
    if "skor" in doc:
        label(35, 285, doc["skor"], 9, gray)
        for n, (caption, png) in enumerate(media):
            x = 35 + n * 76
            block(x, 202, 68, 68, ink)
            c.drawImage(ImageReader(decode_png(png)), x, 202, 68, 68, mask="auto")
            label(x, 189, caption, 7.8, ink, True)
        if any(m.get("xai") for m in doc["model"]):
            lines(35, 165, "Grad-CAM++ memakai kuning untuk dukungan positif. Pada LIME dan SHAP, merah mendukung "
                  "dan biru menurunkan skor target. Skala tiap peta berbeda. Peta tidak menunjukkan batas lesi.", 515)
    else:
        lines(35, 510, "Tidak ada prediksi yang dapat ditampilkan. Periksa status di atas dan gunakan foto statis "
              "yang jelas, cukup terang dan tanpa identitas. Periksa kesiapan model serta pemeriksaan cakupan.", 430, 11)
    block(0, 0, w, 121, paper)
    label(35, 92, NOTICE, 10, ink, True)
    label(35, 72, LIMITS, 9, gray)
    label(35, 55, "Hasil dapat berubah karena pencahayaan, perangkat dan perbedaan data.", 9, gray)
    label(35, 28, "Simpan berkas ini secara pribadi.", 9, teal, True)
    label(w - 35, 28, "1  /  1", 9, gray, False, True)
    c.showPage()
    c.save()
    return out.getvalue()


def export(cmd, items):
    fmt = cmd.get("format")
    if fmt not in ("pdf", "json", "csv") or not items:
        raise InputError("Pilih hasil dan format laporan yang tersedia.")
    rows = [_public(i, fmt != "csv" and cmd.get("include_image") is True,
                    fmt != "csv" and cmd.get("include_map") is True) for i in items]
    if fmt == "csv":
        content, mime, name = _csv(rows), "text/csv", "hasil-batch.csv"
    else:
        mime, name = f"application/{fmt}", f'laporan-{rows[0]["id"]}.{fmt}'
        content = (_pdf(rows[0]) if fmt == "pdf"
                   else json.dumps(rows[0], ensure_ascii=False, allow_nan=False, indent=2).encode("utf-8"))
    return dict(name=name, mime=mime, data=base64.b64encode(content).decode("ascii"))

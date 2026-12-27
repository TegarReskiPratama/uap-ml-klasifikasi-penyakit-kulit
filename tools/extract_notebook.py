"""Ekspor tabel dan grafik agregat yang cocok dengan keluaran notebook yang telah diperiksa."""
import argparse
import base64
import binascii
import csv
import io
import json
from html.parser import HTMLParser
from pathlib import Path
import struct

if __package__:
    from .prepare_assets import TAGS, SELECTED, atomic, digest, require, write_json
else:
    from prepare_assets import TAGS, SELECTED, atomic, digest, require, write_json

TITLE = "Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence"
OUTPUTS = json.loads(Path(__file__).with_name("research_checksums.json").read_text("utf8"))["notebook"]
INDEX = {v:k for k,v in OUTPUTS.items()}
# Tabel pengendali. Data disalin sebagai teks persis seperti ditampilkan, termasuk NA.
CONTROL = {"18_0.csv":(10,"lolos"),"26_1.csv":(10,"validation"),"110_0.csv":(8,"macro_f1"),
           "129_0.csv":(8,"macro_f1"),"133_1.csv":(10,"f1"),"133_2.csv":(10,"f1"),
           "155_0.csv":(24,"kind"),"156_0.csv":(12,"absolute_net"),"166_0.csv":(6,"valid"),
           "168_0.csv":(6,"gain"),"168_1.csv":(6,"mass_auto"),"170_0.csv":(6,"gain"),
           "195_0.csv":(2,"max_abs")}


class Table(HTMLParser):
    """Ratakkan multiindeks pandas, termasuk sel th yang merentang baris dan kolom."""
    def __init__(self):
        super().__init__()
        self.body, self.head, self.spans = [], [], {}
        self.section = self.head
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "tbody":
            self.section = self.body
            self.spans.clear()
        elif tag == "tr":
            self.row = {}
            for i,(remaining,v) in list(self.spans.items()):
                self.row[i] = v
                if remaining == 1:
                    del self.spans[i]
                else:
                    self.spans[i] = remaining - 1, v
        elif tag in ("th","td"):
            self.cell = ""
            self.attrs = dict(attrs)

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data

    def handle_endtag(self, tag):
        if tag in ("th","td"):
            value = self.cell.strip()
            self.cell = None
            i = 0
            while i in self.row:
                i += 1
            for j in range(i,i+int(self.attrs.get("colspan",1))):
                self.row[j] = value
                n = int(self.attrs.get("rowspan",1))
                if n > 1:
                    self.spans[j] = n-1, value
        elif tag == "tr":
            self.section.append([self.row[j] for j in range(len(self.row))])

    def to_csv(self, output):
        n = len(self.body[0])
        require(all(len(row)==n for row in self.body), "Lebar tabel berbeda")
        header = ["_".join(dict.fromkeys(row[i] for row in self.head if i<len(row) and row[i]))
                  or ("indeks" if i==0 else f"indeks_{i}") for i in range(n)]
        if output in CONTROL:
            rows, field = CONTROL[output]
            require(len(self.body)==rows and any(field in h for h in header), "Skema tabel berbeda")
        tags = {v for row in self.body for v in row if v in TAGS}
        if output in ("110_0.csv","129_0.csv"):
            require(tags == set(TAGS), "Delapan konfigurasi tidak lengkap")
        if output in ("168_0.csv","168_1.csv","170_0.csv","195_0.csv"):
            require(tags == set(SELECTED), "Pilihan model tidak cocok")
        buf = io.StringIO(newline="")
        csv.writer(buf).writerows([header,*self.body])
        return buf.getvalue().encode("utf-8-sig"), dict(columns=header,rows=len(self.body))


def extract(path, out):
    cells = json.loads(path.read_text("utf-8-sig"))["cells"]
    require(any(TITLE in "".join(c["source"]) for c in cells if c["cell_type"]=="markdown"), "Judul tidak cocok")
    markdown = "\n".join("".join(o.get("data",{}).get("text/markdown",[]))
                         for c in cells for o in c.get("outputs",[]))
    require("Run 01_da4ec591c01c" in markdown and "6b1cffbe5870" in markdown, "Run atau split berbeda")
    exports = {}
    inventory = []
    for i,c in enumerate(cells):
        outputs = c.get("outputs",[])
        inventory.append(dict(cell=i,kind=c["cell_type"],source_lines=len("".join(c["source"]).splitlines()),
                              outputs=[list(o.get("data",{})) or [o["output_type"]] for o in outputs]))
        for j,o in enumerate(outputs):
            for mime, values in o.get("data",{}).items():
                if mime not in ("image/png","text/html"):
                    continue
                src = "".join(values)
                blob = base64.b64decode(src) if mime=="image/png" else src.encode()
                key = INDEX.get(digest(blob))
                if not key:
                    continue
                require(key not in exports, "Keluaran agregat ganda")
                if mime=="text/html" and key.endswith(".csv"):
                    table = Table()
                    table.feed(src)
                    blob, extra = table.to_csv(key)
                    precision = "teks tabel tampilan notebook"
                elif mime=="image/png" and key.endswith(".png"):
                    require(blob.startswith(b"\x89PNG\r\n\x1a\n"), "PNG tidak valid")
                    extra = dict(zip(("width","height"),struct.unpack(">II",blob[16:24])))
                    precision = "PNG asli keluaran notebook"
                    if int(key.split("_")[0]) in range(87,109,3):
                        tag = TAGS[(int(key.split("_")[0])-87)//3]
                        require(i>0 and tag in "".join(cells[i-1]["source"]), "Tag sebelum kurva salah")
                else:
                    raise ValueError("Tipe keluaran berbeda")
                exports[key] = (blob,dict(file="sel_"+key,cell=i,output=j,kind=key.split(".")[-1],
                                          precision=precision,sha256=digest(blob),source_sha256=OUTPUTS[key],**extra))
    missing = sorted(set(OUTPUTS)-set(exports))
    require(not missing, "Karantina. Keluaran berubah atau hilang pada " + ", ".join(missing))
    for blob,record in exports.values():
        atomic(out/"notebook"/record["file"],blob)
    write_json(out/"notebook"/"manifest.json",dict(run="01_da4ec591c01c",cells=len(cells),
               files=[a[1] for a in exports.values()],inventory=inventory))
    print(f"{len(cells)} sel, {sum(k.endswith('.csv') for k in exports)} CSV, "
          f"{sum(k.endswith('.png') for k in exports)} PNG agregat. Tidak ada sel dijalankan.")


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--notebook", required=True, type=Path)
    parser.add_argument("--out", type=Path, default=Path("data/public"))
    args=parser.parse_args()
    try:
        extract(args.notebook, args.out)
    except (OSError, KeyError, ValueError, binascii.Error) as exc:
        raise SystemExit(f"Ekstraksi ditolak. {exc}") from None

# DermaLens / Brick Lab 06

**Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence**

[Demo Streamlit](https://dermalens-bricklab06.streamlit.app/) · [Repositori](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit) · [Bobot FP32](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/releases/tag/bobot-v1) · [Demo tiga menit dan rubrik](docs/PEMETAAN_UAP.md)

![Derma Lens · Brick Lab 06](docs/gambar/beranda.png)

Proyek UAP Praktikum Machine Learning, Informatika, Universitas Muhammadiyah Malang. Kemiripan tampilan antarkelas, distribusi data yang timpang dan watermark dapat memengaruhi klasifikasi citra kulit. Tujuannya membandingkan dua arsitektur pada pembagian yang sama, mengukur dampak pembatasan fitur dan menelaah alasan di balik skor model.

**Demonstrasi akademik. Hasil model tidak menggantikan diagnosis dokter.** Tidak ada kelas sehat. Gunakan foto berizin tanpa identitas. Pada layanan Cloud foto dikirim ke server.

## Menjelajahi lab

Di beranda, pilih **Masuk lab 3D** atau langsung buka salah satu dari empat stasiun. **Profesor** memperlihatkan personel dan **Karantina B-07** membuka potret pemburu. Pilih **Lihat arena** untuk mengikuti simulasi atau **Penjaga R-07** untuk berganti karakter. Logo DERMA LENS di kiri atas mengembalikan pengguna ke beranda.

Di dalam lab, pilih alat, ketuk layar atau tekan **1–4**. **Esc** kembali ke peta. Tur tidak mengirim berkas. **Arsip riset** dan **Mode ringan** dapat dipakai tanpa bobot. Di ponsel gunakan **Menu**. Profesor, pemburu, penjaga R-07 dan tiga zombi adalah tokoh fiksi. Karantina B-07 terpisah dari analisis.

| Stasiun | Fungsi |
|---|---|
| 01 Unggah citra | Siapkan model, satu foto, batch 2–10 foto, kamera, pratinjau dan pemeriksaan mutu |
| 02 Hasil model | Status cakupan, perbandingan, Top-3, distribusi kelas, durasi |
| 03 Analisis XAI | Target tetap lintas model, Grad-CAM++, LIME dan SHAP, opasitas dan PNG |
| 04 Laporan | PDF, CSV, JSON, hapus riwayat sesi, laporan penelitian dan presentasi UAP |

## Instalasi

Ekstrak ZIP sepenuhnya, buka folder yang berisi `app.py` di VS Code. Untuk salinan Git, gunakan `git clone https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit.git` lalu masuk ke folder repo. Gunakan Python 3.12 64-bit. Unduhan diperlukan saat instalasi. Tidak diperlukan Node.js atau GPU.

### Windows PowerShell

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe tools\verify_project.py
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m streamlit run app.py
```

### Linux x86-64

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python tools/verify_project.py
python -m pytest -q
python -m streamlit run app.py
```

Untuk hanya menjalankan web gunakan `requirements.txt`. Pilih interpreter .venv di VS Code. Buka URL lokal yang dicetak Streamlit. Gunakan Ctrl+C untuk berhenti.

### Bobot dan pemeriksaan domain

ZIP lengkap berisi dua bobot lokal. Pada salinan Git dan Cloud, buka **01 → Siapkan kedua model** jika bobot belum ada. Aplikasi mengunduh satu per satu dari rilis `bobot-v1`, lalu memeriksa ukuran, SHA-256 dan konfigurasi sebelum menggunakan file. Alternatif manual adalah menaruh `CN-O2.pt` sebagai `models/CN/model.pt` serta `RN-O2.pt` sebagai `models/RN/model.pt`. Jalankan `python tools/verify_project.py --require-models` memakai interpreter yang sama. Gunakan `BRICKLAB_OFFLINE=1` untuk mematikan unduhan. Jangan tambahkan file .pt ke git.

Konfigurasi `data/ood/ood_config.json` mengunci pasangan bobot dan praproses. Bila konfigurasi tidak valid, analisis bebas ditahan. Penolakan dapat terjadi pada foto yang sebenarnya sesuai, dan foto di luar cakupan bisa lolos. [Protokol kalibrasi, contoh perintah dan batas](docs/OOD.md) · [Privasi dan penggunaan](docs/ANALISIS.md).

### Menyiapkan ulang artefak secara opsional

Agregat yang diperlukan sudah ada. Untuk memeriksa salinan eksperimen sendiri gunakan folder atau ZIP asli run `01_da4ec591c01c`. Ganti argumen sumber dengan lokasi lokal. Contoh berikut menulis ke folder terpisah.

```powershell
.\.venv\Scripts\python.exe tools\prepare_assets.py --source "..\01_da4ec591c01c_penuh.zip" --out "..\audit-run" --verify-only
.\.venv\Scripts\python.exe tools\prepare_assets.py --source "..\01_da4ec591c01c" --out "..\audit-run"
```

```bash
python tools/prepare_assets.py --source ../01_da4ec591c01c_penuh.zip --out ../audit-run --verify-only
python tools/prepare_assets.py --source ../01_da4ec591c01c --out ../audit-run
python tools/extract_notebook.py --notebook ../UAP_Klasifikasi_Penyakit_Kulit_ConvNeXtTiny_ResNet50_XAI.ipynb --out ../bukti
```

Setelah cocok, gunakan `--out data/public` dari root proyek untuk membangun ulang agregat penuh termasuk grafik. Perintah ekstraksi notebook hanya menulis bukti yang diizinkan. Untuk uji paritas dengan data privat tersedia `python tools/check_cpu.py --run ../01_da4ec591c01c --archive ../dataset.zip --full`. Jangan taruh data pribadi di repo. [Asal data dan uji eksternal](docs/SUMBER_DATA.md).

## Temuan penelitian

[Skin Diseases Image Dataset di Kaggle](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data) memuat 27.153 citra dalam sepuluh kelas. Setelah mengeluarkan 501 duplikat dan 240 konflik label, 26.412 citra dibagi berbasis grup menjadi 18.489 latih, 3.962 validasi dan 3.961 test. Augmentasi hanya untuk train, maksimal empat variasi per asli.

Kedua backbone mulai dari transfer ImageNet. Tahap satu melatih kepala. Tahap kedua membuka blok akhir ConvNeXt-Tiny atau layer4 ResNet50. Ada jalur original dan Watermark Guard untuk tiap arsitektur. Dua checkpoint yang dipilih melalui macro-F1 validasi sama-sama original dengan partial fine-tuning.

| Model | Akurasi test | Macro-F1 | Top-3 | AUC OvR makro |
|---|---:|---:|---:|---:|
| CN-O2 · ConvNeXt-Tiny | **82,68%** | **0,76121** | 97,00% | 0,97886 |
| RN-O2 · ResNet50 | 80,33% | 0,73168 | 96,24% | 0,97297 |

CN-O2 unggul untuk F1 seluruh kelas pada run ini. Macro-F1 memberi bobot sama bagi kelas kecil dan besar. Selisih akurasi +2,348 poin persentase dengan IK 95% [1,072, 3,625] dari bootstrap grup berpasangan. RN-O2 tetap lebih sensitif untuk Tinea, recall 0,7184 dibanding 0,6980. Hasil ini belum diuji pada kohort klinis independen.

| Metode | Gain CN-O2 | Gain RN-O2 | Penafsiran pada 20 citra |
|---|---:|---:|---|
| Grad-CAM++ | 0,00870 | 0,15864 | Paling cepat dan stabil terhadap perturbasi kecerahan kecil |
| LIME | **0,34487** | **0,33232** | Fidelity tertinggi, paling lama |
| SHAP | 0,21265 | 0,23716 | Kontribusi bertanda dan stabilitas tinggi antar-seed |

Gain mengukur penurunan skor target dibanding kontrol acak seluas sama. Setiap pengukuran memiliki batas. Lihat Arsip riset untuk efek fraksi, cakupan pasangan, kinerja per kelas, kesalahan, sensitivitas watermark, ROC dan kalibrasi.

![Perbandingan hasil test](docs/gambar/perbandingan.png)

## Deployment dan pemeliharaan

Di [Streamlit Community Cloud](https://share.streamlit.io/) pilih **Create app → Deploy from repo**. Gunakan repo di atas, branch `main`, berkas `app.py`, **Advanced settings → Python 3.12**. Secrets boleh kosong. Simpan, deploy, periksa log lalu buka URL dari sesi privat. Uji Arsip riset dan kesiapan model. Rincian ada di [panduan deployment](docs/DEPLOY.md).

| Kendala | Tindakan |
|---|---|
| ModuleNotFoundError | Pilih .venv yang benar, pasang requirements dan jalankan python -m pip check |
| Torch dan TorchVision konflik | Gunakan lingkungan CPU bersih. Cocokkan versi 2.8.0+cpu dan 0.23.0+cpu |
| Cold start atau unduhan gagal | Tunggu proses Cloud, periksa rilis dan jaringan. Arsip tetap bisa dibaca |
| RAM terbatas atau XAI gagal | Coba satu foto, satu model, anggaran Cepat, lalu Grad-CAM++. Gunakan Standar di lokal |
| Foto terlalu besar | Ekspor statis JPG/PNG/WebP maksimal 12 MiB per foto, 40 MiB total dan 45 megapiksel |
| Kamera ditolak | Periksa HTTPS dan izin peramban, atau tutup dialog kemudian unggah berkas |

[Sumber dan audit](docs/SUMBER_DATA.md) · [Adaptasi desain](docs/ADAPTASI_BRICK_LAB.md) · [Hasil uji](docs/HASIL_UJI.md) · [Pemetaan UAP](docs/PEMETAAN_UAP.md) · [Lisensi Three.js](brick_lab/LICENSE)

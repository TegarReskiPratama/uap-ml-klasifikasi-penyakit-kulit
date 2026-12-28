# DermaLens / Brick Lab 06

**Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence**

[Demo Streamlit](https://dermalens-bricklab06.streamlit.app/) · [Kode versi ini](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/tree/main) · [Bobot FP32](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/releases/tag/bobot-v1) · [Demo tiga menit dan rubrik](docs/PEMETAAN_UAP.md)

![Derma Lens · Brick Lab 06](docs/gambar/LabV4.png)

Proyek UAP Praktikum Machine Learning, Informatika, Universitas Muhammadiyah Malang. Kemiripan tampilan antarkelas, distribusi data yang timpang dan watermark dapat memengaruhi klasifikasi citra kulit. Tujuannya membandingkan dua arsitektur pada pembagian yang sama, mengukur dampak pembatasan fitur dan menelaah alasan di balik skor model.

**Demonstrasi akademik. Hasil model tidak menggantikan diagnosis dokter.** Tidak ada kelas sehat. Gunakan foto berizin tanpa identitas. Pada layanan Cloud foto dikirim ke server.

## Menjelajahi lab


Versi satu lantai mengembangkan bunker asli dari `af093de` menjadi 22 zona. Demo Streamlit mengikuti branch `main`. Versi sebelumnya tersimpan di `backup/bricklab-v1-af093de`.

**Arsip riset → Proyek dan rubrik UAP** memuat tujuh bagian, dari syarat Image Data hingga dua tautan pengumpulan. Buka **Perbandingan** untuk melihat interval selisih, **Kinerja per kelas** untuk kesalahan per diagnosis, dan **Evaluasi XAI** untuk memahami batas pengukuran.

### Mulai bermain

Pilih **Main karakter**. Dari posisi awal, berjalan mundur ke sedan biru di tengah, tekan **E**, lalu **T** untuk membuka gerbang. Tekan **W** untuk melaju. Saat kembali, tunggu sampai mobil melewati ambang sebelum menutup gerbang. Jika jalur masih terhalang, mundurkan mobil sedikit. Dua kendaraan di samping tetap diparkir.

Buka **Denah → 17 Brick Café** untuk melihat rute, kembali ke mode karakter dan dekati mesin kopi. Tekan **E**, lalu **X** di dekat kursi kosong. Kamar istirahat ada di **zona 22** di ujung koridor timur laut.

### Kontrol

| Kontrol | Fungsi |
|---|---|
| Main karakter atau WASD | Mainkan Leon. W maju, S mundur, A kiri, D kanan terhadap kamera |
| Shift, Spasi, E | Berlari, melompat, memakai alat atau sakelar di dekat pemain |
| Klik lantai, Q, F, R | Arahkan bidikan, tembak, serang dari dekat, isi ulang. Tahan Q untuk menembak berulang |
| X, E, G | Duduk atau berdiri di kursi kosong. E untuk tidur atau bangun di sisi kasur, berinteraksi dengan petugas dan mengambil kopi. G untuk memulai atau menghentikan joget. Ulangi untuk variasi berikutnya |
| V atau Audio | Musik aktif atau mati. Pilih trek manual, mode otomatis, acak, ulang, volume, efek dan suara lingkungan |
| E dan T di gerbang | E untuk berinteraksi dari dekat atau naik turun mobil. T untuk mengoperasikan gerbang dari kedua sisi |
| WASD di mobil | W gas, S rem lalu mundur, A dan D belok. Spasi rem tangan, E keluar saat berhenti |
| H, L, B | Klakson, lampu dan sirene ketika mengemudi |
| M atau Denah | Beralih ke denah atas atau isometrik. Pilih nomor zona, lalu gunakan WASD untuk mengikuti jalur kuning di minimap |
| C atau Kamera | Ganti kamera. Tersedia potret Leon, sudut isometrik asli, kamera bebas, CCTV dan tur sinematik |
| Seret, roda tetikus | Putar dan zoom kamera. Seret dengan tombol kanan untuk menggeser kamera bebas |
| 1–4, Esc | Buka stasiun, tutup tampilan aktif atau kembali ke peta |
| Profesor, Aktivitas, Keamanan | Ikuti profesor, pilih petugas, lihat polisi R.P.D. dan penjaga menghadapi zombi di luar pagar |
| Jeda, Grafis | Jeda animasi atau atur resolusi, efek, batas FPS dan layar penuh |
| Menu, Mode ringan | Akses kendali dari layar sempit atau jalankan empat stasiun dalam 2D |

Zombi berada di luar pagar meski gerbang terbuka. Figur yang pecah akan muncul kembali setelah jeda ketika lokasinya kosong. Gerbang tertutup menahan pemain, kendaraan dan tembakan pemain. Jika kesehatan Leon habis, ia kembali ke lab. Permainan berlangsung di JavaScript tanpa mengirim langkah pemain ke server. Posisi permainan berlaku untuk sesi tab ini.

Di layar sentuh, pilih **Menu → Main karakter** untuk tombol arah, aksi dan lompat. Klik logo Derma Lens untuk halaman pembuka. Tur lab di bilah atas mengunjungi empat stasiun. Tur sinematik di menu Kamera berkeliling 22 zona. Adegan perimeter sepenuhnya fiksi dan terpisah dari keluaran penelitian.

| Stasiun | Fungsi |
|---|---|
| 01 Unggah citra | Siapkan model, satu foto, batch 2–10 foto, kamera, pratinjau dan pemeriksaan mutu |
| 02 Hasil model | Status cakupan, perbandingan, Top-3, distribusi kelas, durasi |
| 03 Analisis XAI | Target tetap lintas model, Grad-CAM++, LIME dan SHAP, opasitas dan PNG |
| 04 Laporan | PDF, CSV, JSON, hapus riwayat sesi, laporan penelitian dan presentasi UAP |

[Catatan rilis](CHANGELOG.md) · [Pengujian V4](docs/UJI_V4.md) · [Aset dan audio](ASSET_LICENSES.md) · [Meja laporan](docs/gambar/LaporanV4.png) · [Mobil patroli](docs/gambar/PatroliV4.png)

## Instalasi

Ekstrak ZIP sepenuhnya, buka folder yang berisi `app.py` di VS Code. Untuk salinan Git, gunakan `git clone --branch main --single-branch https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit.git` lalu masuk ke folder repo. Gunakan Python 3.12 64-bit. Unduhan diperlukan saat instalasi. Tidak diperlukan Node.js atau GPU.

### Windows dan VS Code

Buka folder hasil ekstraksi, lalu klik dua kali `run_local.bat`. Jika belum ada lingkungan Python, skrip akan menjalankan `setup_windows.ps1`. Tunggu instalasi selesai. Buka [127.0.0.1 pada port 8590](http://127.0.0.1:8590/) jika browser belum terbuka. Hentikan dengan Ctrl+C di terminal. Jika port sudah dipakai, atur `$env:BRICKLAB_PORT = '8591'` di terminal PowerShell lalu jalankan `.\run_local.bat`.

Dependensi standar memakai PyTorch CPU. WebGL memanfaatkan GPU peramban. Untuk lingkungan PyTorch CUDA yang sudah kompatibel, pilih lokasi environment lewat `BRICKLAB_ENV` dan set `BRICKLAB_DEVICE=auto`. Instalasi biasa tidak memerlukan CUDA.

### Windows PowerShell secara manual

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe tools\verify_project.py
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m streamlit run app.py --server.address 127.0.0.1 --server.port 8590
```

### Linux x86-64

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python tools/verify_project.py
python -m pytest -q
python -m streamlit run app.py --server.address 127.0.0.1 --server.port 8590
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

[Skin Diseases Image Dataset di Kaggle](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data) memuat 27.153 citra dalam sepuluh kelas. Setelah mengeluarkan 501 duplikat dan 240 konflik label, 26.412 citra dibagi berbasis grup menjadi 18.489 latih, 3.962 validasi dan 3.961 test. Rasio augmentasi maksimal 1∶4 hanya untuk data latih. Gambar validasi dan uji tidak ditambah. Syarat minimal 5.000 gambar dan tiga kelas sudah terpenuhi sebelum augmentasi.

Kedua CNN menggunakan bobot pralatih ImageNet dan menerima RGB 224 × 224. ConvNeXt-Tiny memakai konvolusi depthwise. ResNet50 memakai koneksi residual. Loss berbobot kelas mengurangi dominasi kelas besar. Tahap satu melatih kepala. Tahap kedua membuka blok akhir ConvNeXt-Tiny atau layer4 ResNet50. Ada jalur original dan Watermark Guard untuk tiap arsitektur. Dua checkpoint yang dipilih melalui macro-F1 validasi sama-sama original dengan partial fine-tuning.

| Model | Akurasi test | Macro-F1 | Top-3 | AUC OvR makro |
|---|---:|---:|---:|---:|
| CN-O2 · ConvNeXt-Tiny | **82,68%** | **0,76121** | 97,00% | 0,97886 |
| RN-O2 · ResNet50 | 80,33% | 0,73168 | 96,24% | 0,97297 |

CN-O2 unggul pada macro-F1 dan akurasi agregat pada run ini. Akurasi CN naik dari 75,94% menjadi 82,68% setelah fine-tuning. Akurasi RN naik dari 74,38% menjadi 80,33%. Jalur Guard tahap kedua mencatat macro-F1 0,72221 untuk CN dan 0,55121 untuk RN. Keduanya lebih rendah daripada jalur asli. Guard tetap ditampilkan sebagai eksperimen untuk menguji ketergantungan pada watermark. Macro-F1 memberi bobot sama bagi kelas kecil dan besar. Selisih akurasi +2,348 poin persentase dengan IK 95% [1,072, 3,625] dari bootstrap grup berpasangan. RN-O2 tetap lebih sensitif untuk Tinea, recall 0,7184 dibanding 0,6980. Hasil ini belum diuji pada kohort klinis independen.

| Metode | Gain CN-O2 | Gain RN-O2 | Penafsiran pada 20 citra |
|---|---:|---:|---|
| Grad-CAM++ | 0,00870 | 0,15864 | Paling cepat dan stabil terhadap perturbasi kecerahan kecil |
| LIME | **0,34487** | **0,33232** | Fidelity tertinggi, paling lama |
| SHAP | 0,21265 | 0,23716 | Kontribusi bertanda dan stabilitas tinggi antar-seed |

Gain mengukur penurunan skor target dibanding kontrol acak seluas sama. Setiap pengukuran memiliki batas. Lihat Arsip riset untuk efek fraksi, cakupan pasangan, kinerja per kelas, kesalahan, sensitivitas watermark, ROC dan kalibrasi.

![Perbandingan hasil test](docs/gambar/perbandingan.png)

## Bukti pelaksanaan

[Denah](docs/gambar/Denah.png) · [Leon](docs/gambar/PotretLeon.png) · [Perimeter](docs/gambar/Perimeter.png) · [Rubrik di aplikasi](docs/gambar/RubrikUAP.png) · [Laporan pengujian](docs/HASIL_UJI.md)

Modul meminta tautan repositori dan demo di spreadsheet serta demonstrasi langsung. Kesesuaian topik dengan peserta lain dan penilaian lisan harus diperiksa saat pengumpulan. Gunakan tautan demo yang sesuai dengan versi yang akan dinilai.

## Deployment dan pemeliharaan

Untuk instalasi Cloud baru, di [Streamlit Community Cloud](https://share.streamlit.io/) pilih **Create app → Deploy from repo**. Gunakan repo di atas, branch `main`, berkas `app.py`, **Advanced settings → Python 3.12**. Secrets boleh kosong. Simpan, deploy, periksa log lalu buka URL dari sesi privat. Uji Arsip riset dan kesiapan model. Rincian ada di [panduan deployment](docs/DEPLOY.md).

| Kendala | Tindakan |
|---|---|
| ModuleNotFoundError | Pilih .venv yang benar, pasang requirements dan jalankan python -m pip check |
| Torch dan TorchVision konflik | Gunakan lingkungan CPU bersih. Cocokkan versi 2.8.0+cpu dan 0.23.0+cpu |
| Cold start atau unduhan gagal | Tunggu proses Cloud, periksa rilis dan jaringan. Arsip tetap bisa dibaca |
| RAM terbatas atau XAI gagal | Coba satu foto, satu model, anggaran Cepat, lalu Grad-CAM++. Gunakan Standar di lokal |
| Foto terlalu besar | Ekspor statis JPG/PNG/WebP maksimal 12 MiB per foto, 40 MiB total dan 45 megapiksel |
| Kamera ditolak | Periksa HTTPS dan izin peramban, atau tutup dialog kemudian unggah berkas |

[Sumber dan audit](docs/SUMBER_DATA.md) · [Adaptasi desain](docs/ADAPTASI_BRICK_LAB.md) · [Hasil uji](docs/HASIL_UJI.md) · [Pemetaan UAP](docs/PEMETAAN_UAP.md) · [Lisensi Three.js](brick_lab/LICENSE)

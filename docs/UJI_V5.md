# Laporan uji · DermaLens Brick Lab 06 V5

[Demo Streamlit](https://dermalens-bricklab06.streamlit.app/) · [Kode aplikasi yang diuji](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/commit/338154488dcf3d4dae14187af1473823ec4d106b) · [Panduan demo](DEMO_V5.md) · [Hasil uji V4](UJI_V4.md)

Pengujian memakai Playwright dan Chromium. URL publik dibuka tanpa login. Panel yang dimuat menampilkan skrip `district.js?v=v5.2`, 11 kendaraan, 12 trek, 22 zona internal dan run penelitian `01_da4ec591c01c`. Hasil di bawah berlaku pada skenario yang dijalankan. PASS berarti pemeriksaan spesifik dalam tes terpenuhi.

## Prediksi dan XAI Standar · PASS

Satu potongan dermoskopi anonim berizin, metadata dibuang. Kedua arsitektur memakai input dan target yang sama. Prediksi bersama setelah model siap membutuhkan 1,1 detik di lokal dan 2,6 detik di Streamlit. Untuk setiap model, tes memeriksa sepuluh nilai terhingga dan jumlah probabilitas. Tidak ada foto, label pengguna atau peta dari pengujian ini di GitHub.

| Metode | ConvNeXt-Tiny di Cloud | ResNet50 di Cloud | Waktu total di Cloud | Waktu total lokal |
|---|---:|---:|---:|---:|
| Grad-CAM++ | 0,15 dtk | 0,11 dtk | 1,1 dtk | 1,0 dtk |
| SHAP · 500 evaluasi | 35,78 dtk | 26,44 dtk | 63,2 dtk | 52,9 dtk |
| LIME · 1.000 sampel | 68,33 dtk | 52,85 dtk | 122,0 dtk | 90,4 dtk |

Kolom per model memakai timer komputasi aplikasi. Waktu total diukur dari klik hingga hasil kedua arsitektur tersedia di browser. Enam kombinasi selesai tanpa timeout selama pengujian. Kecepatan server bisa berubah saat aplikasi bangun atau dipakai bersamaan.

[Uji XAI](../tests/xai.cjs) juga memeriksa lapisan target Grad-CAM++, anggaran SHAP dan LIME, peta berukuran 224 × 224, perubahan opasitas, pemilihan ulang tiap model, enam PNG, PDF, JSON, CSV dan pengosongan sesi. Satu contoh cukup untuk menguji alur inferensi ini. Metrik evaluasi penelitian berasal dari [arsip penelitian](../data/public/research.json).

## Fitur yang diuji

| Status | Cakupan | Pengamatan |
|---|---|---|
| PASS | Lokal · Python | 34 tes berhasil. Kedua bobot terverifikasi. Arsip mencakup 10 kelas, 8 konfigurasi, 3.961 citra uji dan 600 peta XAI penelitian |
| PASS | Lokal dan Cloud · [dunia](../tests/world.cjs) | Peta, penanda, cuaca, waktu, pengaturan populasi, kontrol, inventaris, penyimpanan, penjaga menara dan patroli menembak. Pada satu sampel ekstrem teramati 72 zombi tambahan aktif dan 79 zombi hidup secara keseluruhan |
| PASS | Lokal dan Cloud · aktivitas | Repetisi terdeteksi pada sembilan latihan, meninju dan blok saat sparring, joget, pilihan musik DJ, lampu studio, makan burger dan minum cappuccino sambil duduk, empat menara, suplai, evakuasi, TV dan masuk rumah |
| PASS | Lokal dan Cloud · transportasi | Semua 11 kendaraan dinaiki, bergerak, direm dan ditinggalkan melalui kontrol permainan. Jarak uji pendek untuk tiap kendaraan. Sedan diuji lebih jauh melewati gerbang, membelok, menabrak zombi dan kembali |
| PASS | Lokal dan Cloud · [arsip](../tests/archive.cjs) | Ringkasan, presentasi, pencarian, kurva, tooltip, zoom, urutan data dan unduhan SVG/CSV |
| PASS | Lokal dan Cloud · [navigasi](../tests/interactive.cjs) | Pergerakan, lari, lompatan, dinding, peta, kamera, petugas kebersihan, patroli, jeda, pintu, stasiun E dan tidak ada perubahan versi Streamlit saat berjalan |
| PASS | Lokal · [mode dan progres](../tests/progress.cjs) | Sebelas jenis zombi, kabut, Survival, gelombang kedua, misi, penanda peta, Riset, Sinematik, Jelajah dan permainan baru |
| PASS | Lokal · [browser](../tests/browser.cjs) dan [layout](../tests/layout.cjs) | WebGL dan mode ringan. 33 halaman arsip dalam tujuh bagian. Layar penuh dan batas kontrol utama lulus pemeriksaan pada sembilan ukuran layar dari 360 × 650 hingga 1440 × 900, termasuk 667 × 375 mendatar |
| PASS | Cloud · [permainan](../tests/field.cjs) | Seluruh 12 trek dan kontrol suara, kursi, kopi, tidur, menari, isi ulang, aksi jarak dekat, tembakan, benturan, pecahan, respawn, gerbang, sirene, lampu, klakson, mobil, jejak air dan lumpur |
| PASS | Lokal dan Cloud · [input media](../tests/media.cjs) | Dua gambar aplikasi dalam batch dan kamera sintetis Chromium ditolak oleh kedua model dengan pesan “Maaf, gambar tidak diketahui.” |
| PARTIAL | Penyaringan gambar asing | Tiga masukan uji ditolak. Penyaring domain tidak menjamin semua foto di luar dataset dapat ditolak. Lihat [evaluasi terpisah](OOD.md) |
| PARTIAL | Tabrakan dan animasi | Jalur yang diuji dapat dimainkan. Collision berbasis volume sederhana. Belum ada uji menyeluruh semua pasangan objek, pose dan sudut kamera. Kontak tangan, lantai dan alat dapat meleset saat transisi |
| PARTIAL | Permainan panjang | Sudah diuji sampai gelombang kedua dan dalam 24 siklus kontrol. Seluruh ronde, semua kombinasi misi, permainan berjam-jam dan beban server serentak belum diuji |
| NOT TESTED | Perangkat fisik lain | Kamera fisik, ponsel asli, Safari dan GPU selain yang tertera di bawah belum diuji pada V5 |

**Koreksi pengujian.** Skrip permainan V4 semula mengharapkan HP turun di koordinat (4, 26). Di V5 koordinat ini berada di pelataran gym yang aman. Uji lama kehabisan waktu menunggu kerusakan. Uji baru memastikan HP tetap 100 di zona hijau, lalu menguji serangan di jalan zona merah dan kemunculan ulang musuh. Kedua kondisi lulus di Cloud. Dalam skenario terisolasi, skrip menunda tembakan sekutu supaya target tidak dihancurkan petugas sebelum sempat menyerang. Perilaku petugas diuji terpisah.

**Respons Cloud.** Pada profil tamu, halaman pembungkus Streamlit memunculkan HTTP 403 untuk pencatatan pembukaan aplikasi dan HTTP 404 untuk detail pengguna serta skrip Heap Analytics. Ketiganya berada di luar komponen Brick Lab. Uji dunia tidak mendeteksi respons gagal untuk aset komponen atau pengecualian JavaScript di halaman. Akun dan analitik platform tidak diubah.

## Performa lokal

Chromium pada Windows, ANGLE D3D11, NVIDIA GeForce RTX 4060 Laptop, 1920 × 1200, preset High. [Profil render](../tests/profile.cjs) mengambil sampel lima detik per adegan sesudah pemanasan. Angka ini mewakili sesi singkat. FPS dibatasi oleh preset dan dapat berbeda pada perangkat lain.

| Adegan | Rata-rata FPS | Persentil ke-95 durasi frame |
|---|---:|---:|
| Peta lab | 60 | 18,1 ms |
| Pemindai | 60 | 17,9 ms |
| B-07 | 60 | 18,2 ms |
| Studio | 60 | 18,2 ms |
| Dekat menara | 60 | 18,0 ms |
| Jalan dengan populasi ekstrem | 60 | 17,9 ms |

Render 3D berhenti saat arsip terbuka. Tidak ada galat WebGL dalam sampel. Dalam [uji kestabilan](../tests/soak.cjs) 24 siklus dengan 144 tembakan dan pergantian kamera serta audio, jumlah kanvas tetap satu. Enam sampel setelah pengumpulan sampah menunjukkan 71 tekstur, 437 geometri, 25 program shader dan heap JavaScript 42,6–44,1 MiB. Versi sesi Streamlit tetap sama. Uji singkat ini tidak membuktikan tidak ada kebocoran memori jangka panjang.

## Reproduksi

Jalankan [aplikasi lokal](../README.md#instalasi) pada port 8590. Perintah berikut dijalankan dari folder proyek. Node.js dan Playwright hanya diperlukan untuk pengujian antarmuka.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe tools\verify_project.py --require-models
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
node tests/layout.cjs
node tests/archive.cjs
node tests/interactive.cjs
node tests/field.cjs
node tests/world.cjs
node tests/progress.cjs
node tests/media.cjs
node tests/profile.cjs
node tests/soak.cjs
```

Untuk pengujian XAI lokal, atur variabel lingkungan `BRICKLAB_TEST_JPEG` ke jalur JPEG anonim yang diizinkan lalu jalankan `node tests/xai.cjs`. Foto tidak disertakan. Skrip navigasi menempatkan Leon di titik awal skenario agar setiap aktivitas dapat diuji secara terpisah. Interaksi, tombol, waktu simulasi dan rendering berjalan pada aplikasi. Pengujian tersebut tidak membuktikan bahwa setiap rute dapat diselesaikan dengan berjalan kaki dari lab.

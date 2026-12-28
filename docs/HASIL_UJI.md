# Pengujian sebelum V4

Lihat [laporan V4](UJI_V4.md) untuk hasil terbaru. Angka pada halaman ini dicatat sebelum penambahan kamar, gerbang dan kendaraan.

Pengujian lokal dilakukan di Windows melalui Streamlit pada 127.0.0.1 port 8590 dengan Python 3.12 dan Chromium. PyTorch 2.8.0 CPU menjalankan prediksi. WebGL menggunakan RTX 4060 Laptop melalui ANGLE D3D11. Angka di halaman ini mengukur fungsi aplikasi. Metrik penelitian tetap berasal dari run terkunci `01_da4ec591c01c`.

## Uji langsung Streamlit Community Cloud

Pengujian di [DermaLens Brick Lab 06](https://dermalens-bricklab06.streamlit.app/) menggunakan Chromium tanpa login dan satu JPEG dermoskopi anonim berizin yang sama. Metadata dibuang sebelum unggahan. Hasil ini mengukur fungsi aplikasi untuk satu contoh. Angka akurasi di arsip tidak berubah.

### Perbaikan pergantian model

Pada versi `3ec753c`, keenam kombinasi berhasil saat memilih kedua model sekaligus. Uji tambahan dengan bobot asli secara lokal menunjukkan bahwa menghitung ulang XAI untuk satu arsitektur menghapus peta arsitektur lain. Laporan berikutnya bisa kehilangan sebagian peta.

[Perbaikan 5fba33a](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/commit/5fba33ae2d397abc313de9f61d7cf756bf01226e) mempertahankan hingga enam peta untuk foto, versi model, target dan anggaran yang cocok. Prediksi baru mengosongkan peta untuk foto itu. Uji regresi juga memeriksa pergantian target, mode komputasi dan penghapusan sesi.

### Hasil setelah perbaikan

Kedua model menerima foto. Masing-masing menghasilkan 10 skor bernilai terhingga dengan jumlah mendekati satu. Hasil prediksi kedua model terlihat sekitar 1,7 detik setelah klik. Semua metode memakai mode **Standar** dan target yang sama.

| Metode | ConvNeXt-Tiny CN-O2 | ResNet50 RN-O2 | Kedua model di antarmuka |
|---|---:|---:|---:|
| Grad-CAM++ | 0,14 dtk | 0,16 dtk | 1,2 dtk |
| SHAP, 500 evaluasi per model | 35,42 dtk | 25,33 dtk | 62,0 dtk |
| LIME, 1.000 sampel per model | 67,44 dtk | 48,63 dtk | 117,4 dtk |

Kolom per model menunjukkan waktu komputasi yang dilaporkan server. Kolom terakhir mencakup proses berurutan, pengiriman dan jeda pemeriksaan browser. Waktu dapat berubah sesuai beban dan kesiapan server.

- **XAI** — Enam peta PNG berukuran 224 × 224 berhasil diunduh. Penggeser opasitas mengubah tampilan lapisan. Setelah setiap metode, urutan kedua model → CN → RN mempertahankan isi peta dan catatan waktu komputasi yang sama. Permintaan ulang membutuhkan 1,1–2,2 detik. Tidak ada timeout pada uji ini.
- **Laporan** — PDF memiliki penanda awal dan akhir yang valid. JSON memuat dua model dengan masing-masing sepuluh peringkat dan tiga metode Standar. CSV memuat kedua model serta ketiga metode. Berkas uji dihapus dan sesi dikosongkan.
- **Penolakan** — Dua tangkapan layar nonkulit dalam satu batch dan satu jepretan kamera sintetis ditolak dengan pesan “Maaf, gambar tidak diketahui.” Tiga contoh ini tidak menjamin semua masukan di luar cakupan akan tertolak.
- **Lab** — Uji mencakup 21 zona, 134 penghalang, 28 NPC, perimeter, WASD, lari, lompatan, interaksi, pintu, kamera, denah, jeda, tur dan empat stasiun. Gerakan mempertahankan versi sesi Streamlit.
- **Arsip** — 33 halaman, tujuh bagian UAP, enam tahap presentasi, pencarian, perubahan kurva, tooltip, pembesaran PNG, pengurutan tabel serta unduhan CSV dan SVG berfungsi. Navigasi diuji dalam WebGL dan mode ringan pada lebar 360, 390, 768 dan 1.440 piksel.
- **Konsol** — Di luar komponen lab, halaman tamu Streamlit mencatat HTTP 403 pada `/api/v1/app/event/open` dan HTTP 404 pada `/api/v2/user/details` serta skrip `heap-.js` dari Heap. Skrip pengujian mencatatnya terpisah dan tetap memeriksa kegagalan aplikasi. Ketiga permintaan tersebut tidak menghalangi alur yang diuji.

Pengujian dilakukan satu sesi analisis pada satu waktu, tanpa uji beban. Hasil ini tidak menilai kemampuan diagnosis atau menjamin ketersediaan layanan setiap saat.

## Model dan XAI lokal

Dua pengujian menggunakan satu foto dermoskopi anonim berizin yang sama. Metadata JPEG dihapus sebelum dikirim ke aplikasi lokal. Setiap checkpoint menghasilkan 10 skor dan status diterima. Ketiga metode menggunakan anggaran Standar, dengan kelas target yang sama di kedua model. Tabel berisi detik komputasi yang dilaporkan mesin XAI pada pengujian kedua. Waktu antarmuka mencakup kedua model, pengiriman dan interval pemeriksaan.

| Metode | CN-O2 | RN-O2 | Waktu antarmuka | Konfigurasi |
|---|---:|---:|---:|---|
| Grad-CAM++ | 0,20 | 0,17 | 2,3 | Blok fitur terakhir CN dan blok terakhir layer4 RN |
| SHAP | 21,28 | 18,00 | 41,6 | 500 evaluasi per model |
| LIME | 41,20 | 38,56 | 80,8 | 1.000 sampel per model |

- Enam hasil berstatus berhasil. Setiap peta dapat diunduh sebagai PNG. Ekspor PDF, JSON dan CSV selesai. Kanvas 3D tetap sama dan sesi dikosongkan. Tidak ada timeout pada dua percobaan lokal ini.
- Mode batch menerima dua gambar antarmuka untuk menguji penolakan. Kamera memakai perangkat sintetis Chromium. Ketiga input memunculkan **Maaf, gambar tidak diketahui.** Pengujian ini tidak membuktikan semua gambar di luar distribusi akan tertolak.
- Kedua bobot lokal dan integritas agregat terverifikasi. Pemeriksaan memuat 10 kelas, 8 konfigurasi, 3.961 citra uji, dan 600 peta dalam evaluasi penelitian. Hasil uji fungsional pada satu citra tidak digunakan untuk memperbarui akurasi.
- Pengujian Python dengan pytest menghasilkan 34 tes lulus setelah perbaikan pergantian arsitektur XAI.

## Navigasi dan tampilan

| Lingkup | Pemeriksaan |
|---|---|
| Denah | 21 tujuan memiliki rute dari titik awal. Uji mengambil sampel sepanjang tiap segmen dan memeriksa seluruh titik tugas NPC. Pusat 134 penghalang menolak posisi pemain. |
| Kendali | Tombol WASD, Shift, Spasi, E, M, C, Esc, jeda, tur, pilihan kamera dan minimap diuji. Pemain berhenti di depan tabung. Skenario pintu dan stasiun dimulai dari titik dekat alat yang ditetapkan oleh skrip, lalu dijalankan dengan keyboard. |
| Personel | 28 NPC terjadwal di luar profesor utama dan empat petugas pagar. Pada pengamatan sekitar lima detik, 27 NPC berpindah posisi atau berganti tugas. Teramati kegiatan menyapu, mengepel, mengelap meja dan komputer serta mengangkut sampah. |
| Perimeter | Empat petugas melepaskan tembakan. Zombi paling dekat berada pada z 12,35 dan garis pagar pada z 10,22. Tidak ada zombi di ruang sampel. |
| Arsip | 33 halaman diperiksa pada WebGL dan mode ringan. Ketujuh bagian ringkasan UAP termuat. Nilai dan istilah kunci diperiksa. |
| Responsivitas | Uji pintasan dan navigasi pada lebar 360, 390, 768, dan 1.440 piksel. Emulasi layar sentuh 390 × 844 mencakup gerak lompat dan pemeriksaan ulang jarak tombol. |
| Streamlit | Nomor versi sesi dan elemen kanvas tidak berubah selama perpindahan pemain. Gerakan, kamera, NPC dan peta berlangsung di browser. |

[Tampilan utama](gambar/LabTerpadu.png) · [Pemain](gambar/MainLeon.png) · [Denah](gambar/Denah.png) · [Perimeter](gambar/Perimeter.png) · [Arsip](gambar/RubrikUAP.png) · [Ponsel](gambar/MobileGame.png)

## Profil render

Preset High, 1920 × 1200 piksel. Sampel sekitar lima detik per adegan setelah transisi. P95 menyatakan persentil ke-95 waktu antar-frame.

| Adegan | FPS rata-rata | P95 | Kesalahan WebGL |
|---|---:|---:|---:|
| Peta | 60,0 | 18,0 ms | 0 |
| Pemindai | 60,0 | 18,0 ms | 0 |
| B-07 | 60,0 | 18,0 ms | 0 |

Render pertama tercatat sekitar 1,2 detik setelah inisialisasi adegan. Ketika arsip aktif, kanvas tidak menggambar frame baru selama periode ukur. Hasil ini berlaku pada perangkat dan durasi tersebut.

## Mengulang pemeriksaan

Ikuti [petunjuk lokal](../README.md). Untuk pengujian browser tambahan pasang Node.js, Playwright dan Chromium. Jalankan perintah dari direktori proyek. Salinan ZIP berisi bobot. Untuk salinan Git, siapkan kedua model terlebih dahulu melalui stasiun pertama.

```powershell
.\.venv\Scripts\python.exe tools\verify_project.py --require-models
.\.venv\Scripts\python.exe -m pytest -q
npm install --no-save --package-lock=false playwright
npx playwright install chromium
$env:LAB_URL = "http://127.0.0.1:8590"
node tests/browser.cjs
node tests/interactive.cjs
node tests/archive.cjs
node tests/media.cjs
node tests/profile.cjs
```

Untuk uji XAI lokal, isi variabel lingkungan `BRICKLAB_TEST_JPEG` dengan jalur absolut ke satu JPEG dermoskopi anonim yang berizin, lalu jalankan `node tests/xai.cjs`. Skrip membuka dialog persetujuan lokal dan menyetujui pemrosesan foto tersebut. Foto dan keluaran individu tidak dibundel di Git atau ZIP.


### Mengulang uji pada situs publik

Gunakan sesi PowerShell terpisah. Pastikan situs aktif. Perintah berikut menguji antarmuka dan mengirimkan dua tangkapan layar lab serta satu jepretan kamera virtual. Kamera fisik tidak diakses.

```powershell
$env:LAB_URL = "https://dermalens-bricklab06.streamlit.app/"
$env:BRICKLAB_CLOUD_TEST = "1"
node tests/browser.cjs
node tests/interactive.cjs
node tests/archive.cjs
node tests/media.cjs
```

Untuk uji prediksi dan XAI, gunakan hanya **satu JPEG anonim yang diizinkan untuk dikirim ke Cloud**. Periksa secara visual terlebih dahulu. Skrip menyetujui pemrosesan pada dialog aplikasi, menunggu setiap metode hingga 15 menit, menguji ekspor, lalu menghapus unduhan dan mengosongkan sesi pada jalur normal. Pengujian ini memerlukan variabel khusus Cloud dan tidak mengambil berkas dari variabel pengujian lokal.

```powershell
$env:BRICKLAB_CLOUD_JPEG = Read-Host "Jalur absolut JPEG anonim berizin untuk Cloud"
try {
    node tests/xai.cjs
} finally {
    Remove-Item Env:BRICKLAB_CLOUD_JPEG, Env:BRICKLAB_CLOUD_TEST, Env:LAB_URL -ErrorAction SilentlyContinue
}
```

## Batas verifikasi

Belum diuji pada kamera fisik, HP fisik, lingkungan Windows baru tanpa dependensi, inferensi CUDA dan penggunaan ramai. Pemeriksaan titik dan skenario gerak tidak mencakup seluruh kemungkinan tabrakan atau kontak tangan selama animasi. Belum ada pengujian klinis eksternal independen. Topik peserta lain, isian spreadsheet dan penilaian lisan belum diverifikasi. [Catatan pengujian V1](UJI_V1.md) disimpan terpisah.

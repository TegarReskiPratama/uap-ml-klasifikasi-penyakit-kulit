# Hasil pengujian versi satu lantai

Pengujian dilakukan di Windows melalui Streamlit pada 127.0.0.1 port 8590 dengan Python 3.12 dan Chromium. PyTorch 2.8.0 CPU menjalankan prediksi. WebGL menggunakan RTX 4060 Laptop melalui ANGLE D3D11. Angka di halaman ini mengukur fungsi aplikasi. Metrik penelitian tetap berasal dari run terkunci `01_da4ec591c01c`.

## Model dan XAI

Dua pengujian menggunakan satu foto dermoskopi anonim berizin yang sama. Metadata JPEG dihapus sebelum dikirim ke aplikasi lokal. Setiap checkpoint menghasilkan 10 skor dan status diterima. Ketiga metode menggunakan anggaran Standar, dengan kelas target yang sama di kedua model. Tabel berisi detik komputasi yang dilaporkan mesin XAI pada pengujian kedua. Waktu antarmuka mencakup kedua model, pengiriman dan interval pemeriksaan.

| Metode | CN-O2 | RN-O2 | Waktu antarmuka | Konfigurasi |
|---|---:|---:|---:|---|
| Grad-CAM++ | 0,20 | 0,17 | 2,3 | Blok fitur terakhir CN dan blok terakhir layer4 RN |
| SHAP | 21,28 | 18,00 | 41,6 | 500 evaluasi per model |
| LIME | 41,20 | 38,56 | 80,8 | 1.000 sampel per model |

- Enam hasil berstatus berhasil. Setiap peta dapat diunduh sebagai PNG. Ekspor PDF, JSON dan CSV selesai. Kanvas 3D tetap sama dan sesi dikosongkan. Tidak ada timeout pada dua percobaan lokal ini.
- Mode batch menerima dua gambar antarmuka untuk menguji penolakan. Kamera memakai perangkat sintetis Chromium. Ketiga input memunculkan **Maaf, gambar tidak diketahui.** Pengujian ini tidak membuktikan semua gambar di luar distribusi akan tertolak.
- Kedua bobot lokal dan integritas agregat terverifikasi. Pemeriksaan memuat 10 kelas, 8 konfigurasi, 3.961 citra uji, dan 600 peta dalam evaluasi penelitian. Hasil uji fungsional pada satu citra tidak digunakan untuk memperbarui akurasi.
- Pengujian Python dengan pytest menghasilkan 33 lulus.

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
node tests/media.cjs
node tests/profile.cjs
```

Untuk uji XAI lokal, isi variabel lingkungan `BRICKLAB_TEST_JPEG` dengan jalur absolut ke satu JPEG dermoskopi anonim yang berizin, lalu jalankan `node tests/xai.cjs`. Skrip membuka dialog persetujuan lokal dan menyetujui pemrosesan foto tersebut. Foto dan keluaran individu tidak dibundel di Git atau ZIP.

## Batas verifikasi

Belum diuji pada kamera fisik, HP fisik, lingkungan Windows baru tanpa dependensi, inferensi CUDA, penggunaan ramai, dan Streamlit Cloud untuk versi ini. Pemeriksaan titik dan skenario gerak tidak mencakup seluruh kemungkinan tabrakan atau kontak tangan selama animasi. Belum ada pengujian klinis eksternal independen. Topik peserta lain, isian spreadsheet dan penilaian lisan belum diverifikasi. [Catatan pengujian V1](UJI_V1.md) disimpan terpisah.

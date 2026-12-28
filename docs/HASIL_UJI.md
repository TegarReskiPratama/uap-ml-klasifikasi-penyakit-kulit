# Laporan pengujian Brick Lab 06

## Batas bukti

Angka akurasi test dan ringkasan XAI di arsip berasal dari eksperimen terkunci. Notebook mencatat hasil PASS untuk reload 32 sampel per model dengan galat yang dilaporkan nol. Tabel berikut mencatat pengujian aplikasi baru secara terpisah. Tidak ada pelatihan ulang.

| Pemeriksaan | Status | Hasil |
|---|---|---|
| Venv Python 3.12 CPU dan `python -m pip check` | LULUS | Windows, Streamlit 1.69.0, torch 2.8.0+cpu dan torchvision 0.23.0+cpu. Tidak ada dependensi rusak |
| `python -m compileall -q app.py core tools tests` dan `python -m pytest -q` | LULUS | 33 tes, termasuk penggantian model, penolakan ID kedaluwarsa, AppTest dua kali render dan satu komponen |
| `python tools/verify_project.py --require-models` | LULUS | Checksum agregat, berkas kedua model, 10 kelas, delapan konfigurasi, 123 epoch, 3.961 test, enam kombinasi XAI, 600 peta, NA dan interval |
| `python tools/prepare_assets.py --source RUN --out data/public --verify-only` | LULUS | Folder penuh 111 sumber lolos, 7.562 berkas di luar daftar diabaikan, 0 ditolak. Arsip asli 81 anggota terverifikasi termasuk daftar berkas |
| `python tools/extract_notebook.py --notebook NOTEBOOK --out BUKTI` | LULUS | 210 sel, 31 CSV, 26 PNG agregat, tanpa eksekusi sel |
| `python -m streamlit run app.py --server.headless true` | LULUS | Server lokal aktif. Peta, stasiun, pembaca dan dialog berjalan |
| Pemeriksaan ZIP | LULUS | Validasi nama dan CRC, ekstraksi folder bersih, verifikasi model, compile dan pytest. Distribusi lengkap menyertakan dua .pt lokal |
| Instalasi dan startup Cloud | LULUS | Python 3.12, wheel Linux CPU. Verifikasi URL publik tanpa login, 3D, arsip 82,68% dan 80,33%, penyiapan dua bobot |
| Analisis di Cloud | LULUS TERBATAS | Dalam sesi publik, gambar nonklinis berupa tangkapan layar lab ditolak untuk kedua model dengan “Maaf, gambar tidak diketahui.” kemudian sesi dikosongkan. Tidak ada foto pasien yang dikirim |
| Kamera | LULUS TERBATAS | Izin ditolak di Chromium, dialog dapat ditutup dan sesi tetap kosong. Kamera virtual Chromium berhasil menghasilkan satu pratinjau dan sesi dapat dikosongkan. Perangkat kamera fisik belum diuji |
| Uji klinis eksternal, kulit sehat, penyakit di luar label | BELUM DIUJI | Belum tersedia kohort independen dengan label acuan dan pemeriksaan overlap |

## Pengujian inferensi baru

Perintah reproduksi dari root menggunakan data privat berizin.

```bash
python tools/check_cpu.py --run ../01_da4ec591c01c --archive ../dataset.zip --full
```

Tiap arsitektur dibandingkan dengan 32 contoh untuk praproses dan 32 probabilitas test yang tersimpan. Galat praproses nol, kecocokan Top-1 32/32 per model. Galat absolut maksimum probabilitas CN 2,6822 × 10⁻⁶ dan RN 3,3975 × 10⁻⁶. Rerata satu foto pada pengukuran ini 140,03 ms dan 153,18 ms. Waktu tersebut dipengaruhi beban laptop dan berbeda dari inferensi GPU batch 32 di arsip.

Untuk satu citra penelitian, target acuan sama dan seed 42, 12 dari 12 pemanggilan XAI menghasilkan peta valid. Galat skor target vs prediksi CPU nol. Koefisien Spearman peta Standar terhadap peta arsip terendah 0,999999961. Ini pemeriksaan implementasi pada satu target.

| Model | Metode | Cepat, detik | Standar, detik | Galat absolut maksimum peta Standar |
|---|---|---:|---:|---:|
| CN-O2 | Grad-CAM++ | 0,329 | 0,206 | 1,88 × 10⁻⁵ |
| CN-O2 | LIME | 8,298 | 68,031 | 1,97 × 10⁻⁷ |
| CN-O2 | SHAP | 25,236 | 30,288 | 2,88 × 10⁻¹⁰ |
| RN-O2 | Grad-CAM++ | 0,175 | 0,153 | 9,92 × 10⁻⁵ |
| RN-O2 | LIME | 2,711 | 52,854 | 1,95 × 10⁻⁷ |
| RN-O2 | SHAP | 3,330 | 25,160 | 1,31 × 10⁻⁹ |

Pengukuran lengkap untuk seluruh rangkaian XAI sekitar 217,27 detik dan 568,52 detik CPU. Puncak proses 1.784,41 MiB. Biaya pemanggilan pertama dapat besar. Gunakan Standar secara lokal jika sumber daya Cloud terbatas. Enam peta Cepat juga diuji melalui jalur sesi Python, termasuk laporan PDF tanpa media dan laporan dengan media atas pilihan eksplisit.

## Interaksi, privasi dan perbaikan

- Prototipe dibuka luring dan enam tangkapan layar digunakan untuk membandingkan peta, stasiun dan arena. Desain baru diuji di Chromium 1366 × 768, 1440 × 900, 768 × 1024, 390 × 800 dan 360 × 800. [Contoh ponsel](gambar/ponsel.png).
- Saat pengembangan, akses anggaran sebelum ada peta menyebabkan fallback 2D. Pemeriksaan data kosong ditambahkan. Uji ulang WebGL menghasilkan satu canvas melalui rerun, tombol 1–4 dan Esc. Batas area gambar dan offset panel diperbaiki setelah inspeksi layar kecil.
- Kamera profesor, Penjaga R-07, Spora, Kristal, Bara, kenaikan KO dan berhentinya penghitung di luar arena diperiksa. Tur dapat dihentikan. Animasi dijeda dengan preferensi gerak minimal. Denah tetap bekerja saat WebGL dinonaktifkan.
- Uji awal menyertakan 32 halaman dan empat ukuran. Uji lanjutan mengecek 33 halaman termasuk Validasi aplikasi dan 10 tautan dari latihan ke sumber pembahasan, dengan WebGL aktif maupun nonaktif. Pemeriksaan Tinea membedakan F1 dan recall. Fidelity CN-O2 LIME 0,34487, 19 pasangan pada 30%, filter waktu Grad-CAM++ dan unduhan tabel telah diperiksa.
- Uji browser lokal pada batch campuran menghasilkan dua foto diterima kedua model, satu sebagian, satu objek umum ditolak dan satu berkas rusak. Grad-CAM++, LIME dan SHAP mode Cepat untuk kedua model, penggantian target, PNG, PDF, JSON, CSV, penolakan tanpa skor dan hapus sesi diperiksa. Mengganti model menghapus skor dan peta aktif tanpa menghilangkan empat pratinjau dan satu pesan berkas rusak.
- Tes Python mencakup format palsu, ukuran, berkas kosong, animasi, koreksi EXIF, izin, duplikat, isolasi sesi, hasil terlambat, bobot hilang, checksum salah, konfigurasi tidak cocok, jaringan gagal, peta konstan, rendering dan ekspor setelah penolakan. Uji artefak nyata dan pengujian kontrak dengan fixture dibedakan.
- Keputusan OOD CPU cocok dengan CUDA pada 80/80 pemeriksaan subset. [Laporan kalibrasi](OOD.md) menjabarkan hasil lengkap objek umum dan penolakan salah citra validasi. Hasil ini tidak membuktikan deteksi semua kondisi di luar domain.

Uji antarmuka opsional membutuhkan Node dan Playwright di lingkungan pengembangan. Setelah memasang Playwright dan Chromium, jalankan `node tests/browser.cjs` dengan server lokal di port 8501. Variabel `LAB_URL` mengganti alamat lokal. Pengujian ini tidak mengunggah foto. Pengujian kesetaraan XAI Standar di Cloud dan pengujian lintas perangkat fisik belum dilakukan.

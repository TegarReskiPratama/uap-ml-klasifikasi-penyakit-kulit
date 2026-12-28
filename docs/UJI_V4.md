# Hasil uji DermaLens Brick Lab 06 V4

Pengujian fungsi dengan Chromium melalui Playwright. [Demo](https://dermalens-bricklab06.streamlit.app/) · [Arsip uji sebelum V4](HASIL_UJI.md) · [Perubahan](../CHANGELOG.md)

## Windows lokal

| Pemeriksaan | Hasil |
|---|---|
| Python 3.12 dan dependensi | 34 tes pytest lulus, pip check bersih. Kedua bobot lokal lulus verifikasi. Arsip memuat 10 kelas, 8 konfigurasi, 3.961 citra uji dan 600 peta XAI |
| Pengendalian | WASD, sprint, lompatan, interaksi E, benturan tabung dan NPC, pintu, peta, pergantian kamera, jeda dan tur lulus. Versi sesi Streamlit tetap sama selama permainan |
| Navigasi | 22 tujuan terjangkau pada pemeriksaan rute. Terbaca 30 personel internal, 40 objek interaksi dan 136 penghalang interior. Empat penjaga perimeter menembak |
| Aksi | Tembak, isi ulang, pukul, joget, serangan balik zombi, pecahan balok, kemunculan ulang staf dan zombi, duduk, tidur, bangun, kopi dan kursi kafe lulus |
| Lingkungan | Gerbang menahan pemain, mobil dan tembakan. Leon berhasil keluar lalu masuk. Sensor air, lumpur, pohon dan batas luar zombi lulus |
| Patroli | Masuk, akselerasi, belok, tabrak zombi, rem, mundur, parkir, keluar, lampu, sirene dan klakson lulus |
| Audio | Delapan trek dapat diputar. Pemilihan trek, volume, sakelar, penyimpanan preferensi dan pemicu efek suara teruji |
| Tampilan | Layar penuh berhasil di Chromium lokal. Batas panel utama tidak berpotongan saat bermain di 1440×900, 1120×710, 1024×768, 900×750, 768×1024, 390×844, 360×650, 667×375 dan 845×390. Stasiun 04 diperiksa melalui [tangkapan layar](gambar/LaporanV4.png) |
| Riset | Mode 3D dan ringan, 33 halaman riset, rubrik, pencarian, grafik, laporan dan ekspor lulus. Dua masukan nonkulit dan satu kamera simulasi ditolak dengan pesan gambar tidak diketahui |
| XAI Standar | Pada satu citra anonim, dua model menghasilkan enam peta. Waktu pasangan model sekitar 1,0 detik untuk Grad-CAM++, 48,5 detik untuk SHAP dan 96,8 detik untuk LIME. Ekspor enam PNG, JSON, CSV dan PDF, pengaturan opasitas, pergantian arsitektur serta penghapusan sesi diuji |

### Kinerja lokal

Chromium, WebGL melalui ANGLE D3D11, RTX 4060 Laptop, 1920 × 1200, preset High. Jendela pengukuran lima detik per adegan setelah pemanasan. Peta, pemindai dan B-07 masing-masing rata-rata 60 FPS. Persentil ke-95 durasi frame sekitar 18 ms. Saat arsip terbuka, render 3D berhenti. Teramati 64 tekstur, 438–439 geometri dan 24 program shader pada sampel ini. Tidak ada galat WebGL pada sampel. Ini pengukuran singkat dan tidak membuktikan kestabilan memori untuk sesi berjam-jam.

## Batas pengujian

- Tes otomatis menempatkan objek pada posisi awal terkontrol per skenario sebelum mengirim input keyboard atau klik. Pemeriksaan rute memakai data navigasi. Belum setiap sudut bangunan dilewati secara manual.
- Sepuluh kelas dan angka pada arsip berasal dari run penelitian yang dikunci. Pengujian aplikasi memakai satu contoh berizin untuk memeriksa alur. Penolakan tiga masukan nonkulit tidak menjamin semua gambar asing akan tertolak.
- Kamera memakai perangkat virtual Chromium. Layar sentuh diuji dengan emulasi. Belum diuji pada kamera fisik, iOS atau Android asli, semua izin layar penuh, beban banyak pengguna atau semua kualitas jaringan.
- Efek rumput, jejak, pecahan dan suspensi adalah simulasi visual. Uji tidak mengukur akurasi fisika tiap partikel atau kualitas suara pada pengeras suara pengguna.
- Reproduksi memerlukan Streamlit lokal pada port 8590 serta Node.js dengan Playwright dan Chromium untuk tes browser. Jalankan `node tests/field.cjs`, `node tests/layout.cjs`, `node tests/interactive.cjs`, `node tests/browser.cjs`, `node tests/media.cjs` dan `node tests/archive.cjs`. Uji `tests/xai.cjs` memerlukan citra riset berizin yang disediakan terpisah. Jangan memasukkan foto privat ke Git.

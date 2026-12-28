# Hasil uji DermaLens Brick Lab 06 V4

Pengujian fungsi dengan Chromium melalui Playwright. [Demo](https://dermalens-bricklab06.streamlit.app/) · [Arsip uji sebelum V4](HASIL_UJI.md) · [Perubahan](../CHANGELOG.md)

## Streamlit Community Cloud

Rilis [6f68ab4](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/commit/6f68ab446b00ae015704ee9ba75eb6c49555ed39) diperiksa di URL publik dengan profil Chromium tanpa login. Komponen menampilkan 22 zona, modul audio v4.2 dan run `01_da4ec591c01c`. Satu potongan dermoskopi anonim berizin digunakan setelah metadata dibuang. Tidak ada citra pengguna dalam paket pengujian.

**Enam dari enam kombinasi Standar berhasil tanpa timeout dalam pengujian ini.** Kedua model menerima citra dan mengembalikan masing-masing sepuluh skor terhingga yang jumlahnya mendekati satu. Waktu prediksi bersama 2,1 detik setelah model siap. Waktu antarmuka dihitung sejak klik sampai hasil tersedia, termasuk transfer dan pemrosesan dua model.

| Metode | ConvNeXt-Tiny CN-O2 | ResNet50 RN-O2 | Waktu antarmuka |
|---|---|---|---|
| Grad-CAM++ | Lulus, 0,17 dtk | Lulus, 0,15 dtk | 1,6 dtk |
| SHAP | Lulus, 35,46 dtk | Lulus, 24,43 dtk | 60,9 dtk |
| LIME | Lulus, 65,15 dtk | Lulus, 43,10 dtk | 109,3 dtk |

- Berpindah dari kedua model ke CN lalu RN mempertahankan peta untuk foto, target dan anggaran yang sama. Enam unduhan PNG, pengaturan opasitas dan ekspor PDF, JSON dan CSV lulus. Pemeriksaan akhir memastikan daftar foto, riwayat dan tautan laporan kosong setelah sesi dihapus.
- Dua gambar antarmuka dari dokumentasi dikirim sekaligus dan satu masukan berasal dari kamera virtual. Ketiganya ditolak dengan pesan “Maaf, gambar tidak diketahui.” Sesi masing-masing dikosongkan.
- Uji `field.cjs`, `layout.cjs`, `interactive.cjs`, `browser.cjs` dan `archive.cjs` lulus di Cloud. Cakupan meliputi delapan trek, pemicu efek, Leon, staf, zombi, sedan, gerbang, kafe, kamar, sembilan viewport, layar penuh, peta, stasiun, mode ringan, arsip, presentasi dan ekspor grafik.
- Halaman pembungkus tamu Streamlit mencatat HTTP 403 pada `/api/v1/app/event/open` dan HTTP 404 pada `/api/v2/user/details` serta `/js/heap-.js`. Pengujian navigasi pertama menandai perubahan alamat Heap sebagai galat. Setelah memeriksa pengalihan HTTP 301 dari `cdn.heapanalytics.com` ke `sdk.us.heap-api.com`, tes mencatat pengalihan yang spesifik tersebut secara terpisah di halaman induk. Tes ulang lulus. Permintaan dari komponen lab tetap diperiksa dan tidak ada kegagalan aplikasi yang terdeteksi dalam rangkaian ini.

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

### Uji berulang dan paket Windows

Pada uji lokal terpisah, 24 putaran menembak, memilih trek dan beralih kamera menghasilkan 139 tembakan. Sampel setelah pengumpulan sampah JavaScript berada di 38,1–38,5 MiB. Di akhir pengukuran tetap ada satu kanvas utama, 31 tekstur, 216 geometri, 24 program shader dan tidak ada galat WebGL. Versi sesi tidak berubah. Pengambilan sampel ini memakai kamera dan resolusi berbeda dari profil kinerja di atas.

ZIP uji memuat kode, aset, konfigurasi dan dua bobot lokal. Integritas ZIP serta kesamaan isi tiap berkas dengan sumber diperiksa. Setelah ekstraksi, verifikasi kedua bobot dan arsip berhasil. `run_local.bat` dijalankan menggunakan environment Python yang sudah terpasang dan port uji 8598. Endpoint kesehatan menjawab `ok`. Browser membuka mode karakter dengan 22 zona dan delapan trek. Saat tab uji ditutup, Windows mencatat pemutusan soket 10054 pada server lokal. Port uji sudah ditutup. Instalasi dari Windows kosong belum diuji.

## Batas pengujian

- Tes otomatis menempatkan objek pada posisi awal terkontrol per skenario sebelum mengirim input keyboard atau klik. Pemeriksaan rute memakai data navigasi. Belum setiap sudut bangunan dilewati secara manual.
- Sepuluh kelas dan angka pada arsip berasal dari run penelitian yang dikunci. Pengujian aplikasi memakai satu contoh berizin untuk memeriksa alur. Penolakan tiga masukan nonkulit tidak menjamin semua gambar asing akan tertolak.
- Kamera memakai perangkat virtual Chromium. Layar sentuh diuji dengan emulasi. Belum diuji pada kamera fisik, iOS atau Android asli, semua izin layar penuh, beban banyak pengguna atau semua kualitas jaringan.
- Efek rumput, jejak, pecahan dan suspensi adalah simulasi visual. Uji tidak mengukur akurasi fisika tiap partikel atau kualitas suara pada pengeras suara pengguna.
- Reproduksi memerlukan Streamlit lokal pada port 8590 serta Node.js dengan Playwright dan Chromium untuk tes browser. Jalankan `node tests/field.cjs`, `node tests/layout.cjs`, `node tests/interactive.cjs`, `node tests/browser.cjs`, `node tests/media.cjs` dan `node tests/archive.cjs`. Uji berulang lokal memakai `node tests/soak.cjs`. Uji `tests/xai.cjs` memerlukan satu JPEG anonim berizin dengan variabel lokal `BRICKLAB_TEST_JPEG`. Jangan memasukkan foto privat ke Git.

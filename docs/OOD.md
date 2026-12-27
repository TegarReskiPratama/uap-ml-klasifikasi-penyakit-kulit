# Pemeriksaan foto di luar cakupan

Demonstrasi akademik. Hasil model tidak menggantikan diagnosis dokter.

Fitur ini menahan hasil saat foto tampak berbeda dari data kalibrasi atau skor model kurang meyakinkan. Foto baru dapat diterima meski belum pernah ada dalam dataset. Penolakan **tidak** berarti kulit sehat. Foto asing masih bisa lolos. Tidak ada kelas sehat atau detektor kulit terpisah. Pengujian ini terbatas pada empat kelompok objek umum. Belum ada pengujian khusus kulit sehat, kelainan kulit di luar label, dokumen, tangkapan layar atau perangkat klinis lain.

## Ruang lingkup bukti

Analisis tambahan ini dibuat khusus untuk aplikasi dengan bobot ekspor UAP yang dibekukan. Notebook menilai klasifikasi tertutup. Angka di sini tidak mengubah hasil penelitian pada 3.961 citra test.

| Sumber | Kalibrasi | Pengukuran sesudah pembekuan aturan |
|---|---:|---:|
| Validation run 01_da4ec591c01c | 1.998 citra, 1.923 grup | 1.964 citra, 1.920 grup |
| Bangunan Open Images | 50 | 100 |
| Fauna Open Images | 50 | 100 |
| Transportasi Open Images | 50 | 100 |
| Vegetasi Open Images | 50 | 100 |

Grup dalam domain (ID) mengikuti kolom `group_id` pada manifest sumber. Pembagian mengikuti catatan yang sudah tersedia sebelum penghitungan ulang. Semua 3.962 citra berada di split validation asli. Split ini pernah digunakan untuk pemilihan checkpoint. Bagian laporan ID terpisah dari penyetelan aturan penolakan, tetapi tetap merupakan evaluasi internal dari sumber yang sama. ID grup tidak menjamin identitas pasien berbeda.

Untuk citra luar domain (OOD), bagian kalibrasi berasal dari validation Open Images dan bagian laporan dari test Open Images. Nama kelompok ditentukan dari anotasi kotak objek. Satu foto boleh berisi jenis objek lain. Sumber metadata diperiksa per ID terhadap profil pengunggah, URL asli, label kotak, MD5 asal dan keterangan lisensi CC BY 2.0. Arsip lokal menggunakan SHA-256 berkas yang diproses. Salinan foto dapat berbeda ukuran dari berkas asli di Flickr. Kredit lengkap disimpan di luar aplikasi bersama materi riset. Tinjau kembali izin per gambar sebelum penggunaan atau redistribusi. [Sumber resmi Open Images V5](https://storage.googleapis.com/openimages/web/download_v5.html).

Skrip memeriksa irisan ID, SHA-256 dan grup pada manifest asli serta sumber berulang antarbagiannya. Tidak ada benturan SHA-256 atau grup antarbagian. Jarak Hamming pHash 64 bit terkecil adalah 6 antara kedua bagian ID, 12 antara kedua bagian OOD, dan 6 antara seluruh manifest kulit dan sampel OOD. Nilai 4 atau kurang menghentikan proses untuk pemeriksaan. Pemeriksaan ini membantu menemukan kemiripan, namun tidak menjamin seluruh variasi dari sumber sama akan terdeteksi. Hash dipakai untuk audit data, bukan penilaian foto unggahan.

## Keputusan sebelum menampilkan hasil

Semua komponen berorientasi sama. Nilai besar menunjukkan bukti untuk menolak. Nilai tepat pada ambang masih diterima. Ambang diambil dari kuantil skor pada 1.998 foto ID kalibrasi. Aturan berikut dibekukan sebelum menghitung ukuran pada bagian laporan.

1. Untuk kedua arsitektur, hitung selisih absolut luminans piksel bersebelahan secara horizontal dan vertikal setelah praproses RGB bilinear 224 × 224. Gunakan rata-rata selisih (kuantil 99%) dan proporsi selisih nol (99,5%). Pola ekstrem dapat terjadi pada derau atau latar datar. Jika salah satu melampaui ambang, tahan semua hasil. Ini heuristik tekstur tanpa batas warna kulit dan terpisah dari panduan mutu seperti fokus dan pencahayaan.
2. Untuk setiap arsitektur, ambil vektor masukan lapisan linear terakhir, 768 unsur di CN dan 2.048 di RN. Normalisasi panjang menjadi satu. Pada data kalibrasi, hitung rerata terpisah untuk ID dan OOD, kemudian normalisasi lagi masing-masing rerata. Skor proyeksi adalah hasil kali titik vektor foto dengan selisih rerata OOD dikurangi ID. Ambangnya kuantil 95%. Hanya selisih agregat disimpan. Tidak ada pelatihan ulang atau perubahan bobot.
3. Skor ketidakpastian adalah satu dikurangi probabilitas softmax maksimum (MSP). Ambangnya kuantil 95%. Softmax dapat tinggi pada gambar asing. [Hendrycks dan Gimpel](https://arxiv.org/abs/1610.02136).
4. Skor energi dihitung langsung dari logit sebelum softmax, E = −T log Σ exp(zᵢ/T), dengan T = 1. Ambangnya kuantil 99%. [Liu dkk.](https://arxiv.org/abs/2010.03759).

Proyeksi dan MSP masing-masing diberi toleransi penolakan ID sekitar 5% pada kalibrasi agar arah fitur asing dan prediksi yang meragukan sama-sama diperiksa. Energi serta kedua heuristik tekstur memakai batas lebih longgar agar tidak terlalu banyak menahan citra ID tambahan. Gabungan beberapa syarat dapat menolak lebih banyak dari 5%. Tidak ada jaminan tingkat kesalahan tertentu untuk populasi lain.

Skor gabungan untuk AUROC adalah nilai terbesar dari (skor − ambang) dibagi rentang antarkuartil ID kalibrasi masing-masing komponen. Hasil positif menahan prediksi model tersebut. Jika hanya satu model menolak, perbandingan tidak lengkap. Prediksi dari model yang menolak, Top-3, peta dan skor tidak dikirim ke antarmuka. Pesan penolakan persis “Maaf, gambar tidak diketahui.”

## Pengukuran pada bagian laporan

Kelas positif AUROC adalah OOD. Penerimaan salah memakai penyebut 400 OOD. Penolakan salah dan cakupan memakai penyebut 1.964 ID. Cakupan berarti fraksi ID yang diterima. Akurasi bersyarat dihitung hanya pada ID yang diterima. Setiap baris selain gabungan menguji satu kriteria secara terpisah, sehingga ambang dan cakupannya berbeda.

| Skor | AUROC OOD | OOD lolos | ID tertolak | Cakupan ID | Akurasi ID diterima |
|---|---:|---:|---:|---:|---:|
| Tekstur bersama | 0,89501 | 345 (86,25%) | 27 (1,37%) | 98,63% | — |
| CN-O2 · 1 − MSP | 0,88162 | 226 (56,50%) | 91 (4,63%) | 95,37% | 86,12% |
| CN-O2 · energi | 0,96797 | 207 (51,75%) | 23 (1,17%) | 98,83% | 84,29% |
| CN-O2 · proyeksi | 0,99991 | 0 | 89 (4,53%) | 95,47% | 84,59% |
| **CN-O2 · gabungan aplikasi** | **0,99504** | **0** | **202 (10,29%)** | **89,71%** | **1.525/1.762 (86,55%)** |
| RN-O2 · 1 − MSP | 0,78402 | 311 (77,75%) | 100 (5,09%) | 94,91% | 84,39% |
| RN-O2 · energi | 0,84626 | 361 (90,25%) | 13 (0,66%) | 99,34% | 82,11% |
| RN-O2 · proyeksi | 0,99995 | 0 | 96 (4,89%) | 95,11% | 82,87% |
| **RN-O2 · gabungan aplikasi** | **0,99844** | **0** | **209 (10,64%)** | **89,36%** | **1.505/1.755 (85,75%)** |

Di bagian laporan, proyeksi saja mencapai AUROC lebih tinggi dan menolak lebih sedikit ID daripada aturan gabungan. Gabungan juga menahan ID dengan bukti klasifikasi lemah. Akurasi ID yang tersisa lebih tinggi, dengan konsekuensi sekitar satu dari sepuluh ID tertolak. Tidak ada foto asing yang lolos dari 400 objek yang diuji oleh aturan gabungan pada masing-masing model. Hasil ini terbatas pada sampel tersebut. Foto yang lebih mirip kulit dapat menghasilkan perilaku berbeda.

Hasil berasal dari penghitungan ulang FP32 lokal pada CUDA dengan 16 citra per batch kecuali batch terakhir. `data/ood/ood_metrics.json` menyimpan angka presisi penuh dan rincian per kelompok. `data/ood/ood_config.json` menyimpan waktu UTC, ukuran kelompok, SHA-256, arah, aturan, ambang, praproses dan koefisien agregat. Tidak ada foto atau prediksi per orang dalam kedua berkas.

## Menjalankan ulang secara lokal

Menjalankan aplikasi tidak memerlukan bahan mentah berikut. Untuk replikasi, siapkan secara privat dan berizin di luar proyek.

- Gunakan kedua ekspor asli di `models/CN` dan `models/RN`, manifest asli `splits/manifest.csv` tanpa mengubah susunan atau byte, serta direktori cache `images` yang memuat folder `IMG_CLASSES`.
- Direktori Open Images berisi `classes.csv` (class-descriptions-boxable), `val_bbox.csv`, `bbox.csv` (anotasi V5 validation dan test), `val.csv`, `test.csv` (metadata image-with-rotation edisi 2018-04), `openimages/<ImageID>.jpg` dan `kredit-lokal.json`. Setiap elemen daftar kredit memuat `kode` (ImageID), `subset` (validation/test), `kategori` (oi_bangunan, oi_fauna, oi_transport, oi_vegetasi), `author` (AuthorProfileURL), `url` (OriginalLandingURL), `license`, `md5` (OriginalMD5) dan `sha256` (berkas lokal). Periksa hak penggunaan dan kelompok objek sebelum menjalankan skrip. Jangan unggah daftar kredit, data per foto atau folder ini ke repositori aplikasi.
- Untuk pembagian yang sama, gunakan catatan lama `id_logit.json` sebagai `--assignment`. Skrip membaca kolom pembagian dan memeriksa urutan kelas dari daftar `rows` sesuai urutan validation. Setiap elemen memuat `kelas` (bilangan bulat 0–9), `peran` (in), `sumber` (validasi), serta `bagian` (kalibrasi/laporan). Logit terdahulu diabaikan. Semua nilai model dihitung ulang. Tanpa opsi ini, pembagian mandiri memakai paritas byte pertama SHA-256 atas `bricklab-1/` diikuti ID grup. Itu membentuk eksperimen berbeda. Jangan menggabungkan pengukuran dari dua pembagian.

Di root proyek, gunakan folder keluaran kosong dan ganti jalur relatif sesuai penempatan data.

```text
python tools/calibrate_ood.py --manifest ../run/splits/manifest.csv --images ../cache/images --ood ../openimages-data --assignment ../openimages-data/id_logit.json --out ../kalibrasi-baru --device cpu
python -m pytest -q tests/test_domain.py
```

Pada perangkat riset dengan PyTorch CUDA yang sesuai, `--device cuda` dapat digunakan untuk mengulang kondisi penghitungan rilis. Hasil numerik dapat bergeser sedikit lintas perangkat. Simpan pembagian dan hipotesis sebelum analisis. Perubahan aturan sesudah meninjau bagian laporan memerlukan pengukuran baru pada sampel terpisah.

## Mengaktifkan pemeriksaan

1. Gunakan konfigurasi rilis bersama checkpoint yang cocok. Aplikasi memeriksa SHA-256 bobot, konfigurasi lengkap dan pin kanonis dokumen kalibrasi. Versi yang cocok mengaktifkan pemeriksaan secara otomatis.
2. Bila membuat kalibrasi baru, operator perlu meninjau asal dan izin data, cakupan, irisan, hasil per kelompok, dampak penolakan salah serta risiko gambar asing. Simpan hasil lama. Setelah menerima hasil, pasang kedua JSON hasil baru di `data/ood/` dan perbarui `CONFIG_DIGEST` di `core/domain_check.py` dengan nilai yang dicetak skrip. Ini adalah SHA-256 serialisasi JSON kanonis. Mulai ulang, jalankan tes dan perbarui dokumentasi bukti pengukuran. Jangan menyesuaikan pin untuk meloloskan data yang belum diaudit.
3. Bila kalibrasi hilang atau tidak cocok, mode foto bebas ditahan dengan pesan “Pemeriksaan gambar di luar cakupan belum tervalidasi.” Kesalahan teknis dan kerusakan berkas ditangani secara terpisah.
4. Hanya untuk demonstrasi lokal berizin, pengelola dapat mengatur variabel lingkungan `BRICKLAB_DEMO_MANIFEST` ke berkas JSON privat berisi objek dengan kunci SHA-256 byte foto dan nilai ID label acuan 0–9. Aktifkan hanya untuk contoh riset berlabel yang telah diperiksa. Foto yang cocok melewati pemeriksaan domain dan hasilnya ditandai sebagai contoh. Hapus variabel saat selesai. Foto bebas tetap memerlukan kalibrasi. Jangan gunakan daftar tersebut di layanan publik.

# Menjalankan analisis

**Demonstrasi akademik. Hasil model tidak menggantikan diagnosis dokter.**

1. Pilih **01 Unggah citra**. Jika server baru menyala, tekan **Siapkan kedua model** atau unduh satu bobot. Konfigurasi lokal dan versi OOD diperiksa lebih dulu. Sesudah siap, pilih CN-O2, RN-O2 atau keduanya.
2. Pilih satu foto, 2–10 foto atau kamera. Gunakan gambar berizin, tanpa nama, wajah atau penanda identitas. Beri persetujuan sebelum mengirim. Sesudah memotret atau memilih berkas, tekan **Tinjau di lab**. Jika kamera tidak diizinkan, tutup dialog dan pilih unggahan. Kamera 3D mengikuti karakter. Kamera perangkat hanya mengambil satu foto.
3. Periksa pratinjau, masukan sebenarnya 224 × 224 dan peringatan mutu. Tekan **Analisis foto**. Status tiap berkas terpisah. Mengganti model di 01 akan mengosongkan hasil dan peta XAI pada batch aktif. Pratinjau dan catatan berkas rusak tetap tersedia. Tekan **Analisis foto** untuk menghitung ulang.
4. **02 Hasil model** menampilkan tiga skor teratas dan seluruh kelas bila diterima. Softmax mengurutkan sepuluh kelas dalam satu model. Jangan merata-ratakan keluaran atau menafsirkan skor sebagai kepastian klinis. Jika salah satu model menahan skor, perbandingan tidak lengkap. Bila cakupan umum gagal, semua model menahan skor. “Maaf, gambar tidak diketahui.” tidak berarti sehat.
5. **03 Analisis XAI** memakai ID kelas 0–9, termasuk target alternatif. Pilih satu atau dua model dan metode yang ingin dihitung. Tekan **Hitung**. Input model dan overlay sejajar. Geser opasitas untuk mengamati citra dasar. PNG transparan dapat diunduh. Ubah target atau anggaran untuk memulai perbandingan baru.
6. **04 Laporan** mengekspor PDF atau JSON untuk foto terpilih serta CSV seluruh batch. Gambar dan peta hanya dimasukkan bila diminta. Simpan berkas unduhan secara pribadi. Hapus hasil tertentu atau tekan **Hapus semua** sebelum berganti pengguna. Penghapusan sesi tidak menghapus salinan yang sudah diunduh.

## Validasi masukan dan komputasi

JPG, JPEG, PNG dan WebP statis diperiksa dengan Pillow melalui format nyata, ekstensi, jumlah frame, dimensi, batas byte dan verifikasi dekoder. Jumlah maksimum 12 MiB per berkas, 40 MiB per batch dan 45 megapiksel per gambar. Koreksi EXIF dilakukan sebelum RGB. Pratinjau dibatasi 448 piksel per sisi. Resize model bilinear langsung ke 224 × 224. Urutan CHW, float32 dibagi 255, mean ImageNet 0,485 / 0,456 / 0,406 dan simpangan 0,229 / 0,224 / 0,225.

Heuristik mutu memakai ukuran, rata-rata intensitas dan variansi Laplacian pada versi skala abu-abu. Nilai kecil, gelap, terlalu terang atau detail lemah memicu peringatan yang bisa keliru. Tidak ada ambang warna kulit. Pemeriksaan domain dijelaskan di [OOD.md](OOD.md). Hasil dihitung berurutan di CPU. Pemrosesan bersamaan dilindungi kunci agar hook dan RNG tidak saling memengaruhi. Bobot sumber dan konfigurasi dipastikan sesuai versi sebelum memuat state_dict ketat lewat weights_only.

| Metode | Cepat, pratinjau | Standar | Interpretasi |
|---|---|---|---|
| Grad-CAM++ | Satu target | Satu target | Dukungan positif kuning di features[-1] atau layer4[-1] |
| LIME | 48 perturbasi, 25 segmen | 1.000 perturbasi, 100 segmen | SLIC dan rerata warna. Koefisien lokal bertanda, R² mengukur kecocokan lokal |
| SHAP Partition | 32 evaluasi | 500 evaluasi | Blur 31 × 31, kontribusi kanal dijumlahkan. Nilai dasar dan residu menunjukkan rekonstruksi skor |

Seed 42, batch Cepat 8 dan Standar 16. Gunakan Cepat untuk Cloud. Peta harus finite, berbentuk 224 × 224 dan sesuai target dengan selisih skor maksimal 0,0001. Peta konstan ditahan. Merah mendukung dan biru menurunkan skor untuk LIME dan SHAP. Skala visual antar-metode tidak sama. Peta tidak menunjukkan batas medis atau penyebab penyakit.

## Privasi

Foto dan hasil berada di memori sesi. Foto tidak dikirim ke layanan AI eksternal atau ditulis aplikasi ke penyimpanan permanen. Penerimaan berkas menggunakan widget Streamlit. Aplikasi hanya mengirim perintah navigasi dan ID acak lewat jembatan kontrol. Pratinjau, peta dan berkas hasil dikirim kembali untuk sesi yang meminta. Riwayat terbatas pada sepuluh ringkasan lama di luar batch aktif, tanpa foto lama. Hash berkas dipakai untuk mendeteksi duplikat di sesi. Pengelola tidak dapat menjamin penghapusan di luar kendali aplikasi, termasuk pada peramban, unduhan dan infrastruktur penyedia. Untuk data sensitif gunakan lingkungan lokal yang sesuai izin.

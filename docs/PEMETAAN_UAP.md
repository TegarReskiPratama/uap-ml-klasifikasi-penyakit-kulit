# Pemetaan UAP Machine Learning v2.2

Dasar penilaian di halaman 7. Kolom status menjelaskan bukti, tanpa menyatakan nilai dari asisten.

| Ketentuan | Halaman PDF | Bukti | Menu atau berkas | Cara demonstrasi | Status dan batas |
|---|---|---|---|---|---|
| Dataset dan masalah · 10 | 4, 7 | Kaggle, Image Data, 27.153 arsip, 26.412 lolos, 10 label | Ikhtisar riset → Eksplorasi dataset | Perlihatkan distribusi train, validasi, test dan ketimpangan kelas | Jumlah dan kelas memenuhi minimum. Tanpa kelas sehat |
| Kriteria proyek · 10 | 4, 7 | Maksimal empat variasi per asli, hanya train. Irisan grup, ID dan hash yang diperiksa nol | Kualitas dan pembagian data, Konfigurasi | Buka prosedur pHash dan augmentasi | Keunikan di spreadsheet perlu konfirmasi terpisah |
| Program berjalan · 10 | 5, 7 | Pengujian Python, browser dan mode ringan | [Hasil uji](HASIL_UJI.md) | Uji gambar di luar cakupan di batch dan kembali ke peta | Lulus sesuai ruang lingkup uji. Kamera fisik belum diuji |
| Implementasi dan analisis · 10 | 5, 7 | Dua backbone, delapan konfigurasi, empat garis pelatihan, transfer ImageNet dan partial fine-tuning | Arsitektur, Konfigurasi, Riwayat pelatihan, Perbandingan | Bandingkan O1, O2, G1 dan G2 pada test yang sama | Satu seed pelatihan |
| Penjelasan hasil · 20 | 5, 7 | Macro-F1, interval bootstrap, recall, matriks, ROC, XAI | Perbandingan, Kinerja per kelas, Matriks konfusi, Evaluasi XAI | Tunjukkan Tinea dan kebingungan BCC dengan BKL | Hasil internal. Belum ada validasi eksternal berlabel |
| Deployment, fungsi, kreativitas · 10 | 5, 7 | Stasiun 3D, B-07, mode ringan, batch, kamera, tiga XAI dan ekspor | [Demo](https://dermalens-bricklab06.streamlit.app/) | Tampilkan beranda, tur, stasiun, Validasi aplikasi dan hapus sesi | V1 terbit. Branch baru berjalan lokal. Sumber daya Cloud dapat membatasi metode Standar |
| Dokumentasi dan GitHub · 10 | 5–7 | Kode, hasil, gambar dan panduan | [Repo](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit) dan [README](../README.md) | Buka dua tautan di sesi baru | Tautan tersedia. Pengumpulan spreadsheet belum dikonfirmasi |
| Penguasaan materi · 20 | 7 | Demonstrasi langsung kepada asisten | Presentasi UAP, Temuan, Keterbatasan | Jelaskan alasan pemilihan model, bukti dan batas penelitian | Dinilai oleh asisten |

## Demo tiga menit

- **0:00–0:25** Buka peta dan Arsip riset. Jelaskan masalah klasifikasi citra dan sepuluh kelas.
- **0:25–0:50** Tunjukkan audit, split grup, ketimpangan dan peran validasi. Jelaskan alasan pemilihan macro-F1.
- **0:50–1:20** Bandingkan dua arsitektur, tahap pembukaan lapisan, dan Watermark Guard. Tunjukkan akurasi 82,68% dan 80,33% beserta interval selisihnya.
- **1:20–1:45** Pilih Tinea. CN unggul pada F1, RN pada recall. Baca matriks dari baris aktual menuju kolom prediksi.
- **1:45–2:25** Pada stasiun 01 gunakan satu citra berizin tanpa identitas. Jika belum tersedia, tunjukkan perangkat masukan tanpa mengunggah. Buka 02, lalu 03 untuk Grad-CAM++ jika prediksi diterima. Jika ditolak, jelaskan pembatasan tanpa mencoba menebak kelas.
- **2:25–3:00** Buka perbandingan XAI. LIME unggul pada gain, Grad-CAM++ unggul pada waktu, SHAP memberi kontribusi bertanda. Di 04 hapus hasil sesi. Tekankan batas subset 20 citra dan validasi klinis yang belum tersedia.


## Pengumpulan

- [Source versi satu lantai](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/tree/local/bricklab-original)
- [Demo Streamlit V1](https://dermalens-bricklab06.streamlit.app/)

Sebelum menyerahkan tautan, cocokkan topik dan versi demo. Isian spreadsheet dan penilaian demonstrasi belum diverifikasi. Halaman 7 juga mensyaratkan orisinalitas kode. Lihat [riwayat adaptasi](ADAPTASI_BRICK_LAB.md).

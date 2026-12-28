# Menjalankan di Streamlit Community Cloud

Aplikasi publik memakai branch `main` dan titik masuk `app.py`. Versi sebelum perluasan tersimpan di `backup/bricklab-v1-af093de`.

[Demo](https://dermalens-bricklab06.streamlit.app/) · [Sumber](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit) · [Rilis](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/releases/tag/bobot-v1)

1. Jalankan pemeriksaan di [README](../README.md) dari root proyek. Periksa perubahan Git dan pastikan tidak ada foto, file .env, secrets, bobot, notebook privat atau dataset mentah. Gunakan [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) untuk dua checkpoint yang memang diizinkan pemilik. File CN lebih besar daripada [batas 100 MiB untuk Git biasa](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github).
2. Buka [Community Cloud](https://share.streamlit.io/) dalam akun yang memiliki akses. Untuk penerbitan awal pilih **Create app → Deploy from repo**. Pilih `TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit`, `main`, `app.py`. Untuk aplikasi yang sudah terhubung ke branch itu, gunakan aplikasi yang ada.
3. Atur Python 3.12 di **Advanced settings** setelah mengisi repo. Simpan. Kolom Secrets kosong untuk rilis publik. Contoh konfigurasi terdapat di `.streamlit/secrets.toml.example`. Jangan mengisi token GitHub atau URL dari pengunjung. Gunakan [panduan deploy](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy) dan [dependensi](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/app-dependencies).
4. Klik **Deploy**. Perhatikan status instalasi di Manage app. Cari wheel cp312 dan CPU. Sesudah siap, buka URL publik di profil peramban bersih. Buka Arsip riset → Perbandingan. Uji tombol 1–4, Esc dan mode ringan. Aktifkan unduhan melalui stasiun 01.
5. Perubahan berkas publik dikirim melalui Git. Gunakan perintah `python tools/verify_project.py` setelah setiap perubahan aset. Periksa halaman dan log sesudah pembaruan. Jika mengganti model, verifikasi ulang keseluruhan paket, checksum konfigurasi, praproses, paritas dan kalibrasi sebelum mengizinkan foto bebas.

## Pilihan teknis

Python 3.12, Streamlit 1.69.0 dan PyTorch 2.8.0 CPU serta TorchVision 0.23.0 CPU. Lihat [pasangan PyTorch](https://pytorch.org/get-started/previous-versions/). NumPy, SciPy, scikit-image, scikit-learn, LIME, SHAP, Pillow dan ReportLab mengikuti berkas requirements. Halaman grafik memakai SVG dan PNG lokal. OpenCV headless mendukung pemrosesan citra. Pengujian pytest dan pypdf terpisah di requirements-dev. Dependensi CUDA dari pelatihan tidak dipasang di Cloud.

Kunci resource menggunakan versi terverifikasi dengan [cache_resource](https://docs.streamlit.io/develop/api-reference/caching-and-state/st.cache_resource). Simpan hanya model dalam cache resource. Agregat publik di-cache terpisah. Widget [file_uploader](https://docs.streamlit.io/develop/api-reference/widgets/st.file_uploader) dan [camera_input](https://docs.streamlit.io/develop/api-reference/widgets/st.camera_input) berjalan dalam dialog. Kamera memerlukan izin perangkat. Tidak ada pelatihan atau penyimpanan foto ke disk di aplikasi.

## Pemulihan

- **Cold start**. Instalasi dependensi, pemuatan CPU dan kompilasi awal SHAP dapat memerlukan waktu. Jalankan satu model terlebih dahulu. Setelah restart penyimpanan sementara dapat hilang. Buka 01 dan unduh ulang bila diminta.
- **Versi Python atau impor salah**. Periksa log, versi Python dan [pasangan wheel CPU](https://pytorch.org/get-started/previous-versions/). Di lokal buat venv baru tanpa mencampur CUDA. Gunakan `python -m pip check`.
- **Ukuran**. Bobot CN 111.432.335 byte dan RN 94.498.105 byte. Proses unduh memakai batas waktu, pemeriksaan ukuran dan SHA-256 lalu pemindahan atomik. Jika rusak, karantina file di luar repo sebelum mengunduh ulang. Jangan melewati verifikasi.
- **RAM**. Untuk Cloud pilih Cepat, satu foto dan satu arsitektur. Standar memiliki biaya tinggi. Gunakan komputer lokal untuk penghitungan panjang. Bila perlu turunkan `BRICKLAB_MEGAPIXELS`, `BRICKLAB_FILE_MB` dan `BRICKLAB_TOTAL_MB` sebagai variabel lingkungan saat mulai. Sesuaikan pula `server.maxUploadSize` dalam config bila mengubah batas per file.
- **Kamera dan berkas**. Gunakan HTTPS atau localhost. Setelah memberi izin, ambil ulang bila perlu. Kamera yang tidak tersedia tidak menghalangi unggahan. Ekspor berkas statis sesuai format aslinya bila dekoder menolak.
- **Peta tidak valid**. Pastikan target diterima dan paket XAI terpasang. Peta nol, konstan, skor menyimpang atau nilai tak hingga ditahan. Jangan mengisi keluaran dari ilustrasi. Coba target yang sesuai di lokal.

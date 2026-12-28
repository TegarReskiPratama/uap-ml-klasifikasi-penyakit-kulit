# DermaLens Brick Lab 06 · panduan demo V5

[Demo publik](https://dermalens-bricklab06.streamlit.app/) · [Instalasi](../README.md#instalasi) · [Hasil uji](UJI_V5.md) · [Pemetaan UAP](PEMETAAN_UAP.md)

## Siapkan sebelum presentasi

Jalankan `run_local.bat` dari folder proyek hasil ekstraksi di Windows. Buka [localhost 8590](http://127.0.0.1:8590/) atau aplikasi publik. Periksa status dua model pada stasiun 01. Biarkan **Grafis → Auto** dan **Dunia → Dunia → Adaptif** aktif. Musik dimulai setelah menekan **V**. Untuk memakai keyboard, klik area permainan.

Satu tab lokal dapat digunakan sebagai cadangan bila koneksi atau server publik sedang lambat. GPU dipakai untuk WebGL jika diaktifkan peramban. Instalasi standar memakai PyTorch CPU untuk prediksi dan XAI. Waktu menghitung XAI terpisah dari kelancaran animasi.

## Urutan demo singkat

1. **Riset** — buka **Arsip Riset → Perbandingan**. Tunjukkan hasil uji kedua arsitektur pada 3.961 gambar. Gunakan matriks konfusi dan data per kelas untuk menerangkan perbedaan kesalahan. Baca [pembahasan](../README.md#hasil-pengujian).
2. **Klasifikasi** — buka stasiun 01, gunakan satu citra tanpa identitas dan berizin. Pilih dua model, tekan **Analisis foto**, bandingkan distribusi kelas. Untuk demonstrasi singkat, coba Grad-CAM++ Standar dahulu. SHAP dan LIME membutuhkan banyak inferensi. Periksa waktu di laporan uji sebelum menjadwalkan keduanya.
3. **Laporan** — geser opasitas peta, simpan PNG, lalu buka 04 untuk PDF, JSON atau CSV. Hapus sesi sesudah selesai. Jangan masukkan gambar pengguna ke repositori. Hasil eksperimen di arsip tetap tersedia tanpa mengunggah foto.
4. **Patroli** — pilih **Dunia → Peta → Motor polisi → Kunjungi**. Tekan **F**, tahan **W** untuk maju, belok dengan A/D, nyalakan lampu dengan L atau sirene dengan B. Rem dengan **Spasi** hingga kecepatan nol. Tekan **F** untuk turun. Tombol **T** mengontrol gerbang dari dekat.
5. **Menara** — pilih salah satu menara. Tekan **E** di tangga. Arahkan kursor ke tanah pada posisi target dan tekan **Q**. Tekan **E** untuk turun. Tab **Pos jaga** menampilkan petugas aktif, lokasi zombi dan aktivitas pertahanan.
6. **Aktivitas** — kunjungi **Ring tinju**. Berjalan melalui pintu ke tangga. Tekan **B** lalu **Q/F** dan **Spasi**. **E** mengakhiri sparring. Coba satu alat di gym sampai penghitung repetisi bergerak. Gunakan G di studio DJ atau N di kafe.
7. **Kembali** — tekan E untuk mengakhiri aktivitas, buka peta lalu pilih **Lab utama → Kunjungi**. Pintasan **1–4** selalu tersedia di luar dialog untuk kembali ke riset.

## Cara membaca peta

| Area | Isi |
|---|---|
| Hijau | Lab, kafe, kamar, kompleks olahraga dan studio |
| Kuning | Permukiman, minimarket dan bengkel. Hanya rumah tertentu yang memiliki interior |
| Merah | Jalan, barikade, kendaraan dan patroli bersenjata |
| Hitam | Gudang, misi suplai, penyelamatan teknisi dan zombi raksasa |

Segitiga hijau muda menandai Leon. Titik merah menunjukkan zombi. Titik biru menunjukkan penjaga dan kendaraan. **Tandai** menggambar garis lurus ke tujuan, jadi ikuti pintu dan jalan untuk menghindari penghalang. **Kunjungi** memindahkan Leon ke titik bebas di dekat penanda. Turun dari kendaraan, akhiri latihan atau bangun dari tempat tidur dahulu.

## Ketika demo terhambat

- **Gambar tersendat** — pilih Grafis Low, populasi Rendah, matikan hujan dan asap. Untuk menampilkan riset tanpa WebGL pilih Mode ringan.
- **Leon tidak bergerak** — tutup dialog dengan Esc. Periksa Jeda. Saat duduk, berlatih atau beristirahat, tekan E. Setelah mengubah tombol, buka Dunia → Kontrol untuk memulihkan pengaturan.
- **Gerbang tidak menutup** — pindahkan seluruh kendaraan dan Leon dari ambang pintu. Gerbang yang tertutup menahan kendaraan.
- **Musik belum terdengar** — klik Audio, aktifkan musik dan periksa volume. Pastikan tab aktif dan peramban mengizinkan audio.
- **Status tidak tersimpan** — periksa izin penyimpanan peramban. Progres permainan lokal tidak berpindah otomatis ke situs publik.
- **“Maaf, gambar tidak diketahui.”** — aplikasi menolak gambar yang gagal melewati pemeriksaan. Penyaring bisa salah menerima atau salah menolak. Jangan mengandalkannya untuk keputusan klinis.

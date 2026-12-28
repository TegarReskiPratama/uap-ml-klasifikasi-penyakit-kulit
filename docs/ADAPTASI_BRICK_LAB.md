# Dari BrickLab-Guard ke DermaLens

Sumber visual merupakan ZIP BrickLab-Guard yang diberikan pemilik proyek. Nama, tokoh, rute, alas balok, tabung, monitor dan peralatan memakai rancangan itu. Beranda memakai enam PNG tambahan dari DermaLens_BrickLab06_Assets.zip milik pengirim. Emblem, huruf judul dan pemburu diadaptasi dari referensi visual yang diberikan untuk demo akademik. Proyek ini tidak berafiliasi dengan penerbit game atau merek mainan. Three.js r160 dari HTML asli terdapat di `brick_lab/three.r160.min.js` bersama [lisensi MIT](../brick_lab/LICENSE). Sumber asli, tangkapan yang memperlihatkan simulasi lama dan kedua notebook disimpan di luar proyek publik.

| Bagian | Adaptasi |
|---|---|
| Geometri | Mesh gabungan, balok membulat, titik sambung, pencahayaan, panel, efek debu, lantai dan figur dari sumber tetap dirender di WebGL. |
| Kamera | Sudut tinggi, navigasi Catmull-Rom, kamera profesor, tampilan jarak dekat dan offset sesuai lebar panel. Penyesuaian jarak kamera dan kabut pada ponsel. |
| Interaksi | Tombol 1–4, Esc, klik, sentuh, jeda, tur dan menu kecil. Tur hanya membuka panel. Denah ringan berfungsi tanpa WebGL. |
| Stasiun | Unggah di belakang kiri, hasil di belakang kanan, XAI di depan kiri, laporan di depan kanan. Koordinat absolut X 4,55 dan Z 3. Heliks hanya dekorasi. |
| Monitor | Nilai contoh, lukisan SVG, daftar kelas simulasi, waktu progres fiktif dan laporan TXT dihapus. Status berasal dari sesi yang sama dengan panel. Peta valid saja dapat masuk monitor. Cetak dipicu saat berkas siap. |
| Karantina | B-07 aktif melalui Karantina, Pemburu atau Zombi. Penjaga R-07 dapat dipilih kembali. Spora, Kristal, Bara, tiga jalur, efek mainan, KO dan kemunculan ulang 3,55 detik dipertahankan. Tidak memakai foto atau hasil riset. |

## Beranda dan personel

Beranda membuka stasiun langsung atau memuat adegan 3D saat pertama dibutuhkan. Empat sampul adalah ilustrasi navigasi. Gambar XAI pada sampul tidak pernah masuk ke hasil, monitor analisis atau unduhan. Kamera potret memusatkan pemburu, sedangkan kamera arena menampilkan ketiga jalur zombi. Beranda dan arsip menghentikan rendering WebGL.

Logo berbentuk delapan bidang mengelilingi lensa. Tulisan DERMA LENS menggunakan Anton. Navigasi memakai Barlow Condensed dan teks memakai Barlow. Berkas lokal serta lisensi SIL Open Font License berada di [fonts](../brick_lab/fonts). Sumber resmi [Anton](https://github.com/google/fonts/tree/main/ofl/anton), [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed) dan [Barlow](https://github.com/google/fonts/tree/main/ofl/barlow). Tidak ada permintaan font eksternal saat membuka aplikasi.

![Potret pemburu di B-07](gambar/pemburu.png)

## Integrasi

`app.py` memakai komponen lokal dua arah melalui [declare_component](https://docs.streamlit.io/develop/api-reference/custom-components/st.components.v1.declare_component). `brick_lab/index.html` memuat pustaka lokal, `scene.js` menangani Three.js, `lab.js` memegang kamera, navigasi dan permintaan, `stations.js` membangun panel, dan `archive.js` menampilkan pembaca riset. Tidak dibutuhkan proses Node pada server. `core/brand.py` menyimpan identitas aplikasi.

Setiap aksi server memiliki event_id, request_id, type dan station. Streamlit menyaring tipe, rentang stasiun dan ID permintaan, serta mengingat 64 peristiwa terbaru. Pilihan kamera dan animasi tidak dikirim setiap frame. Kunci komponen tetap sama. Foto hanya dikirim lewat widget unggah dan kamera Streamlit setelah persetujuan, di luar kanal navigasi. Panel menolak jawaban yang tidak sesuai permintaan aktif. Permintaan prediksi memeriksa ID batch. Hasil dipisahkan per sesi. Opasitas berubah langsung di perangkat tanpa inferensi ulang.

Perpindahan stasiun dan pembukaan arsip berlangsung di peramban. Navigasi tidak membuat server mengirim ulang data penelitian atau foto. Perubahan pilihan model setelah analisis memicu penghapusan hasil aktif di server. Peta XAI yang sama dikirim sekali untuk tiap kombinasi foto, arsitektur dan metode.

`rendering.js` menyatukan geometri kaku per sendi dan memakai warna per titik atau per instans. Tekstur, sendi karakter, kamera dan animasi tetap terpisah. Satu loop menggambar adegan sesuai irama layar. Saat banyak frame terlambat, resolusi kanvas 3D turun bertahap dan pulih setelah beberapa interval stabil. Resolusi masukan model, peta XAI dan laporan tetap sama. Mode ringan, tab tersembunyi dan pembaca arsip menghentikan penggambaran. Pengurangan gerak mengikuti preferensi perangkat dan tombol Jeda. Saat keluar, tekstur, material, geometri, renderer dan pendengar dilepas. Pemilihan ulang foto membatalkan pengaitan peta lama. Lihat [hasil uji](HASIL_UJI.md).

![Peta lab](gambar/lab.png)

![Stasiun unggah](gambar/pemindai.png)

![Karantina fiksi](gambar/karantina.png)

![Pembaca riset](gambar/perbandingan.png)

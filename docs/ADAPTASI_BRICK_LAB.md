# Dari BrickLab-Guard ke DermaLens

Sumber visual merupakan ZIP BrickLab-Guard yang diberikan pemilik proyek. Basis pengembangan adalah commit af093de. Denah baru memperluas bangunan asli secara horizontal dengan mempertahankan empat stasiun, profesor, jalur animasi, alas balok, tabung, monitor dan peralatan lama. Beranda memakai enam PNG tambahan dari DermaLens_BrickLab06_Assets.zip milik pengirim. Emblem, huruf judul, Leon dan seragam R.P.D. diadaptasi dari referensi visual yang diberikan untuk demo akademik. Proyek ini tidak berafiliasi dengan penerbit game atau merek mainan. Three.js r160 dari HTML asli terdapat di `brick_lab/three.r160.min.js` bersama [lisensi MIT](../brick_lab/LICENSE). Sumber asli, tangkapan yang memperlihatkan simulasi lama dan kedua notebook disimpan di luar proyek publik.

| Bagian | Adaptasi |
|---|---|
| Geometri | Mesh gabungan, balok membulat, titik sambung, pencahayaan, panel, efek debu, lantai dan figur dari sumber tetap dirender di WebGL. |
| Kamera | Sudut tinggi, navigasi Catmull-Rom, kamera profesor, tampilan jarak dekat dan offset sesuai lebar panel. Penyesuaian jarak kamera dan kabut pada ponsel. |
| Interaksi | Tombol 1–4, Esc, klik, sentuh, jeda, tur dan menu kecil. Tur hanya membuka panel. Denah ringan berfungsi tanpa WebGL. |
| Stasiun | Unggah di belakang kiri, hasil di belakang kanan, XAI di depan kiri, laporan di depan kanan. Koordinat absolut X 4,55 dan Z 3. Heliks hanya dekorasi. |
| Monitor | Nilai contoh, lukisan SVG, daftar kelas simulasi, waktu progres fiktif dan laporan TXT dihapus. Status berasal dari sesi yang sama dengan panel. Peta valid saja dapat masuk monitor. Cetak dipicu saat berkas siap. |
| B-07 | Ruang sampel aman dengan rak tabung, gelembung, alarm dan penjaga. |
| Perimeter | Empat petugas melindungi pagar. Dua belas zombi hanya bergerak di luar. Efek visual terpisah dari hasil penelitian. |
| Sayap | Dua koridor samping, sepuluh ruangan tambahan, kendaraan, barikade dan dua belas pintu geser termasuk dua pintu pusat. |
| Navigasi | Jalur A* memakai batas geometri yang sama dengan collision dan denah. Posisi Leon, profesor, petugas, peralatan dan bukaan diproyeksikan ke kanvas denah. |
| Karakter | Figur Leon memakai seragam biru R.P.D. dengan rambut belah samping sesuai referensi pengguna. Polisi memakai tanda R.P.D. dan warna biru sesuai referensi seragam. Gerak figur dan alat dianimasikan secara prosedural. |
| Arsip | Ringkasan tujuh butir modul dan rubrik, pencarian dokumen, penjelajahan lapisan, animasi saat menggulir, zoom grafik dan ekspor data. |

## Beranda dan personel

Aplikasi membuka bunker satu lantai. Kamera awal di desktop memperlihatkan sayap dan perimeter. Layar ponsel memusatkan kamera pada ruang utama. Gunakan Kamera → Isometrik untuk sudut asli. Klik logo untuk kembali ke beranda. Sampul stasiun adalah ilustrasi navigasi. Monitor menampilkan peta hanya setelah proses XAI berhasil.

Logo berbentuk delapan bidang mengelilingi lensa. Tulisan DERMA LENS menggunakan Anton. Navigasi memakai Barlow Condensed dan teks memakai Barlow. Berkas lokal serta lisensi SIL Open Font License berada di [fonts](../brick_lab/fonts). Sumber resmi [Anton](https://github.com/google/fonts/tree/main/ofl/anton), [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed) dan [Barlow](https://github.com/google/fonts/tree/main/ofl/barlow). Tidak ada permintaan font eksternal saat membuka aplikasi.

![Potret Leon](gambar/PotretLeon.png)

## Area luar dan kendali

[game.js](../brick_lab/game.js) memperbarui interaksi dan benturan di peramban. [grounds.js](../brick_lab/grounds.js) memakai posisi pohon, pagar dan gerbang yang sama untuk gambar dan tabrakan. [patrol.js](../brick_lab/patrol.js) merender tiga kendaraan. Sedan pusat dikendalikan pemain. [radio.js](../brick_lab/radio.js) mencampur dua pemutar musik, atmosfer dan efek posisi. Hanya preferensi audio dan tampilan pemain yang disimpan lokal oleh modul ini.

## Integrasi

`app.py` memakai komponen lokal dua arah melalui [declare_component](https://docs.streamlit.io/develop/api-reference/custom-components/st.components.v1.declare_component). `brick_lab/index.html` memuat pustaka lokal, `scene.js` menangani Three.js, `lab.js` memegang kamera, navigasi dan permintaan, `stations.js` membangun panel, dan `archive.js` menampilkan pembaca riset. Tidak dibutuhkan proses Node pada server. `core/brand.py` menyimpan identitas aplikasi.

Setiap aksi server memiliki event_id, request_id, type dan station. Streamlit menyaring tipe, rentang stasiun dan ID permintaan, serta mengingat 64 peristiwa terbaru. Pilihan kamera dan animasi tidak dikirim setiap frame. Kunci komponen tetap sama. Foto hanya dikirim lewat widget unggah dan kamera Streamlit setelah persetujuan, di luar kanal navigasi. Panel menolak jawaban yang tidak sesuai permintaan aktif. Permintaan prediksi memeriksa ID batch. Hasil dipisahkan per sesi. Opasitas berubah langsung di perangkat tanpa inferensi ulang.

Perpindahan stasiun dan pembukaan arsip berlangsung di peramban. Navigasi tidak membuat server mengirim ulang data penelitian atau foto. Perubahan pilihan model setelah analisis memicu penghapusan hasil aktif di server. Peta XAI yang sama dikirim sekali untuk tiap kombinasi foto, arsitektur dan metode.

`rendering.js` menyatukan geometri kaku per sendi dan memakai warna per titik atau per instans. Tekstur, sendi karakter, kamera dan animasi tetap terpisah. Satu loop menggambar adegan sesuai irama layar. Saat banyak frame terlambat, resolusi kanvas 3D turun bertahap dan pulih setelah beberapa interval stabil. Resolusi masukan model, peta XAI dan laporan tetap sama. Mode ringan, tab tersembunyi dan pembaca arsip menghentikan penggambaran. Pengurangan gerak mengikuti preferensi perangkat dan tombol Jeda. Saat keluar, tekstur, material, geometri, renderer dan pendengar dilepas. Pemilihan ulang foto membatalkan pengaitan peta lama. Lihat [hasil uji](HASIL_UJI.md).

![Peta lab](gambar/Denah.png)

![Empat stasiun](gambar/MainLeon.png)

![Perimeter](gambar/Perimeter.png)

![Pembaca riset](gambar/RubrikUAP.png)

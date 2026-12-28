# Perubahan DermaLens

## V5 · Lingkungan Brick Lab

[Lihat panduan demo](docs/DEMO_V5.md) · [Baca hasil pengujian](docs/UJI_V5.md)

- Mempertahankan 22 area lab, empat terminal, ConvNeXt-Tiny, ResNet50, tiga metode XAI, Watermark Guard dan ekspor laporan. Tidak ada pelatihan ulang atau penggantian bobot.
- Memperluas area berjalan dan kendaraan dari 76 × 76 menjadi 148 × 146 unit dunia. Peta luar menyediakan 24 penanda, lokasi Leon, petugas, kendaraan, zombi dan tujuan.
- Menambahkan empat menara, dua pos belakang, patroli empat sisi, regu di luar pagar, sepuluh variasi perlengkapan NPC dan sebelas jenis zombi tambahan. Populasi adaptif dapat diubah manual.
- Menambahkan empat motor, sepeda, tiga mobil tambahan dan kendali untuk dua mobil yang sebelumnya diparkir. Total 11 kendaraan dapat dikemudikan.
- Menambahkan pesanan kafe sambil duduk, TV di kamar, sembilan gerakan olahraga, sparring tiga ronde, DJ, sembilan penari, pencahayaan dinamis, empat potongan musik orisinal baru, serta efek suara aktivitas.
- Memisahkan inventaris, progres, statistik latihan, misi, kontrol dan pengaturan dunia dari data penelitian. Gerakan karakter berjalan di browser.
- Memperluas pengujian Playwright untuk zona aman dan berbahaya, audio, progres, peta dunia, kendaraan dan profil rendering. Penanda motor mengikuti posisi kendaraan setelah diparkir.

## V4.2 · Eksplorasi dan patroli

- Memperluas lab satu lantai menjadi 22 zona. Kamar R.P.D. berada di utara. Brick Café ada di sayap timur.
- Menambahkan duduk, tidur, minum kopi, enam gerak tari, bidikan, serangan jarak dekat, isi ulang dan kondisi kesehatan Leon.
- Menambahkan pecahan balok yang dipakai ulang, kemunculan ulang NPC dan zombi, serta batas area zombi di luar pagar.
- Menambahkan jalan lingkar, pepohonan, rumput responsif, air, lumpur, debu, bekas ban dan gerbang geser. Sedan patroli di tengah dapat dikendarai. Dua kendaraan samping menjadi objek parkir.
- Menambahkan delapan trek instrumental orisinal, pemutar, perubahan musik menurut lokasi, volume dan efek posisi stereo. Musik dimulai atas pilihan pemain.
- Merapikan layar stasiun 04 dan posisi tampilan XAI. HUD menampilkan kondisi pemain, lokasi, amunisi atau laju mobil, gerbang serta status audio. Kendali sentuh menyesuaikan posisi layar.
- Menambahkan uji browser untuk aksi karakter, kendaraan, efek, audio, layar penuh dan sembilan ukuran tampilan. Lihat [hasil uji](docs/UJI_V4.md).

## Sebelum V4

- [5fba33a](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/commit/5fba33a) mempertahankan peta XAI model lain ketika pilihan arsitektur diubah untuk foto, target dan anggaran yang sama.
- [acc6cb9](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/commit/acc6cb9) mendokumentasikan pengujian enam kombinasi pada Streamlit. Commit ini menjadi titik pemulihan sebelum perubahan permainan.

Bobot, label, data penelitian, ambang validasi, metode inferensi dan anggaran Standar tidak mengalami perubahan pada V4.

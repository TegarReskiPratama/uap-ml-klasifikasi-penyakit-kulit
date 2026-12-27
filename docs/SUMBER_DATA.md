# Sumber data dan pemisahan bukti

**Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence**

Informatika, Universitas Muhammadiyah Malang · Praktikum Machine Learning · UAP v2.2.

## Pemilihan sumber

Ada dua notebook dengan nama sama. Salinan dalam folder UAP berisi 162 sel, SHA-256 `4ed69ad8f34889380b23bcb38b7737eb350421714821886c451f5c1b3a22f5b3`. Salinan Final berisi 210 sel, SHA-256 `9ba3dcbd4fc2be7a0eabc483adc5a6b6cd13e0c39eab52732ffa955053d60d8c`. Hanya salinan Final sesuai dengan protokol UAP-2.2-final-1, run `01_da4ec591c01c`, seed latih 42 dan awalan fingerprint pembagian `6b1cffbe5870`. Salinan pendek dikeluarkan dari integrasi. Notebook tetap di lokasi pemiliknya. Tidak ada pelatihan ulang dalam pembuatan web.

129 sel kode dan 81 Markdown. Output notebook Final mencakup 48 tabel HTML dan 40 gambar PNG. Alat ekstraksi meloloskan 31 CSV dan 26 grafik berdasarkan sidik isi yang ditinjau. Jumlah tabel ini adalah hasil ekstraksi langsung, terpisah dari deskripsi paket bukti lama dengan 30 CSV. Gambar klinis, sel 52, nama berkas foto dan path lokal dikecualikan. `tools/extract_notebook.py` membaca JSON tanpa menjalankan kode, menulis subfolder notebook dan menolak keluaran yang tidak cocok. Keluaran ekstraksi dipakai untuk memeriksa, bukan menimpa, agregat presisi penuh.

| Bukti | Sel berbasis nol | Penggunaan |
|---|---|---|
| Dataset, pembersihan, irisan | 5, 17–28, 49 | audit, splits, metadata |
| Praproses, Guard, model dan pelatihan | 56, 60–84, 87–110, 126 | watermark, logs, kurva, peringkat validasi |
| Evaluasi test | 124–146, 155–156 | evaluation dan intervensi |
| XAI | 111–122, 160–186 | xai/9b273b951b78, pengukuran berpasangan |
| Model dan pemeriksaan | 61, 188, 190–195, 200–208 | deployment, pemeriksaan CPU, tanya jawab |

## Asal angka

1. Hasil utama berasal dari CSV run penuh. Skrip memeriksa 111 berkas tepercaya terhadap `tools/research_checksums.json`. Data publik disimpan dalam `data/public/research.json`. Manifest memuat checksum agregat dan sumber yang diterima. Grafik yang aman disajikan melalui `brick_lab/figures`. ZIP hasil asli sekitar 199,3 MiB berisi 80 berkas terdaftar ditambah daftar checksum. Folder lengkap menyediakan bukti tambahan untuk diagnosis per kelas dan ROC. Gunakan direktori lengkap bila tersedia. Jangan mengganti agregat lengkap dengan hasil impor ZIP parsial.
2. Diagnostik tambahan diperoleh dari probabilitas tersimpan per sampel. Delapan NPZ dibuka dengan `allow_pickle=False`, diperiksa terhadap tag, ID, urutan, label, dimensi, batas dan jumlah. ROC OvR dan reliabilitas memakai 3.961 citra test. ECE menjumlahkan selisih absolut kepercayaan dan akurasi pada sepuluh bin sama lebar, tertimbang fraksi sampel. Brier merupakan rerata jumlah kuadrat galat pada sepuluh kelas. Tidak ada penyetelan ambang dari test. Web menerima koordinat dan agregat, tanpa data individu.
3. Guard menahan fitur pada daerah mask templat. Dua templat dipelajari dari train. OCR nonaktif. Acuan manual kosong, sehingga presisi, recall dan IoU manual tidak tersedia. Kedua model untuk foto baru menggunakan jalur original. Guard penelitian terpisah dari R-07 di karantina.
4. Evaluasi XAI memakai kelas acuan, 20 citra dan lima seed, sehingga ada 600 peta untuk dua model dan tiga metode. Unit analisis tetap citra. Cakupan fraksi 30% turun menjadi 19 pasangan. Hasil foto baru memakai satu target dan satu seed. Tidak ada foto pasien di galeri publik.
5. [Kalibrasi penolakan](OOD.md) adalah studi tambahan terbatas pada data validasi dan objek Open Images. Uji klinis eksternal belum dilakukan. Foto unggahan tidak masuk ke metrik penelitian.

Gunakan [Skin Diseases Image Dataset](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data) sesuai ketentuan sumber. Artefak publik tidak menyertakan dataset. Apabila checksum, kelas atau run berbeda, hentikan impor dan simpan hasilnya terpisah. Periksa ulang asal eksperimen sebelum mengubah daftar sidik yang dipercaya.

## Protokol uji eksternal

Siapkan CSV privat dengan kolom `path,label,group_id,source`. Path relatif terhadap CSV, nama label sama persis dengan `models/CN/config.json`. Gunakan satu identitas grup unik lintas kohort untuk pasien atau kelompok terkait. Tinjau hak pemakaian, label acuan, perbedaan sumber, kemiripan dan potensi overlap pasien sebelum mengaktifkan `--reviewed`. SHA-256 dan grup saja tidak menjamin independensi.

```bash
python tools/evaluate_external.py --manifest ../eksternal/kohort.csv --reference ../run/splits/manifest.csv --out ../eksternal/evaluasi.json --reviewed
```

Alat menolak duplikat, grup yang tumpang tindih dengan manifest acuan, jalur keluar folder, serta mapping yang tidak sah. Kedua model diukur tanpa gerbang OOD untuk perbandingan tertutup. Hasil terpisah berupa akurasi, F1 makro pada kelas yang ada dan matriks 10 × 10. Simpan di luar repositori. Jangan menyetel model dari kohort ini.

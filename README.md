# DermaLens · Brick Lab 06

[![Buka demo](https://img.shields.io/badge/Buka_demo-Streamlit-B92429?style=for-the-badge&logo=streamlit&logoColor=white)](https://dermalens-bricklab06.streamlit.app/)
[![Notebook](https://img.shields.io/badge/Notebook-Hasil_analisis-116E70?style=for-the-badge&logo=jupyter&logoColor=white)](notebooks/01_Analisis_DermaLens.ipynb)
[![Dataset](https://img.shields.io/badge/Dataset-Kaggle-195883?style=for-the-badge&logo=kaggle&logoColor=white)](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset)
[![Bobot](https://img.shields.io/badge/Bobot_model-FP32-333F50?style=for-the-badge&logo=pytorch&logoColor=white)](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/releases/tag/bobot-v1)

[Mulai demo V5](docs/DEMO_V5.md) · [Hasil uji V5](docs/UJI_V5.md) · [Daftar perubahan](CHANGELOG.md)

**Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence**

[Tegar Reski Pratama](https://github.com/TegarReskiPratama) · UAP Praktikum Machine Learning · Informatika, Universitas Muhammadiyah Malang

DermaLens memperlihatkan bagaimana dua jaringan saraf membaca citra kulit yang sama. Di empat stasiun laboratorium, pengguna dapat menyiapkan citra, membandingkan sepuluh skor kelas, menguji bagian gambar yang memengaruhi prediksi, lalu menyimpan laporan. **Arsip Riset** memuat hasil eksperimen dan dapat dibuka tanpa mengunggah foto.

[![Tampilan laboratorium interaktif DermaLens](docs/gambar/LabV4.png)](https://dermalens-bricklab06.streamlit.app/)

Pada **3.961 citra uji**, ConvNeXt-Tiny mengklasifikasikan **3.275** citra dengan benar dan ResNet50 **3.182**. Selisihnya 93 citra. ConvNeXt-Tiny unggul pada macro-F1 dan akurasi keseluruhan. ResNet50 mengenali lebih banyak contoh Tinea. Untuk menjelaskan prediksi, LIME menghasilkan gain tertinggi dan Grad-CAM++ paling cepat pada sampel yang diuji.

> [!IMPORTANT]
> DermaLens adalah demonstrasi akademik. Hasil klasifikasi tidak menggantikan diagnosis dokter. Dataset tidak memiliki kelas sehat. Gunakan citra berizin tanpa identitas. Pada demo Cloud, foto diproses di server.

[Tujuan](#tujuan) · [Demo](#panduan-demo) · [Alur](#alur-sistem) · [Instalasi](#instalasi) · [Data](#dataset) · [Arsitektur](#arsitektur) · [Pelatihan](#pelatihan) · [Hasil](#hasil-pengujian) · [Kesalahan](#analisis-kesalahan) · [Guard](#watermark-guard) · [XAI](#explainable-ai) · [Python](#penggunaan-dari-python) · [Referensi](#referensi)

## Tujuan

Satu angka akurasi dapat menyembunyikan dua masalah. Pertama, kelas Nevi menyumbang 1.195 citra uji, sedangkan Atopic Dermatitis hanya 172. Kedua, pola di luar objek yang diteliti, misalnya watermark, bisa membantu jaringan menebak asal gambar. Penelitian ini memisahkan tiga pertanyaan agar kesimpulannya dapat diuji.

| Pertanyaan | Cara memeriksanya |
|---|---|
| Arsitektur mana yang paling konsisten di sepuluh kelas? | Gunakan pembagian data yang sama, pilih checkpoint dari validasi, lalu bandingkan F1 setiap kelas dan macro-F1 pada data uji. |
| Apakah hasil berubah jika area watermark dibatasi? | Bandingkan fitur asli dengan Watermark Guard, lalu ukur perubahan skor terhadap intervensi dan kontrol. |
| Apakah sorotan XAI benar-benar memengaruhi skor? | Buramkan piksel pendukung teratas dan bandingkan dengan area acak seluas sama. Ukur juga stabilitas dan waktu. |

## Panduan demo

| Menyiapkan input di stasiun 01 | Membaca hasil di Arsip Riset |
|:---:|:---:|
| [![Stasiun unggah](docs/gambar/Unggah.png)](docs/gambar/Unggah.png) | [![Panel hasil penelitian](docs/gambar/Model.png)](docs/gambar/Model.png) |
| Membandingkan XAI | Menyimpan laporan di stasiun 04 |
| [![Panel tiga metode XAI](docs/gambar/XAI.png)](docs/gambar/XAI.png) | [![Meja laporan](docs/gambar/LaporanV4.png)](docs/gambar/LaporanV4.png) |

**Tanpa foto.** Buka [demo](https://dermalens-bricklab06.streamlit.app/), pilih **Arsip Riset → Perbandingan**. Lanjutkan ke **Kinerja per kelas → Tinea**. Bandingkan recall kedua model, lalu lihat baris Tinea pada **Matriks konfusi**. Di menu **Evaluasi XAI**, periksa bagaimana metode dinilai. Tersedia [alur presentasi tiga menit dan pemetaan rubrik](docs/PEMETAAN_UAP.md).

**Dengan foto.** Gunakan tombol 1–4 atau dekati sebuah terminal dan tekan **E**. Untuk komputer tanpa WebGL, pilih **Mode ringan**.

| Stasiun | Langkah | Yang perlu diamati |
|---|---|---|
| **01 · Unggah citra** | Siapkan kedua model. Pilih satu foto, batch 2–10 berkas atau kamera. Beri izin, pilih **Tinjau di lab**, periksa pratinjau dan tekan **Analisis foto**. | Gambar 224 × 224 adalah masukan aktual. Periksa peringatan fokus dan cahaya. |
| **02 · Hasil model** | Bandingkan Top-3 dan distribusi sepuluh kelas pada foto yang diterima. | Catat jika urutan dua kelas teratas berbeda. Kedua skor ditampilkan terpisah. |
| **03 · Analisis XAI** | Pilih kelas target yang sama untuk kedua model. Coba Grad-CAM++, LIME dan SHAP. Tekan **Hitung**, lalu geser opasitas. | Bandingkan letak dukungan dan periksa apakah ada sorotan di tepi. Simpan PNG bila diperlukan. |
| **04 · Laporan** | Unduh PDF atau JSON untuk satu foto dan CSV untuk batch. Tekan **Hapus semua** setelah selesai. | Pastikan model, kelas target dan metode sama dengan yang dipilih. Salinan unduhan tetap berada di perangkat. |

JPG, JPEG, PNG dan WebP statis didukung hingga 12 MiB per berkas, 40 MiB per batch dan 45 megapiksel per citra. Baca [panduan privasi dan masukan](docs/ANALISIS.md) sebelum menggunakan kamera atau mengunggah berkas.

### Eksplorasi lab

Pilih **Main karakter**. Dari posisi awal, berjalan mundur ke sedan biru di tengah, tekan **E**, lalu **T** untuk membuka gerbang. Tekan **W** untuk melaju. Saat kembali, tunggu sampai mobil melewati ambang sebelum menutup gerbang. Jika jalur masih terhalang, mundurkan mobil sedikit. SUV dan mobil riset juga dapat dikendarai. Untuk berkeliling tanpa melewati gerbang, buka **Dunia → Motor polisi → Kunjungi**. Tekan **F** untuk naik, rem hingga berhenti dengan **Spasi** lalu **F** untuk turun.

Buka **Denah → 17 Brick Café** untuk melihat rute, kembali ke mode karakter dan dekati mesin kopi. Tekan **E**, lalu **X** di dekat kursi kosong. Kamar istirahat ada di **zona 22** di ujung koridor timur laut.

#### Kawasan luar · V5

**Dunia → Peta** membuka 24 penanda. Pilih nomor pada peta atau nama di daftar, lalu pilih **Kunjungi** untuk berpindah saat berjalan kaki. **Tandai** menunjukkan arah lurus di minimap. Gunakan jalan dan pintu untuk melewati bangunan.

| Menara pengawas | Posisi motor dan permukiman |
|:---:|:---:|
| [![Pengawas di menara](docs/gambar/V5Menara.png)](docs/gambar/V5Menara.png) | [![Peta kawasan](docs/gambar/V5Peta.png)](docs/gambar/V5Peta.png) |
| Sparring dengan petinju biru | Patroli motor di jalan depan |
| [![Ring tinju](docs/gambar/V5Tinju.png)](docs/gambar/V5Tinju.png) | [![Leon naik motor](docs/gambar/V5Motor.png)](docs/gambar/V5Motor.png) |

* **Gym, ring dan studio** berderet di seberang jalan depan. Dari penanda pintu, masuk ke arah selatan. Pada kamera ikuti bawaan, tekan **S**. Dekati alat lalu **E** untuk mulai dan mengakhiri latihan. Di tangga ring gunakan **B**, **Q** atau **F** untuk memukul dan **Spasi** untuk blok. Buka konsol DJ dengan **E**, pilih lagu dan gunakan **G** untuk menari.
* **Brick Café** menyediakan tiga jenis kopi, air, burger, sandwich, pizza dan nasi. Tekan **X** dekat kursi, **N** untuk memesan dan **E** untuk bangun. Di **Kamar 22**, gunakan **E** di dekat ranjang atau TV.
* **Patroli** mencakup empat menara, dua pos belakang dan tim di luar pagar. Naik melalui tangga dengan **E**. Buka tab **Pos jaga** untuk melihat keberadaan zombi dan penjaga. Bengkel di barat menyimpan motor trail dan klasik. Di utara ada depot suplai dan teknisi yang meminta bantuan.
* **Dunia → Dunia** mengatur waktu, cuaca dan mode. Jelajah cocok untuk demonstrasi. Survival meningkatkan ancaman dan mengaktifkan dampak lapar serta haus. Gelombang menambah target populasi setiap 45 detik aktif sampai batas simulasi. Riset membuka arsip dan menonaktifkan zombi tambahan. Sinematik menjalankan tur kamera. Untuk kembali, pilih Jelajah.
* **Populasi adaptif** mengikuti tingkat grafis. Pilihan ekstrem menyediakan hingga 72 zombi tambahan di luar 12 figur awal. Jumlah aktif berubah saat figur pecah atau kembali. Sebelas variasi mencakup pelari, perayap, ilmuwan, polisi, mutan dan raksasa.

#### Kontrol permainan

| Kontrol | Fungsi |
|---|---|
| Main karakter atau WASD | Mainkan Leon. W maju, S mundur, A kiri, D kanan terhadap kamera |
| Shift, Spasi, E | Berlari, melompat, memakai alat atau sakelar di dekat pemain |
| Klik lantai, Q, F, R | Arahkan bidikan, tembak, serang dari dekat, isi ulang. Tahan Q untuk menembak berulang. F di dekat kendaraan untuk naik atau turun |
| X, E, G | Duduk atau berdiri di kursi kosong. E untuk tidur atau bangun di sisi kasur, berinteraksi dengan petugas dan mengambil kopi. G untuk memulai atau menghentikan joget. Ulangi untuk variasi berikutnya |
| V atau Audio | Musik aktif atau mati. Pilih trek manual, mode otomatis, acak, ulang, volume, efek dan suara lingkungan |
| E dan T di gerbang | E untuk berinteraksi dari dekat atau naik turun mobil. T untuk mengoperasikan gerbang dari kedua sisi |
| WASD di mobil | W gas, S rem lalu mundur, A dan D belok. Spasi rem tangan, E keluar saat berhenti |
| H, L, B | Klakson, lampu dan sirene. Sirene untuk kendaraan dinas yang dilengkapi lampu darurat |
| Dunia, I, H | Peta luar, inventaris, status dan misi. H menjadi klakson saat berkendara |
| Shift + 1–6, Z, N | Pilih perlengkapan, jongkok, pesan di kafe |
| B, E, Esc | Masuk ke ring dekat tangga. E atau Esc untuk menyelesaikan aktivitas. B menjadi sirene saat mengendarai kendaraan dinas |
| M atau Denah | Beralih ke denah atas atau isometrik. Pilih nomor zona, lalu gunakan WASD untuk mengikuti jalur kuning di minimap |
| C atau Kamera | Ganti kamera. Tersedia potret Leon, sudut isometrik asli, kamera bebas, CCTV dan tur sinematik |
| Seret, roda tetikus | Putar dan zoom kamera. Seret dengan tombol kanan untuk menggeser kamera bebas |
| 1–4, Esc | Buka stasiun, tutup tampilan aktif atau kembali ke peta |
| Profesor, Aktivitas, Keamanan | Ikuti profesor, pilih petugas, lihat polisi R.P.D. dan penjaga menghadapi zombi di luar pagar |
| Jeda, Grafis | Jeda animasi atau atur resolusi, efek, batas FPS dan layar penuh |
| Menu, Mode ringan | Akses kendali dari layar sempit atau jalankan empat stasiun dalam 2D |

Zombi berada di luar pagar meski gerbang terbuka. Figur yang pecah akan muncul kembali setelah jeda ketika lokasinya kosong. Gerbang tertutup menahan pemain, kendaraan dan tembakan pemain. Jika kesehatan Leon habis, ia kembali ke lab. Permainan berlangsung di JavaScript tanpa mengirim langkah pemain ke server. Progres, misi, posisi terakhir saat berjalan kaki dan pengaturan disimpan di penyimpanan lokal peramban jika diizinkan. Buka **Dunia → Dunia → Kembali ke posisi** untuk melanjutkan. **Permainan baru** mereset progres Leon setelah dua kali klik. **Kontrol** dapat menukar fungsi tombol. Simpanan permainan tidak berisi foto atau hasil prediksi.

Di layar sentuh, pilih **Menu → Main karakter** untuk tombol arah, aksi dan lompat. Klik logo Derma Lens untuk halaman pembuka. Tur lab di bilah atas mengunjungi empat stasiun. Tur sinematik di menu Kamera berkeliling 22 zona. Adegan perimeter sepenuhnya fiksi dan terpisah dari keluaran penelitian.

## Alur sistem

```mermaid
flowchart TD
    U["Unggah satu foto, batch atau kamera"] --> P["Validasi berkas dan orientasi EXIF"]
    P --> I["RGB 224 × 224 dan normalisasi ImageNet"]
    I --> CN["ConvNeXt-Tiny · CN-O2"]
    I --> RN["ResNet50 · RN-O2"]
    CN --> D{"Lolos pemeriksaan cakupan?"}
    RN --> D
    D -->|Ditolak| N["Tahan skor dan tampilkan alasan"]
    D -->|Diterima| T["Sepuluh skor kelas per model"]
    T --> X["Target tetap · Grad-CAM++, LIME atau SHAP"]
    T --> F["Laporan per foto dan batch"]
    X --> F
    A["Agregat penelitian yang dikunci"] --> B["Arsip Riset · tabel, grafik dan ekspor"]
```

Three.js menjalankan adegan, karakter dan kamera di peramban. Komponen Streamlit menghubungkan panel stasiun dengan Python. PyTorch memuat bobot terlatih untuk inferensi. Setiap unggahan hanya memengaruhi sesi analisis. Angka dan grafik di arsip berasal dari eksperimen tersimpan.

## Instalasi

Ekstrak ZIP sepenuhnya, buka folder yang berisi `app.py` di VS Code. Untuk salinan Git, gunakan `git clone --branch main --single-branch https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit.git` lalu masuk ke folder repo. Gunakan Python 3.12 64-bit. Unduhan diperlukan saat instalasi. Tidak diperlukan Node.js atau GPU.

### Windows dan VS Code

Buka folder hasil ekstraksi, lalu klik dua kali `run_local.bat`. Jika belum ada lingkungan Python, skrip akan menjalankan `setup_windows.ps1`. Tunggu instalasi selesai. Buka [127.0.0.1 pada port 8590](http://127.0.0.1:8590/) jika browser belum terbuka. Hentikan dengan Ctrl+C di terminal. Jika port sudah dipakai, atur `$env:BRICKLAB_PORT = '8591'` di terminal PowerShell lalu jalankan `.\run_local.bat`.

Dependensi standar memakai PyTorch CPU. WebGL memanfaatkan GPU peramban. Untuk lingkungan PyTorch CUDA yang sudah kompatibel, pilih lokasi environment lewat `BRICKLAB_ENV` dan set `BRICKLAB_DEVICE=auto`. Instalasi biasa tidak memerlukan CUDA.

### Windows PowerShell secara manual

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe tools\verify_project.py
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m streamlit run app.py --server.address 127.0.0.1 --server.port 8590
```

### Linux x86-64

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python tools/verify_project.py
python -m pytest -q
python -m streamlit run app.py --server.address 127.0.0.1 --server.port 8590
```

Untuk hanya menjalankan web gunakan `requirements.txt`. Pilih interpreter .venv di VS Code. Buka URL lokal yang dicetak Streamlit. Gunakan Ctrl+C untuk berhenti.

### Bobot dan pemeriksaan domain

ZIP lengkap berisi dua bobot lokal. Pada salinan Git dan Cloud, buka **01 → Siapkan kedua model** jika bobot belum ada. Aplikasi mengunduh satu per satu dari rilis `bobot-v1`, lalu memeriksa ukuran, SHA-256 dan konfigurasi sebelum menggunakan file. Alternatif manual adalah menaruh `CN-O2.pt` sebagai `models/CN/model.pt` serta `RN-O2.pt` sebagai `models/RN/model.pt`. Jalankan `python tools/verify_project.py --require-models` memakai interpreter yang sama. Gunakan `BRICKLAB_OFFLINE=1` untuk mematikan unduhan. Jangan tambahkan file .pt ke git.

Konfigurasi `data/ood/ood_config.json` mengunci pasangan bobot dan praproses. Bila konfigurasi tidak valid, analisis bebas ditahan. Penolakan dapat terjadi pada foto yang sebenarnya sesuai, dan foto di luar cakupan bisa lolos. [Protokol kalibrasi, contoh perintah dan batas](docs/OOD.md) · [Privasi dan penggunaan](docs/ANALISIS.md).

### Menyiapkan ulang artefak secara opsional

Agregat yang diperlukan sudah ada. Untuk memeriksa salinan eksperimen sendiri gunakan folder atau ZIP asli run `01_da4ec591c01c`. Ganti argumen sumber dengan lokasi lokal. Contoh berikut menulis ke folder terpisah.

```powershell
.\.venv\Scripts\python.exe tools\prepare_assets.py --source "..\01_da4ec591c01c_penuh.zip" --out "..\audit-run" --verify-only
.\.venv\Scripts\python.exe tools\prepare_assets.py --source "..\01_da4ec591c01c" --out "..\audit-run"
```

```bash
python tools/prepare_assets.py --source ../01_da4ec591c01c_penuh.zip --out ../audit-run --verify-only
python tools/prepare_assets.py --source ../01_da4ec591c01c --out ../audit-run
python tools/extract_notebook.py --notebook ../UAP_Klasifikasi_Penyakit_Kulit_ConvNeXtTiny_ResNet50_XAI.ipynb --out ../bukti
```

Setelah cocok, gunakan `--out data/public` dari root proyek untuk membangun ulang agregat penuh termasuk grafik. Perintah ekstraksi notebook hanya menulis bukti yang diizinkan. Untuk uji paritas dengan data privat tersedia `python tools/check_cpu.py --run ../01_da4ec591c01c --archive ../dataset.zip --full`. Jangan taruh data pribadi di repo. [Asal data dan uji eksternal](docs/SUMBER_DATA.md).

### Membaca ulang analisis tanpa GPU atau foto

[Notebook hasil yang sudah dijalankan](notebooks/01_Analisis_DermaLens.ipynb) membaca [agregat penelitian](data/public/research.json), memeriksa checksum, menghitung ulang akurasi dan F1 dari matriks konfusi, serta menghasilkan [grafik dan CSV](docs/hasil). Notebook ini hanya memerlukan berkas publik di repositori. Untuk menjalankannya di VS Code, pilih kernel Python 3.12 lalu pasang dependensi analisis berikut di lingkungan terpisah.

```bash
python -m pip install numpy pandas matplotlib ipykernel
```

Notebook pelatihan asli 210 sel dan foto klinis tetap berada di penyimpanan peneliti. [Pemetaan sel dan bukti eksperimen](docs/SUMBER_DATA.md) menjelaskan hubungan antara keduanya. Pelatihan ulang dari nol memerlukan data dan materi privat tersebut.

## Dataset

[Skin Diseases Image Dataset](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset) menjadi sumber data citra. Angka berikut merujuk pada arsip yang benar-benar diperiksa dalam eksperimen. Beberapa label mencakup sekelompok kondisi. Urutan ID mengikuti [konfigurasi model](models/CN/config.json).

| ID | Kelas | Arsip | Lolos | Latih | Validasi | Uji |
|---:|---|---:|---:|---:|---:|---:|
| 0 | Atopic Dermatitis | 1.257 | 1.149 | 805 | 172 | 172 |
| 1 | Basal Cell Carcinoma | 3.323 | 3.316 | 2.322 | 497 | 497 |
| 2 | Benign Keratosis-like Lesions | 2.079 | 2.065 | 1.445 | 310 | 310 |
| 3 | Eczema | 1.677 | 1.526 | 1.068 | 229 | 229 |
| 4 | Melanocytic Nevi | 7.970 | 7.967 | 5.577 | 1.195 | 1.195 |
| 5 | Melanoma | 3.140 | 3.136 | 2.196 | 470 | 470 |
| 6 | Psoriasis dan penyakit terkait | 2.055 | 1.948 | 1.364 | 292 | 292 |
| 7 | Seborrheic Keratoses dan tumor jinak lain | 1.847 | 1.824 | 1.276 | 274 | 274 |
| 8 | Tinea dan infeksi jamur lain | 1.702 | 1.631 | 1.141 | 245 | 245 |
| 9 | Warts dan infeksi virus lain | 2.103 | 1.850 | 1.295 | 278 | 277 |
| | **Total** | **27.153** | **26.412** | **18.489** | **3.962** | **3.961** |

[Distribusi per kelas (CSV)](docs/hasil/dataset.csv) · [Distribusi data](brick_lab/figures/01_distribusi.png) · [Pembagian data](brick_lab/figures/03_split.png) · [Bobot kelas](brick_lab/figures/bobot_kelas.png)

### Audit dan praproses

1. **Bersihkan arsip.** Sebanyak 501 duplikat persis dan 240 citra dengan konflik label dikeluarkan. Tersisa 26.412 citra dalam 25.615 grup.
2. **Pisahkan per grup.** Pencarian kemiripan menggunakan pHash dengan ambang jarak 4. Target pembagian 70/15/15. Tidak ditemukan irisan ID, SHA-256 atau ID grup antarpembagian. Identitas pasien yang berbeda belum dapat dipastikan.
3. **Augmentasi latih.** Setiap citra bergiliran antara versi asli dan maksimal empat variasi deterministik. Rotasi hingga ±12°, pembalikan horizontal dengan peluang 50%, vertikal 20%, perubahan kecerahan dan kontras hingga 10%. Batas 1∶4 tidak mengubah jumlah citra unik. Validasi dan uji tidak diaugmentasi.
4. **Bentuk tensor.** Setelah koreksi orientasi dan konversi RGB, citra diubah langsung ke 224 × 224 dengan interpolasi bilinear. Nilai piksel dibagi 255 lalu dinormalisasi menggunakan rerata ImageNet `[0.485, 0.456, 0.406]` dan simpangan baku `[0.229, 0.224, 0.225]`. Bentuk satu batch adalah `N × 3 × 224 × 224`.

## Arsitektur

Kedua model dimulai dari bobot ImageNet dan menghasilkan sepuluh logit. Softmax mengubah logit menjadi skor yang jumlahnya satu per model. Diagram menunjukkan ukuran fitur dalam urutan kanal × tinggi × lebar pada jalur asli.

```mermaid
flowchart TB
    I["RGB · 3 × 224 × 224"] --> C["ConvNeXt-Tiny · stem 4 × 4"]
    I --> R["ResNet50 · konvolusi 7 × 7 dan max pooling"]
    C --> C1["96 × 56 × 56 → 192 × 28 × 28"]
    C1 --> C2["384 × 14 × 14 → 768 × 7 × 7"]
    C2 --> C3["Average pooling · LayerNorm · linear 768 → 10"]
    R --> R1["256 × 56 × 56 → 512 × 28 × 28"]
    R1 --> R2["1024 × 14 × 14 → 2048 × 7 × 7"]
    R2 --> R3["Average pooling · linear 2048 → 10"]
```

| Komponen | ConvNeXt-Tiny | ResNet50 |
|---|---|---|
| Blok utama | Konvolusi depthwise 7 × 7, LayerNorm, proyeksi kanal dan GELU | Blok residual bottleneck 1 × 1, 3 × 3, 1 × 1 dengan jalur pintas |
| Jumlah blok per tahap | 3, 3, 9, 3 | 3, 4, 6, 3 |
| Parameter total | 27.827.818 | 23.528.522 |
| Parameter dilatih tahap 1 | 9.226 | 20.490 |
| Parameter dilatih tahap 2 | 14.298.634 | 14.985.226 |
| Lapisan Grad-CAM++ | `features[-1]` | `layer4[-1]` |

ConvNeXt-Tiny mengolah pola spasial per kanal sebelum mencampur informasi antarkanal. ResNet50 menambahkan keluaran blok ke jalur pintas agar informasi mengalir melewati jaringan yang dalam. Eksperimen ini membandingkan dua arsitektur lengkap sehingga pengaruh satu komponen saja belum terisolasi.

## Pelatihan

**Cara membaca kode model.** CN berarti ConvNeXt-Tiny dan RN berarti ResNet50. O memakai jalur original, G memakai Watermark Guard. Angka 1 berarti kepala klasifikasi dilatih saat backbone dibekukan. Angka 2 berarti pelatihan dilanjutkan dari checkpoint terbaik tahap 1 dengan membuka blok terakhir. Dua arsitektur × dua kondisi × dua tahap menghasilkan delapan konfigurasi.

| Pengaturan | Tahap 1 | Tahap 2 |
|---|---|---|
| Lapisan aktif | Classifier CN termasuk normalisasi, atau FC RN | Kepala dan `features[-1]` CN atau `layer4` RN |
| Optimizer | AdamW | AdamW |
| Learning rate | 0,001 | 0,00001 |
| Batas epoch | 20 | 15 |
| Batch, weight decay, patience | 32 · 0,0001 · 5 | 32 · 0,0001 · 5 |

Loss cross-entropy berbobot kelas memberi bobot lebih besar pada kelas yang jarang muncul di data latih. Blok beku tetap dalam mode evaluasi. Seed pelatihan 42. Checkpoint dipilih dengan **macro-F1 validasi** dan loss validasi sebagai pemecah seri.

![Perbandingan loss dan macro-F1 latih serta validasi kedua model tahap kedua](docs/hasil/kurva.png)

Pada epoch ke-15, F1 latih dan validasi CN-O2 mencapai 0,9373 dan 0,7644. RN-O2 mencapai 0,9771 dan 0,7406. Selisih latih–validasi RN-O2 lebih lebar. Hal ini konsisten dengan risiko overfitting. Pengujian lintas seed masih diperlukan.

| Konfigurasi | Epoch terbaik / dijalankan | F1 makro validasi | Akurasi uji | F1 makro uji | Kurva |
|---|---:|---:|---:|---:|---|
| CN-O1 | 11 / 16 | 0,69459 | 75,94% | 0,67643 | [Grafik](brick_lab/figures/kurva_CN-O1.png) |
| **CN-O2** | 15 / 15 | 0,76440 | 82,68% | 0,76121 | [Grafik](brick_lab/figures/kurva_CN-O2.png) |
| CN-G1 | 9 / 14 | 0,67219 | 74,70% | 0,65308 | [Grafik](brick_lab/figures/kurva_CN-G1.png) |
| CN-G2 | 15 / 15 | 0,74299 | 79,60% | 0,72221 | [Grafik](brick_lab/figures/kurva_CN-G2.png) |
| RN-O1 | 11 / 16 | 0,67930 | 74,38% | 0,66376 | [Grafik](brick_lab/figures/kurva_RN-O1.png) |
| **RN-O2** | 15 / 15 | 0,74062 | 80,33% | 0,73168 | [Grafik](brick_lab/figures/kurva_RN-O2.png) |
| RN-G1 | 12 / 17 | 0,34860 | 48,83% | 0,35606 | [Grafik](brick_lab/figures/kurva_RN-G1.png) |
| RN-G2 | 13 / 15 | 0,56916 | 66,85% | 0,55121 | [Grafik](brick_lab/figures/kurva_RN-G2.png) |

Fine-tuning meningkatkan akurasi jalur original sebesar **6,74 poin persentase** untuk CN dan **5,96 poin** untuk RN. Untuk setiap arsitektur, jalur original tahap 2 juga unggul pada validasi. Karena itu, aplikasi menyajikan CN-O2 dan RN-O2 untuk foto baru.

## Hasil pengujian

| Metrik pada 3.961 citra | ConvNeXt-Tiny · CN-O2 | ResNet50 · RN-O2 |
|---|---:|---:|
| Benar / salah | **3.275 / 686** | 3.182 / 779 |
| Akurasi | **82,68%** | 80,33% |
| Balanced accuracy | 76,53% | 73,22% |
| Precision makro | 0,75992 | 0,73266 |
| Macro-F1 | **0,76121** | 0,73168 |
| Weighted F1 | 0,82775 | 0,80260 |
| Top-3 | 97,00% | 96,24% |
| AUC makro satu-lawan-semua | 0,97886 | 0,97297 |
| ECE, lebih rendah lebih baik | 0,05546 | 0,09083 |
| Brier multikelas, lebih rendah lebih baik | 0,25477 | 0,29900 |

**Mengapa memilih ConvNeXt-Tiny?** Akurasi menghitung seluruh prediksi benar, sedangkan macro-F1 memberi bobot yang sama kepada setiap kelas. CN-O2 memimpin keduanya. Pada 2.000 bootstrap berpasangan per grup, selisih CN-O2 dikurangi RN-O2 adalah **+2,35 poin** untuk akurasi dengan interval 95% 1,07–3,63 poin dan **+2,95 poin** untuk macro-F1 dengan interval 1,19–4,62 poin. Interval ini menggambarkan variasi sampel uji dalam satu eksperimen.

Top-3 menghitung apakah kelas acuan muncul di antara tiga skor terbesar. AUC mengukur pemeringkatan lintas ambang. ECE membandingkan rata-rata keyakinan dan akurasi dalam sepuluh kelompok skor. ECE lebih kecil pada CN-O2, tetapi skor individual tetap perlu ditafsirkan dengan hati-hati.

[Delapan konfigurasi (CSV)](docs/hasil/model.csv) · [Interval berpasangan](brick_lab/figures/efek_berpasangan.png) · [Implementasi inferensi](core/inference.py)

## Analisis kesalahan

![Perbandingan F1 per kelas dan jumlah sampel uji](docs/hasil/f1.png)

CN-O2 memiliki F1 lebih tinggi di sepuluh kelas. Namun, RN-O2 menemukan **176 dari 245** citra Tinea, sedangkan CN-O2 menemukan **171**. Precision Tinea lebih tinggi pada CN-O2, 74,67% dibanding 66,67%. Karena F1 menyeimbangkan precision dan recall, CN-O2 tetap unggul pada F1 kelas ini. Di kelas Atopic Dermatitis, kedua model masih memiliki F1 di bawah 0,60.

![Jumlah prediksi pada dua matriks konfusi dengan baris acuan dan kolom prediksi](docs/hasil/matriks.png)

Baca dari baris label acuan menuju kolom prediksi. Angka diagonal adalah prediksi benar. Sel kosong bernilai nol. Intensitas warna mengikuti proporsi kesalahan atau keberhasilan di dalam setiap baris.

| Acuan → prediksi | CN-O2 | RN-O2 |
|---|---:|---:|
| Melanoma → Nevi | 18 | 39 |
| BCC → BKL | 48 | 42 |
| BKL → BCC | 29 | 38 |
| Eczema → Psoriasis | 31 | 34 |
| Warts → Atopic | 35 | 23 |

BCC adalah Basal Cell Carcinoma dan BKL adalah Benign Keratosis-like Lesions. Pada arah BCC → BKL, CN-O2 salah enam kali lebih banyak. Matriks menunjukkan arah kesalahan, sementara penyebab visualnya perlu diperiksa pada citra yang berizin.

[Precision, recall dan F1 (CSV)](docs/hasil/per_kelas.csv) · [Seluruh kesalahan nonnol (CSV)](docs/hasil/kesalahan.csv) · [Matriks CN](brick_lab/figures/cm_CN-O2.png) · [Matriks RN](brick_lab/figures/cm_RN-O2.png)

## Watermark Guard

Dua templat dipelajari dari data latih. Mask otomatis mencakup sekitar 11,89% bidang masukan. Pada jalur G, jaringan tetap menerima RGB asli. ConvNeXt menonaktifkan fitur terdampak setelah stem. ResNet membatasi aktivasi sebelum dan sesudah pooling untuk memperhitungkan area penerimaan yang bertumpang tindih.

| Tahap 2 | Perubahan skor bersih pada oklusi, 60 citra | Macro-F1 pada 3.961 citra |
|---|---:|---:|
| CN-O2 | 0,2757 | 0,76121 |
| CN-G2 | −0,0461 | 0,72221 |
| RN-O2 | 0,2343 | 0,73168 |
| RN-G2 | −0,0163 | 0,55121 |

Perubahan bersih mengurangi penurunan skor pada area kontrol dari penurunan skor pada area yang ditandai. Hasil Guard mendekati nol pada uji oklusi ini, tetapi macro-F1 turun, terutama untuk ResNet50. Pembatasan fitur dapat ikut membuang informasi di sekitar area penting. Karena tidak ada mask manual yang telah ditinjau, ketepatan deteksi watermark dan hilangnya seluruh shortcut belum terbukti.

[Prevalensi otomatis](brick_lab/figures/prevalensi_watermark.png) · [Intervensi dan kontrol](brick_lab/figures/sensitivitas_kontrol.png)

## Explainable AI

| Metode | Cara kerja dalam proyek | Cara membaca peta |
|---|---|---|
| Grad-CAM++ | Membobot peta fitur konvolusi terakhir dengan informasi gradien kelas target | Kuning menunjukkan dukungan positif yang menonjol |
| LIME | Membagi gambar dengan SLIC, mengganti segmen yang dimatikan dengan rata-ratanya, lalu menyesuaikan model lokal | Merah mendukung kelas target, biru menurunkan skornya |
| SHAP | Menggunakan Partition dengan masker blur 31 × 31 dan menjumlahkan kontribusi kanal RGB | Merah dan biru menunjukkan arah kontribusi terhadap target |

**Protokol.** Dua citra per kelas × sepuluh kelas × lima seed × dua model × tiga metode menghasilkan **600 peta** dari **20 citra unik**. Penelitian menggunakan kelas acuan. Pada unggahan baru pengguna dapat memilih kelas target. Setiap peta memakai skala visual sendiri.

![Gain dan stabilitas terhadap perubahan kecerahan](docs/hasil/xai.png)

Gain adalah penurunan probabilitas setelah memburamkan piksel pendukung teratas dikurangi rata-rata penurunan dari lima area acak seluas sama. Eksperimen mencakup fraksi 10%, 20% dan 30%. Pada 30%, tersedia 19 pasangan citra yang sah.

| Metode | Gain CN / RN | ρ antar-seed CN / RN | Waktu riset CN / RN per citra |
|---|---:|---:|---:|
| Grad-CAM++ | 0,00870 / 0,15864 | 1,000 / 1,000 | 0,012 / 0,011 dtk |
| LIME | **0,34487 / 0,33232** | 0,752 / 0,672 | 3,883 / 4,078 dtk |
| SHAP | 0,21265 / 0,23716 | 1,000 / 1,000 | 2,539 / 2,638 dtk |

**Pilih LIME** untuk melihat area yang paling memengaruhi skor menurut uji pengaburan. **Pilih Grad-CAM++** untuk demonstrasi cepat dan stabilitas terhadap perubahan kecerahan ±1%. **Pilih SHAP** untuk meninjau kontribusi positif dan negatif dengan stabilitas antar-seed tinggi dalam eksperimen ini. Belum ada anotasi ahli yang dapat memastikan sorotan sesuai batas lesi.

Pada web, mode **Cepat** memakai 48 sampel LIME dan 32 evaluasi SHAP. Mode **Standar** memakai 1.000 dan 500. Waktu server dapat jauh lebih lama daripada waktu komputasi eksperimen. [Metrik XAI (CSV)](docs/hasil/xai.csv) · [Kode visualisasi](core/explanations.py) · [Protokol dan cakupan](docs/SUMBER_DATA.md)

## Batas cakupan dan privasi

Ketika bukti masukan tidak cukup, aplikasi menampilkan **“Maaf, gambar tidak diketahui.”** Pemeriksaan ini terpisah dari Watermark Guard. Aplikasi memeriksa tekstur bersama dan skor per arsitektur termasuk proyeksi fitur. Jika satu model menahan skor, perbandingan dapat menjadi parsial.

Pada bagian laporan kalibrasi internal, kedua aturan gabungan menolak 400 dari 400 contoh luar domain Open Images. Namun, CN-O2 ikut menolak 202 dari 1.964 contoh dalam domain dan RN-O2 menolak 209. Hasil terbatas pada sampel tersebut. Foto asing bisa lolos dan foto yang sesuai bisa tertolak. Belum ada validasi pada kohort klinis independen. [Baca protokol penolakan](docs/OOD.md).

## Penggunaan dari Python

Setelah bobot siap, jalankan dari akar repo. Contoh memakai tangkapan layar lab yang tersedia agar pembaca bisa memeriksa jalur penolakan tanpa memakai citra pribadi.

```python
from io import BytesIO
from pathlib import Path
from core.analysis import handle

foto = Path("docs/gambar/lab.png")
unggahan = BytesIO(foto.read_bytes())
unggahan.name = foto.name
sesi = {}

def kirim(aksi, **opsi):
    respons = handle({"type": aksi, **opsi}, sesi)
    if respons["error"]:
        raise RuntimeError(respons["error"])
    return respons["items"]

try:
    kirim("preview", mode="single", files=[unggahan], consent=True)
    hasil = kirim("analyze", models=["CN", "RN"], consent=True)[0]
    for kode, model in hasil["results"].items():
        print(kode, model["status"], model["message"])
        if model["status"] == "accepted":
            for kelas in model["scores"][:3]:
                print(kelas["label"], format(kelas["probability"], ".2%"))
finally:
    kirim("clear")
```

Dalam uji contoh ini, kedua model mengembalikan status `rejected`. Bila mencoba sendiri, gunakan berkas yang hak pemrosesannya telah dipastikan. Contoh memakai jalur validasi yang sama dengan aplikasi.

## Struktur proyek

| Lokasi | Isi |
|---|---|
| [app.py](app.py) | Titik masuk Streamlit, dialog berkas dan komunikasi sesi |
| [core](core/) | Validasi foto, pemuatan bobot, gerbang domain, inferensi, penjelasan dan laporan |
| [brick_lab](brick_lab/) | Adegan Three.js, kontrol, stasiun, arsip, font dan suara |
| [models](models/) | Konfigurasi dan urutan kelas. Bobot tersedia lewat [Releases](https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit/releases/tag/bobot-v1) |
| [data/public](data/public/) · [data/ood](data/ood/) | Agregat riset, manifest serta konfigurasi dan evaluasi penolakan |
| [notebooks](notebooks/) · [docs/hasil](docs/hasil/) | Analisis yang sudah dijalankan, gambar dan CSV hasil penghitungan |
| [tests](tests/) · [tools](tools/) | Tes Python dan peramban, verifikasi bobot, audit ekspor dan evaluasi eksternal |
| [docs](docs/) | Panduan penggunaan, laporan uji, pemetaan UAP dan deployment |

## Deployment dan pemeliharaan

Untuk instalasi Cloud baru, di [Streamlit Community Cloud](https://share.streamlit.io/) pilih **Create app → Deploy from repo**. Gunakan repo di atas, branch `main`, berkas `app.py`, **Advanced settings → Python 3.12**. Secrets boleh kosong. Simpan, deploy, periksa log lalu buka URL dari sesi privat. Uji Arsip riset dan kesiapan model. Rincian ada di [panduan deployment](docs/DEPLOY.md).

| Kendala | Tindakan |
|---|---|
| ModuleNotFoundError | Pilih .venv yang benar, pasang requirements dan jalankan python -m pip check |
| Torch dan TorchVision konflik | Gunakan lingkungan CPU bersih. Cocokkan versi 2.8.0+cpu dan 0.23.0+cpu |
| Cold start atau unduhan gagal | Tunggu proses Cloud, periksa rilis dan jaringan. Arsip tetap bisa dibaca |
| RAM terbatas atau XAI gagal | Coba satu foto, satu model, anggaran Cepat, lalu Grad-CAM++. Gunakan Standar di lokal |
| Foto terlalu besar | Ekspor statis JPG/PNG/WebP maksimal 12 MiB per foto, 40 MiB total dan 45 megapiksel |
| Kamera ditolak | Periksa HTTPS dan izin peramban, atau tutup dialog kemudian unggah berkas |

[Sumber dan audit](docs/SUMBER_DATA.md) · [Adaptasi desain](docs/ADAPTASI_BRICK_LAB.md) · [Uji versi sebelumnya](docs/UJI_V4.md) · [Pemetaan UAP](docs/PEMETAAN_UAP.md) · [Lisensi Three.js](brick_lab/LICENSE)

## Referensi

- [Skin Diseases Image Dataset](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset) · Sumber data citra.
- Liu dkk., [A ConvNet for the 2020s](https://arxiv.org/abs/2201.03545) dan He dkk., [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) · Arsitektur ConvNeXt dan ResNet.
- Chattopadhay dkk., [Grad-CAM++](https://arxiv.org/abs/1710.11063) · Atribusi berdasarkan aktivasi fitur.
- Ribeiro dkk., [Why Should I Trust You?](https://arxiv.org/abs/1602.04938) · Penjelasan lokal LIME.
- Lundberg dan Lee, [A Unified Approach to Interpreting Model Predictions](https://arxiv.org/abs/1705.07874) · Kerangka atribusi SHAP.

[Sumber visual dan audio](ASSET_LICENSES.md) · [Riwayat perubahan](CHANGELOG.md) · [Panduan deployment](docs/DEPLOY.md) · [Demo publik](https://dermalens-bricklab06.streamlit.app/)

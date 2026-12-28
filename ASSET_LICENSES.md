# Sumber dan penggunaan aset DermaLens

Proyek akademik independen. LEGO, Resident Evil, Leon dan R.P.D. adalah rujukan visual pemilik proyek. Proyek ini tidak memiliki afiliasi atau dukungan resmi LEGO Group maupun Capcom. Tidak ada ekstraksi aset dari gim komersial. Dokumentasi ini tidak memberikan hak atas merek atau karakter pihak lain.

## Audio

Dua belas potongan instrumental dibuat khusus untuk DermaLens dengan [OpenAI Sound](https://openai.com/). Tiga komposisi masing-masing dibagi menjadi empat bagian berdurasi 28 detik. Penyuntingan memakai FFmpeg dengan penyesuaian kenyaringan dan transisi awal serta akhir. Semua berkas berada di [brick_lab/sound](brick_lab/sound/). Tidak ada rekaman atau melodi resmi Resident Evil yang dipakai.

| Aset | Suasana | Berkas |
|---|---|---|
| Kaca Senyap | Ruang aman | [haven.mp3](brick_lab/sound/haven.mp3) |
| Arus Dingin | Laboratorium | [circuit.mp3](brick_lab/sound/circuit.mp3) |
| Sektor Utara | Area patroli | [raccoon.mp3](brick_lab/sound/raccoon.mp3) |
| Sirene Merah | Kontak zombi | [breach.mp3](brick_lab/sound/breach.mp3) |
| Kabut Hitam | Luar pagar | [downpour.mp3](brick_lab/sound/downpour.mp3) |
| Meja Sudut | Brick Café | [espresso.mp3](brick_lab/sound/espresso.mp3) |
| Sebelum Fajar | Istirahat | [dawn.mp3](brick_lab/sound/dawn.mp3) |
| Patroli Malam | Mengemudi | [pursuit.mp3](brick_lab/sound/pursuit.mp3) |
| Kinetik | Gym dan arena | [kinetic.mp3](brick_lab/sound/kinetic.mp3) |
| Bola Cermin | Disco | [disco.mp3](brick_lab/sound/disco.mp3) |
| Lintasan Neon | Elektronik | [neon.mp3](brick_lab/sound/neon.mp3) |
| Orbit 06 | Retro | [orbit.mp3](brick_lab/sound/orbit.mp3) |

Untuk semua trek, pembuatnya adalah proyek DermaLens dengan bantuan generatif OpenAI Sound. Pemakaian dan distribusi output oleh pemilik akun mengikuti [ketentuan layanan](https://openai.com/policies/terms-of-use/). Pertahankan catatan asal ini. Berkas didistribusikan sebagai bagian aplikasi. Tidak ada pernyataan CC0, bebas hak cipta, eksklusivitas atau jaminan bebas klaim. Tidak ada sampel rekaman pihak lain untuk efek suara. Sintesis Web Audio berlangsung di browser.

## Aset visual dan perangkat lunak

| Aset dan lokasi sumber | Pembuat dan asal | Atribusi dan distribusi |
|---|---|---|
| [Efek dan atmosfer](brick_lab/radio.js), [karakter](brick_lab/lead.js), [cetak figur](brick_lab/figures.js), [personel](brick_lab/crew.js), [perimeter](brick_lab/perimeter.js) | Kode DermaLens. Bentuk, pola dan suara dibuat secara prosedural sesuai referensi yang diberikan pengguna | Bagian kode proyek. Pertahankan asal dan hormati hak pihak ketiga atas desain acuan |
| [Alam dan gerbang](brick_lab/grounds.js), [kendaraan](brick_lab/patrol.js), [animasi](brick_lab/game.js), [sayap](brick_lab/wings.js), [material](brick_lab/graphics.js) | DermaLens, geometri dan tekstur yang dibentuk saat aplikasi berjalan | Termasuk dalam proyek. Tidak memuat model kendaraan atau paket animasi eksternal |
| [Laboratorium](brick_lab/scene.js), [gambar dan identitas visual](brick_lab/assets/), simbol antarmuka | ZIP BrickLab-Guard dan DermaLens_BrickLab06_Assets serta referensi gambar dari pemilik. [Catatan adaptasi](docs/ADAPTASI_BRICK_LAB.md) | Berkas lokal sumber tidak memiliki URL lisensi publik tersendiri. Izin redistribusi terpisah dan penggunaan komersial perlu diperiksa kepada pemegang hak |
| [Three.js r160](brick_lab/three.r160.min.js) | [Three.js Authors](https://github.com/mrdoob/three.js/tree/r160) | MIT, boleh disertakan dengan [lisensi dan pemberitahuan](brick_lab/LICENSE) |
| [Anton](brick_lab/fonts/Anton-Regular.ttf) | [Anton Project Authors](https://github.com/google/fonts/tree/main/ofl/anton) | SIL OFL 1.1, distribusikan bersama [lisensi](brick_lab/fonts/anton-OFL.txt) |
| [Barlow](brick_lab/fonts/Barlow-Medium.ttf) dan [Barlow Condensed](brick_lab/fonts/BarlowCondensed-SemiBold.ttf) | [Barlow Project Authors](https://github.com/jpt/barlow) | SIL OFL 1.1, sertakan [OFL Barlow](brick_lab/fonts/barlow-OFL.txt) dan [OFL Condensed](brick_lab/fonts/barlowcondensed-OFL.txt) |

Repositori publik menyediakan kode untuk ditinjau. Tidak ada pemberian lisensi ulang umum atas seluruh isi repositori. Sumber dataset dan batas pemakaian riset ada di [audit data](docs/SUMBER_DATA.md). Dataset dan foto uji privat tidak disertakan.

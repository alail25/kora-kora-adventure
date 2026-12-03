# Catatan Perubahan — Kora-Kora: Dayung Nusantara

Format: versi aplikasi (dari `app/src-tauri/tauri.conf.json`). Versi web mengikuti commit terbaru di `main`.

## 1.5.0 — Gameplay Update (3 Desember 2026)
Tahap 1.5.0 pada roadmap: kontrol perahu, kombo dayung, kustomisasi perahu, tempur, ekonomi rempah, UI, dan tutorial singkat.

**Dayung: PERFECT, GOOD, MISS, kombo, dan boost**
- Setiap dayungan dinilai PERFECT (±0,10 detik dari ketukan), GOOD (±0,20 detik), atau MISS. Mekanisme dan jendela waktu lama tidak berubah, jadi pemain baru tidak dibuat lebih sulit.
- Tulisan penilaian muncul dengan animasi, label "xN Combo" saat kombo 3 ke atas, cincin emas berdenyut pada lingkaran sasaran, dan nada tambahan saat PERFECT.
- COMBO BOOST tiap kelipatan 10 kombo: laju +1,2 dan tenaga sprint +10, dengan cipratan dan bunyi. Berlaku juga di mode Berdua dan Jelajah.
- Latihan singkat di balapan pertama: dua petunjuk (cara dayung, lalu PERFECT dan BOOST), hanya sekali, tersimpan.

**Upgrade perahu (layar Perahu dan tim)**
- Lima statistik, masing-masing 5 tingkat, dibayar tabungan rempah (10, 20, 35, 55, 80 per tingkat):
  - Kecepatan: laju +1,2% per tingkat.
  - Akselerasi: dayungan sampai +30% lebih bertenaga saat perahu masih pelan (habis setelah perahu kencang).
  - Handling: belok 7% lebih cepat per tingkat.
  - Stabilitas: dorongan angin dan tikungan berkurang 8% per tingkat.
  - Daya Tahan: laju yang tersisa saat menabrak naik dari 30% ke 60%; tingkat 5 kombo tidak putus.
- Upgrade penuh menambah sekitar 6,8% jarak tempuh dalam 60 detik dayungan sempurna (diukur dengan simulasi yang memakai rumus game). Lawan bot tidak berubah.
- Upgrade terlihat di model: umbul-umbul dan layar tanja tergulung (Kecepatan), daun dayung emas (Akselerasi), kemudi buritan (Handling), cadik tebal dan cadik kedua (Stabilitas), pelat lambung (Daya Tahan).
- Mode Berdua tidak memakai upgrade supaya adil.

**Ekonomi rempah**
- Rempah baru di pasar: lada dan kayu manis. Keduanya barang dagangan dari barat, termurah di Ternate dan Tidore, termahal di Halmahera, Bacan, dan Morotai.
- Data rempah sekarang satu tabel (`REMPAH`) untuk nama, karung, nama latin, ikon, dan isi Buku Rempah.
- Ikon untuk cengkeh, pala, kenari, lada, dan kayu manis di pasar dan Buku Rempah.
- Pedagang menyebut rute lada dan kayu manis.

**Buku Rempah**
- Bagian baru "Koleksi rempah": 5 halaman dengan nama latin dan fakta. Terbuka saat membeli sekarung di pasar atau memungut rempah itu di balapan.

**Tempur**
- Penanda target: cincin di kaki musuh terdekat (kuning di luar jangkauan, merah bisa ditebas), nama musuh target berwarna kuning.
- Bantuan bidik: tebasan menghadap target dalam 3,4 m.
- Angka kerusakan melayang di atas musuh.

**Simpanan**
- Versi simpanan 3: menambah `up` (upgrade perahu) dan muatan lada dan kayu manis ke data lama. Daftar `dibeli` dan `dimainkan` yang rusak diperbaiki saat dimuat.

**Dari tinjauan gameplay terbaru**
- HUD menyesuaikan keadaan: kotak kecepatan km/j hanya tampil di perahu, disembunyikan saat berjalan kaki.
- Status di pojok atas tidak lagi bertuliskan "Offline · bot" yang membingungkan; sekarang "Main sendiri" atau "N pelaut online", diikuti jam dunia dan cuaca.
- Layar hasil menampilkan kriteria tiap bintang: menang (atau misi berhasil), irama ≥ 70%, dan tanpa tabrakan, dengan nilai pemain dan tanda ✓/✗.

**Dokumentasi**
- `docs/ART_DIRECTION.md`, `UI_DESIGN.md`, `ASSET_INVENTORY.md`, `GRAPHICS_OPTIMIZATION.md`.

## 1.4.2 — Stability Update (3 Desember 2026)
Tahap 1.4.x pada roadmap: stabilitas, tabrakan, kamera, navigasi NPC, misi, simpanan, dan dasar penemuan pulau.

**Simpanan**
- Versi data simpanan (`korakora-versi` = 2) dengan migrasi otomatis. Data lama tidak dihapus, hanya dilengkapi.
- Titik simpan jelajah: posisi perahu disimpan tiap 10 detik (di luar misi) dan jelajah berikutnya dilanjutkan dari sana bila posisinya masih di laut.

**Penemuan pulau dan peta dunia**
- 12 pulau (Ternate, Hiri, Maitara, Tidore, Mare, Moti, Makian, Dodola Besar, Dodola Kecil, Halmahera, Morotai, Bacan) harus ditemukan dengan berlayar sampai sekitar 1,2 km dari pantainya. Ternate terbuka sejak awal.
- Penemuan pertama: spanduk "Pulau ditemukan" dengan keterangan pulau, hadiah rempah dan 30 XP sekali saja, tersimpan.
- Peta dunia: pulau yang belum ditemukan tertutup kabut dan bernama "?". Jumlah pulau ditemukan ditampilkan.
- Perjalanan cepat hanya ke tempat di pulau yang sudah ditemukan; tempat lain bertanda "(terkunci)".

**Perbaikan dari tinjauan video gameplay**
- Serdadu VOC muncul di titik lapang di dalam benteng, memutari rumah dan dinding, dan pindah diam-diam bila macet lebih dari 5 detik. Misi tempur tidak lagi macet.
- Kamera naik dan memandang dari atas bila dinding terlalu dekat; badan pemain disembunyikan bila kamera menempel.
- Efek tempur: busur tebasan, kilat saat kena, musuh terpental, guncangan kamera, kilat moncong senapan, asap mesiu lebih besar, kamera mendekat saat bertempur.
- Titik turun ke darat menjauhi bangunan.
- Buih pantai lebih tipis dan berenda; buih redup saat malam.
- Tiang penanda misi lebih ramping dan memudar saat didekati.
- Tekstur batu berbutir dengan retakan halus, tanah dengan kerikil kecil.
- Galat suara latar tidak lagi membekukan game.

**Build**
- Sumber game (`src/kora-kora.html`) dan skrip build (`alat/bangun.py`) sekarang ada di repo; build dari repo menghasilkan `index.html` yang sama persis.
- Dokumentasi: `docs/TECHNICAL_AUDIT.md`, `BUILD_WEB.md`, `BUILD_WINDOWS.md`, `BUILD_ANDROID.md`, `TESTING_REPORT.md`.
- Tes baru: `temuan` (penemuan pulau, hadiah sekali, kunci perjalanan cepat, tersimpan setelah muat ulang).

## 1.4.1 (3 Desember 2026)
- FPS lebih tinggi: ubin dan petak rumput di luar layar tidak digambar, model perahu jauh sederhana, geometri kecil lebih ringan (segitiga turun sekitar 30%), bayangan berselang di HP, resolusi HP disesuaikan.

## 1.4.0 (3 Desember 2026)
- Mode RPG di Jelajah: nyawa, lapar, haus, level, XP, tas bekal, pingsan.
- Serdadu dan perwira VOC di Benteng Oranje, Tolukko, Kastela, Tahula; parang dan salawaku; tebas dan tangkis.
- Lima misi baru (Bekal Pelayaran, Usir Patroli Kompeni, Rebut Benteng Tolukko, Semangat Baabullah, Serbuan di Tahula).

## 1.3.0 (3 Desember 2026)
- Jejak perahu Kelvin, cipratan dayung, ombak empat arah, kaustik air dangkal.
- Model dan gerak orang: kepala, telapak, pinggul bersendi; variasi penduduk.

## 1.2.0 (2 Desember 2026)
- Kamera lebih halus, lompat, rumah lebih detail, APK 17 MB.

## 1.1.0 (2 Desember 2026)
- Empat pilihan grafik, air dangkal dan buih pantai, peta sesuai pulau di game, tes otomatis di GitHub.

## 1.0.0 (2 Desember 2026)
- Aplikasi Tauri untuk Windows, Mac, Linux, Android; mesin dunia ditulis di Rust (WebAssembly).

## Sebelum aplikasi (30 November – 1 Desember 2026)
- Game web: balapan, misi, kejuaraan, berdua, jelajah Maluku Utara skala asli, bangunan bersejarah yang bisa dimasuki, papan peringkat online, Buku Rempah, siang-malam dan cuaca, penduduk dan dagang rempah.

# Catatan Perubahan — Kora-Kora: Dayung Nusantara

Format: versi aplikasi (dari `app/src-tauri/tauri.conf.json`). Versi web mengikuti commit terbaru di `main`.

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

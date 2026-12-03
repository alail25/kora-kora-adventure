# Laporan Pengujian — Kora-Kora 1.5.0

Tanggal: 3 Desember 2026 · Lingkungan: Linux, Chromium (Playwright 1.63) dengan SwiftShader (tanpa GPU), Node 22.

## 1. Tes otomatis (19 tes, semua lulus)

Dijalankan dengan `node uji/jalankan.js`. Setiap tes membuka game di Chromium, menjalankan skenario, dan gagal bila ada galat halaman atau hasil yang salah.

| Tes | Yang diperiksa | Hasil | Waktu |
|---|---|---|---|
| banding_rust | Hasil mesin dunia Rust (WASM) sama dengan versi JavaScript | Lulus | 0 dtk |
| asap | Menu, keempat pilihan grafik, balapan dari mulai sampai finis, hasil balapan | Lulus | 205 dtk |
| grafik4 | Empat pilihan grafik bisa dipilih dan tersimpan | Lulus | 81 dtk |
| menupeta | Daftar peta di menu bisa digulir mouse, diseret, tombol panah | Lulus | 66 dtk |
| kamera | Kamera perahu dan jalan kaki bisa diputar dan halus | Lulus | 70 dtk |
| kaki | Turun ke darat, berjalan, lari, naik perahu lagi, kontrol sentuh | Lulus | 37 dtk |
| dunia2 | Jelajah dunia: medan, ubin, petak rinci | Lulus | 40 dtk |
| rekor | Papan peringkat (simpan dan baca) | Lulus | 31 dtk |
| peta2 | Peta dunia: geser, perbesar, pilih tempat | Lulus | 27 dtk |
| pantai | Air dangkal, buih pantai, warna pasir | Lulus | 36 dtk |
| lompat | Lompat naik minimal 0,4 m, tidak bisa lompat ganda di udara | Lulus | 33 dtk |
| rumah | Model rumah tampil tanpa galat | Lulus | 42 dtk |
| air | Jejak perahu, cipratan, shader air di grafik Tinggi dan Rendah | Lulus | 50 dtk |
| orang | Model dan animasi orang: diam, jalan, lari, lompat | Lulus | 59 dtk |
| rpg | Tempur di Benteng Oranje: 5 serdadu kalah, makan, tas, pingsan lalu siuman di perahu | Lulus | 52 dtk |
| rpgmisi | Misi "Usir Patroli Kompeni" selesai dan tersimpan; misi kelapa mulai tanpa galat | Lulus | 27 dtk |
| hprpg | Tata letak tombol tempur di layar HP (sentuh, 780×360) | Lulus | 14 dtk |
| temuan | Penemuan pulau: tercatat, hadiah sekali, peta terkunci, tersimpan setelah muat ulang | Lulus | 23 dtk |
| gameplay150 | PERFECT/kombo/COMBO BOOST di balapan; simulasi laju upgrade (penuh +6,8% dalam 60 dtk); beli upgrade di layar Perahu, tombol terkunci bila rempah kurang, tersimpan setelah muat ulang; migrasi simpanan v2 → v3; lada dan kayu manis di pasar; halaman Lada di Buku Rempah; penanda target dan angka kerusakan di Benteng Oranje | Lulus | 90 dtk |

Semua 18 tes lama lulus tanpa perubahan setelah fitur 1.5.0 masuk. Catatan tes `gameplay150`: di SwiftShader bingkai bisa lambat sehingga kombo kadang putus sebelum 10; bila begitu tes memulai dari kombo 9 lalu satu dayungan tepat untuk memeriksa BOOST. Pemeriksaan simpanan setelah muat ulang dijalankan di peramban terpisah karena Chromium headless di bawah beban kadang tidak sempat menulis localStorage `file://`; di peramban biasa hal ini tidak terjadi.

## 2. Pengujian pada daftar wajib

| No | Bagian | Cara diuji | Status |
|---|---|---|---|
| 1 | Main menu | tes `asap`, `menupeta`, rekaman video | Berfungsi |
| 2 | Balapan | tes `asap`, rekaman video (Air Terjun Raja) | Berfungsi |
| 3 | Sistem dayung | tes `gameplay150`: PERFECT, GOOD, MISS, kombo, COMBO BOOST | Berfungsi |
| 4 | Finish race | tes `asap`, rekaman video | Berfungsi |
| 5 | Hasil balapan | tes `asap`, rekaman video (bintang, waktu, ketepatan, kombo) | Berfungsi |
| 6 | Mode Berdua | rekaman video layar terbagi | Berfungsi |
| 7 | Jelajah | tes `dunia2`, `air`, rekaman video | Berfungsi |
| 8 | Perahu ke darat | tes `kaki`, `lompat` | Berfungsi |
| 9 | Interaksi NPC | rekaman video (Mama Ani) | Berfungsi |
| 10 | Dialog | rekaman video | Berfungsi |
| 11 | Buku Rempah | tes `rekor` (halaman tempat), `gameplay150` (koleksi rempah, halaman Lada) | Berfungsi |
| 12 | Inventory | tes `rpg` (tas, makan) | Berfungsi |
| 13 | Combat | tes `rpg`, `gameplay150` (penanda target, angka kerusakan) | Berfungsi |
| 14 | Quest completion | tes `rpgmisi`, rekaman video (misi selesai +25 rempah) | Berfungsi |
| 15 | Save/load | tes `temuan`, `rekor`, `gameplay150` (upgrade tersimpan, migrasi v3) | Berfungsi |
| 16 | Pengaturan grafis | tes `grafik4` | Berfungsi |
| 17 | Windows build | CI GitHub: `.exe` dan `.msi` rilis v1.4.1 (1.5.0 dibangun CI setelah push) | Dibangun CI; belum dijalankan di Windows fisik |
| 18 | Android build | CI GitHub: APK 17 MB rilis v1.4.1 (1.5.0 dibangun CI setelah push) | Dibangun CI; belum dipasang di HP fisik dari sini |
| 19 | WebAssembly build | `cargo build --target wasm32-unknown-unknown` di CI dan lokal | Berhasil |
| 20 | Browser runtime | semua 18 tes berjalan di Chromium dari `index.html` | Berfungsi |

## 3. Pengukuran performa

Diukur dengan profiler bawaan (`koraPasangProfil`, mode `#uji`), grafik Sangat rendah, 800×400, SwiftShader. Angka mutlak lebih rendah dari HP atau PC dengan GPU; yang penting perbandingannya.

| Skenario | Sebelum (bingkai/4 dtk) | Sesudah (bingkai/4 dtk) | Segitiga sebelum → sesudah |
|---|---|---|---|
| Laut dekat Ternate | 36 | 47 | 368 rb → 261 rb |
| Darat, kota | 43 | 74 | 458 rb → 271 rb |
| Dekat musuh | 33 | 60 | 362 rb → 286 rb |

Shader air memakan sekitar 45% waktu bingkai (diukur dengan mematikan air): 5,3 → 9,7 bingkai/dtk tanpa air di grafik Medium.

## 4. Rekaman gameplay

Video 1 menit 52 detik (720p, 30 fps) direkam bingkai demi bingkai dengan jam palsu, sehingga mulus walau tanpa GPU. Isi: menu, balapan sampai finis, berdua, jelajah laut (penemuan Pulau Maitara, senja, badai malam), darat (pasar, kelapa, tas, papan misi), dan misi tempur sampai selesai. Rekaman ini juga dipakai untuk menemukan bug: game macet karena galat suara latar, misi tempur macet, kamera masuk ke kepala pemain.

## 5. Masalah yang diketahui, belum diperbaiki

- Di pantai yang landai, sambungan antar petak medan dengan tingkat detail berbeda kadang terlihat sebagai garis lurus di bawah air dangkal, paling jelas saat malam.
- Tidak ada dukungan gamepad.
- Upgrade perahu membuat waktu balapan lebih cepat, termasuk waktu yang dikirim ke papan peringkat online. Papan belum memisahkan perahu dengan dan tanpa upgrade.
- Rekaman video gameplay belum diperbarui untuk fitur 1.5.0.
- Animasi CSS di panel UI tidak terekam di video karena perekam mematikan animasi CSS.
- FPS di HP sungguhan belum diukur dari sini. Pengguna melaporkan sebelumnya: Tinggi 24, Medium 30–40, Sangat rendah 50–60 di Oppo A5 2020.

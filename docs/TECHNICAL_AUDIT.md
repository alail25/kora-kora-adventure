# Audit Teknis — Kora-Kora: Dayung Nusantara

Tanggal audit: 3 Desember 2026 · Versi yang diaudit: 1.4.1 (commit `a4f51dc`)

Audit ini dibuat dari pemeriksaan langsung isi repository, bukan dari asumsi. Semua angka performa di bawah diukur dengan profiler bawaan uji (`koraPasangProfil`) di Chromium dengan SwiftShader (render perangkat lunak, tanpa GPU), jadi angka mutlaknya lebih rendah dari perangkat sungguhan; yang dipakai adalah perbandingan sebelum dan sesudah.

## 1. Temuan utama: game ini bukan proyek Rust murni

Dokumen pengembangan menganggap Rust sebagai bahasa utama. Isi repository menunjukkan susunan yang berbeda:

| Lapisan | Teknologi | Lokasi | Ukuran |
|---|---|---|---|
| Gameplay, rendering, UI, audio, input, AI, misi, simpanan | JavaScript (ES5) + three.js r128 (WebGL 1/2) | `src/kora-kora.html` → dibangun jadi `index.html` | ±6.800 baris |
| Mesin dunia: tinggi tanah, warna medan, potongan medan (petak), peta, peta kedalaman | Rust, dikompilasi ke `wasm32-unknown-unknown` | `rust/medan/src/lib.rs` | ±700 baris, 51 KB WASM |
| Aplikasi desktop dan Android | Tauri 2 (Rust) yang membungkus `index.html` | `app/src-tauri` | 41 baris Rust |
| Papan peringkat dan posisi online | Fungsi serverless Vercel (Node) + Postgres Neon | `api/rekor.js`, `api/posisi.js` | |

Mesin dunia Rust dimuat di dalam Web Worker. Bila WebAssembly gagal dimuat, game memakai salinan JavaScript yang setara (uji `banding_rust` memastikan hasil keduanya sama sampai selisih ~5e-9).

**Keputusan:** sesuai aturan "jangan mengganti engine tanpa alasan teknis yang kuat", engine **tidak** ditulis ulang ke Rust. Menulis ulang ±6.800 baris gameplay ke Bevy/macroquad akan menghapus semua fitur yang sudah berjalan dan berisiko regresi besar. Rust tetap dipakai di tempat yang paling menguntungkan (hitungan medan yang berat, aplikasi native).

## 2. Jawaban daftar periksa audit

1. **Framework/engine:** three.js r128 (`three@0.128.0` dari npm) dengan engine game buatan sendiri. Tidak ada Bevy, macroquad, atau wgpu.
2. **Versi Rust dan dependency:** edisi 2021. `medan` tanpa dependency eksternal (fungsi diekspor sebagai `extern "C"`). Aplikasi: `tauri 2`, `tauri-build 2`.
3. **Renderer:** `THREE.WebGLRenderer`, dua lintasan (layer jauh near=120 far=60000, layer dekat near=0,4 far=3200), shadow map PCF yang diperbarui berselang, pasca-proses berkas sinar (setengah resolusi) di grafik Tinggi.
4. **Input:** keyboard, mouse (seret kamera, roda zoom, klik untuk tebas), sentuh (stik virtual, tombol dayung/sprint/lompat/tebas/tangkis, seret kamera, cubit peta). Belum ada gamepad.
5. **Fisika dan tabrakan:** buatan sendiri. Kotak berputar (`tabrak`) per bangunan, rumah, dan perabot; tinggi pijakan dari petak medan termuat dan lantai bangunan; gravitasi dan lompat; perahu ditahan oleh `tanah() < -0.9`.
6. **Kamera:** kamera orbit perahu dan kamera bahu jalan kaki yang dihaluskan, dengan penelusuran sinar ke belakang terhadap dinding/atap/tanah.
7. **Audio:** Web Audio API, semua bunyi disintesis (tanpa berkas audio): tifa, musik, ombak, hujan, angin, burung, jangkrik, tembakan.
8. **Penyimpanan:** `localStorage` (kunci `korakora-*`), papan peringkat di Postgres lewat `/api/rekor`, atau kemampuan `db` saat dibuka sebagai artifact Claude.
9. **UI:** DOM + CSS di atas kanvas, dua bahasa (Indonesia, Inggris lewat kamus + pola).
10. **NPC dan AI:** penduduk kampung (berjalan, menoleh ke pemain, dialog, dagang), perahu bot (40), serdadu dan perwira VOC (patroli, kejar, bidik, tusuk, kepung bergiliran).
11. **Pemuatan aset:** tidak ada berkas aset terpisah. Semua model dibuat prosedural, tekstur dibuat di kanvas atau di shader. Medan dibuat di Web Worker (Rust/WASM) secara bertahap.
12. **Build Windows:** Tauri 2 via GitHub Actions (`tauri-action`) → `.exe` (NSIS) dan `.msi`.
13. **Build Android:** Tauri Android, `tauri android build --apk --debug` untuk arm64 dan armv7 (APK debug agar bisa dipasang tanpa kunci tanda tangan).
14. **WebAssembly:** game sudah berjalan di browser. Bagian Rust sudah dikompilasi ke `wasm32-unknown-unknown` dan dimuat di browser. Lihat bagian 6.

## 3. Arsitektur

```
src/kora-kora.html   sumber game (HTML + CSS + JS dalam satu berkas)
alat/bangun.py       membangun index.html: menyisipkan three.min.js dan medan.wasm (base64)
index.html           hasil build, disajikan Vercel dan dibungkus Tauri
rust/medan           mesin dunia (crate Rust → WASM, juga dipakai Tauri sebagai rlib)
app/                 proyek Tauri 2 (desktop + Android)
api/                 fungsi serverless papan peringkat dan posisi
uji/                 17 tes otomatis Playwright + jalankan.js
.github/workflows    aplikasi.yml (build semua platform + rilis), uji.yml (tes)
```

Di dalam `src/kora-kora.html`, sistem dipisah per bagian berlabel: Balapan, Jelajah (medan, ubin, rumput, air, langit, cuaca), Pejalan, RPG (`RPG`, `MUSUH`), Misi Jelajah (`MISI_J`), Penemuan Pulau (`TEMU`), Dagang, Buku Rempah, Suara, Pasca-proses, Bahasa.

**Utang teknis yang diakui:** semua JavaScript berada dalam satu berkas. Ini memudahkan distribusi satu berkas (artifact Claude, PWA, Tauri) tetapi menyulitkan pemeliharaan. Pemecahan ke modul ES bisa dilakukan tanpa mengubah perilaku, tetapi butuh langkah bundling dan tidak dikerjakan di tahap 1.4.x.

## 4. Bug yang direproduksi dan diperbaiki

| Bug | Cara reproduksi | Perbaikan | Bukti |
|---|---|---|---|
| Satu galat di suara latar membekukan seluruh game (perahu diam, layar beku) | Nilai cuaca tak dikenal → `setTargetAtTime(NaN)` melempar galat setiap bingkai | `suasanaJ()` dibungkus try/catch; kait cuaca menerima huruf besar | rekaman ulang segmen laut berjalan normal |
| Misi tempur macet di 2 dari 3 | Serdadu muncul di luar dinding benteng atau di balik rumah dan tidak bisa mencari jalan | Serdadu muncul di titik lapang di dalam benteng, memutari rintangan, pindah diam-diam bila macet lebih dari 5 detik | tes `rpg`, `rpgmisi`, tes visual benteng |
| Kamera masuk ke kepala pemain dekat dinding | Mundur menempel dinding | Kamera naik dan memandang dari atas; badan disembunyikan bila kamera < 0,95 m | tangkapan layar uji benteng |
| Memulai misi "Bekal Pelayaran" membuat game galat | Misi tanpa titik tujuan | Pesan awal misi memeriksa jenis misi | tes `rpgmisi` |
| `smoothstep` dengan batas terbalik di shader air (hasil tak terdefinisi di sebagian GPU) | Kotak terang di belakang perahu di SwiftShader | Diganti `1.0 - smoothstep(a, b, x)` | tes `air` |
| Nyawa tetap berkurang saat pingsan | Lapar 0 lalu pingsan | Pengurangan berhenti selama pingsan | tes `rpg` |
| Titik turun ke darat menabrak dinding bangunan | Turun di dekat benteng | Titik turun harus lapang 2,6 m | uji benteng |
| Jejak perahu menghadap arah yang salah saat menjelajah | Berbelok di jelajah | Shader menerima arah hadap perahu | tes `air` |
| Pemain jatuh ke dasar laut setelah turun ke darat | Turun di gosong pasir | Titik pijak memakai tinggi tanah asli | tes `lompat` |

## 5. Performa (diukur, bukan ditebak)

Profil per bagian dipasang lewat `koraPasangProfil()` (hanya di mode `#uji`). Hasil grafik "Sangat rendah", 800×400, SwiftShader:

| Skenario | Sebelum: bingkai/4 dtk · segitiga | Sesudah: bingkai/4 dtk · segitiga |
|---|---|---|
| Laut dekat Ternate | 36 · 368 rb | 47 · 261 rb |
| Darat, kota | 43 · 458 rb | 74 · 271 rb |
| Dekat musuh | 33 · 362 rb | 60 · 286 rb |

Yang dilakukan: pembuangan ubin dan petak rumput di luar kamera, model perahu bot sederhana untuk jarak jauh, bola dan tabung kecil dengan segitiga lebih sedikit, bayangan diperbarui berselang di HP, resolusi dasar HP diturunkan sedikit, efek berat dimatikan sebelum resolusi diturunkan.

Masalah performa yang masih ada:
- Shader air memakan sekitar 45% waktu bingkai di render perangkat lunak (diukur dengan mematikan air). Di HP kelas bawah ini kemungkinan juga beban terbesar.
- Rumput di grafik Tinggi (PC) masih ratusan ribu segitiga saat di darat.
- JavaScript per bingkai kecil (1–2,5 ms di PC), jadi bukan penyebab utama.

## 6. Kompatibilitas platform

| Platform | Status | Bukti |
|---|---|---|
| Web (browser) | Berjalan. Ini platform utama: Vercel (`kora-kora-adventure.vercel.app`) dan artifact Claude | 17 tes Playwright berjalan di Chromium |
| Rust → WebAssembly | `rust/medan` dikompilasi ke `wasm32-unknown-unknown`, dimuat di Web Worker, hasilnya disamakan dengan versi JS | tes `banding_rust`, penanda "Rust" di Setelan |
| Windows | `.exe` dan `.msi` dibangun CI | rilis v1.4.1 |
| Android | APK debug arm64 + armv7, 17 MB | rilis v1.4.1 |
| macOS / Linux | `.dmg`, AppImage, deb, rpm | rilis v1.4.1 |

Catatan WebAssembly: dokumen pengembangan meminta seluruh game sebagai WASM. Yang realistis tanpa menulis ulang engine adalah memindahkan lebih banyak sistem berat (misalnya fisika pijakan, AI musuh, penempatan isi ubin) ke crate `medan`. Rendering tetap di three.js/WebGL karena tidak ada alasan teknis menggantinya.

## 7. Keterbatasan pengujian

- Tidak ada perangkat fisik Android atau Windows di lingkungan ini. Build kedua platform dibuktikan oleh CI GitHub, tetapi game di HP hanya diuji lewat emulasi sentuh di Chromium (`hprpg`, `kaki`).
- Tidak ada GPU: angka FPS mutlak tidak mewakili HP sungguhan.

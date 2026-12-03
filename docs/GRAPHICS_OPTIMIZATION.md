# Optimasi Grafis — Kora-Kora: Dayung Nusantara

Versi 1.5.0. Game punya **empat** tingkat grafik (dokumen arahan meminta tiga; tingkat keempat, Sangat rendah, sengaja dipertahankan untuk HP lama seperti Oppo A5 2020). Semua tingkat memakai dunia, gameplay, dan palet yang sama; yang berubah hanya kerapatan dan efek.

## 1. Profil

Nilai diambil dari `pilihG(tinggi, hemat, ringan, minim)` di kode.

| Pengaturan | Tinggi | Medium (`hemat`) | Rendah (`ringan`) | Sangat rendah (`minim`) |
|---|---|---|---|---|
| Resolusi petak medan | 32 | 24 | 16 | 12 |
| Rumput per ubin (PC / HP) | 4800 / 2600 | 2400 / 1700 | 900 | 0 |
| Jarak rumput | 62 | 44 | 28 | 0 |
| Pohon per ubin | 70 | 42 | 26 | 12 |
| Semak / batu per ubin | 120 / 50 | 65 / 28 | 30 / 14 | 10 / 6 |
| Jangkauan ubin (m) | 700 | 480 | 320 | 220 |
| Jarak LOD perahu bot | 420 | 320 | 220 | 160 |
| Properti kecil tampil sampai (m) | 300 | 220 | 150 | 110 |
| Mutu cahaya air | 2 | 1 | 0 | 0 |
| Bayangan | Ya (tiap bingkai di PC) | Ya (tiap 2 bingkai di HP) | Tidak | Tidak |
| Berkas sinar matahari | Ya | Ya di PC, mati di HP | Tidak | Tidak |

## 2. Teknik yang sudah dipakai

- **Frustum culling** per petak medan dan per petak rumput, memakai bola pembatas yang dihitung sekali.
- **LOD:** medan bertingkat (petak dekat lebih rinci), perahu bot jauh memakai model sederhana.
- **Instancing** untuk pendayung, pohon, semak, batu, rumput, rumah, dan perahu bot.
- **Penggabungan geometri** (`gabung`) per objek supaya draw call sedikit; bola kecil memakai geometri bersegmen rendah.
- **Resolusi dinamis** (`skalaRes`) dan **efek adaptif** (`OTO`): bila FPS turun di bawah 42, berkas sinar dimatikan lebih dulu, lalu kerapatan rumput diturunkan.
- **Pemuatan bertahap:** ubin dunia dibangun beberapa per bingkai di sekitar pemain dan dibongkar saat jauh. Medan dihitung di mesin Rust (WebAssembly) atau Web Worker.
- **Pembatasan pekerjaan CPU:** pencarian titik darat tiap 0,3 detik, cek penemuan pulau tiap 1 detik, cek musuh tiap 1 detik.
- **Partikel terbatas:** cipratan dayung 420 titik dan cincin buih InstancedMesh, dipakai ulang (pool), tidak membuat objek baru tiap bingkai.

## 3. Hasil pengukuran

Lihat `TESTING_REPORT.md` bagian 3. Ringkasnya (Sangat rendah, SwiftShader tanpa GPU): laut 36 → 47, kota 43 → 74, dekat musuh 33 → 60 bingkai per 4 detik setelah optimasi 1.4.x; jumlah segitiga turun sekitar 30%. Shader air memakan sekitar 45% waktu bingkai.

## 4. Fitur 1.5.0 dan beban grafis

| Fitur | Beban |
|---|---|
| PERFECT/COMBO | Hanya teks dan animasi CSS; cipratan memakai partikel yang sudah ada |
| Tanda upgrade di perahu | Satu mesh gabungan tambahan per perahu pemain (beberapa ratus segitiga) |
| Penanda target | Satu mesh cincin, dipakai ulang |
| Angka kerusakan | Elemen DOM sementara, dihapus setelah 0,72 detik |

## 5. Belum dikerjakan

- Kompresi tekstur tidak diperlukan karena tidak ada tekstur gambar.
- FPS di perangkat fisik belum diukur dari lingkungan pengembangan ini; angka dari pengguna (Oppo A5 2020): Tinggi 24, Medium 30–40, Sangat rendah 50–60.
- Fallback WebGL1 memakai three.js r128 apa adanya; belum diuji khusus di peramban lama.

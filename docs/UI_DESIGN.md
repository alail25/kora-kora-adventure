# Desain UI — Kora-Kora: Dayung Nusantara

Status setiap layar dari dokumen arahan visual, per versi 1.5.0. "Ada" berarti layar itu sudah berfungsi di game dan teruji; "Belum" berarti belum dibuat.

## 1. Sistem desain

- Satu set variabel warna dan huruf di `:root` (lihat `ART_DIRECTION.md`). Semua layar memakai `.panel` (kaca gelap, sudut 24 px, motif gelombang di atas), tombol `.utama` (emas, bayangan bawah 5 px), `.kedua` (kaca), daftar `.daftar` (baris dengan nomor, isi, dan tombol), dan `.chip` (label kecil bulat).
- Animasi ringan: kurva `--cepat` (`cubic-bezier(.2,.8,.2,1)`), 0,25–0,45 detik. Tidak ada animasi yang menghalangi input.
- Safe area: semua elemen yang menempel di tepi layar memakai `env(safe-area-inset-*)`.
- Dua bahasa (Indonesia dan Inggris) lewat penerjemah DOM (`EN`, `EN_POLA`).

## 2. Status layar

| No | Layar | Status | Catatan |
|---|---|---|---|
| 1 | Main Menu | Ada | Menu lama dengan latar 3D hidup. Belum didesain ulang seperti mockup. |
| 2 | Pause Menu | Ada | `rehat`: Lanjutkan, Ke menu. |
| 3 | Racing HUD | Ada | Waktu, laju km/j, posisi dan jarak dengan lawan, bar irama, Sprint. **Baru 1.5.0:** PERFECT/GOOD/MISS dengan label "xN Combo", cincin emas pada sasaran saat PERFECT, "COMBO BOOST" tiap 10 kombo. |
| 4 | Racing Result | Ada | Bintang, waktu, persentase irama kena, kombo terbaik, rempah, papan peringkat peta. |
| 5 | Exploration HUD | Ada | Nama tempat, cuaca dan jam, Level, nyawa, lapar, haus, rempah, peta mini, tombol misi/tas/peta. |
| 6 | Quest Log | Ada | Papan misi jelajah dan kartu misi aktif di atas layar. |
| 7 | Inventory | Ada | Tas bekal (kelapa, papeda, jamu) dan muatan rempah di pasar. |
| 8 | Buku Rempah | Ada | Halaman tempat bersejarah. **Baru 1.5.0:** bagian "Koleksi rempah" dengan 5 halaman rempah, nama latin, dan ikon. |
| 9 | Spice Trading | Ada | Pasar di pedagang rempah. **Baru 1.5.0:** lada dan kayu manis, ikon untuk tiap rempah. |
| 10 | Boat Customization | Ada | Warna, hiasan haluan, bendera. |
| 11 | Boat Upgrade | **Baru 1.5.0** | Lima baris (Kecepatan, Akselerasi, Handling, Stabilitas, Daya Tahan), lima bilah tingkat, harga, keterangan efek. |
| 12 | NPC Dialogue | Ada | Nama, peran, kalimat sesuai peran, cuaca, dan jam. |
| 13 | Achievement | Ada | Daftar lencana. |
| 14 | Settings | Ada | Grafik (4 tingkat), suara, musik, teriakan, bahasa, jeda suara, FPS. |
| 15 | Loading Screen | Sebagian | Tidak ada layar muat khusus; dunia jelajah dibangun bertahap sambil bermain. |

## 3. HUD tempur (baru 1.5.0)

- **Penanda target:** cincin di kaki musuh terdekat yang sedang bertempur. Kuning = di luar jangkauan parang, merah = bisa ditebas. Nama musuh target berwarna kuning.
- **Bantuan bidik:** saat menebas, badan otomatis menghadap target yang sudah dalam 3,4 m. Penting untuk layar sentuh.
- **Angka kerusakan:** angka putih melayang naik di atas musuh, kuning dan lebih besar untuk tebasan kuat.
- Bar nyawa musuh sudah ada sejak 1.4.x.

## 4. Kontrol HP

Stik kiri (jalan), seret layar (kamera), tombol Lari, Lompat, Aksi, Tebas, Tangkis, dan Dayung besar di kanan bawah. Posisi tombol belum bisa diatur pemain.

## 5. Rasio layar

Tata letak diuji di 960×540 (16:9), 780×360 (HP mendatar, sekitar 19,5:9), dan 420×860 (HP tegak). 16:10 dan 21:9 belum diuji khusus.

# Arah Visual — Kora-Kora: Dayung Nusantara

Dokumen ini mencatat gaya visual yang **sudah dipakai di game** (versi 1.5.0), supaya perubahan berikutnya tetap konsisten. Semua angka dan warna diambil dari `src/kora-kora.html`.

## 1. Gaya

- **Stylized low-poly yang dihaluskan.** Model dibangun dari bentuk dasar three.js (kotak, silinder, tabung, kurva Catmull-Rom) yang digabung per objek, lalu diwarnai per titik (vertex color). Tidak ada model atau tekstur dari luar.
- **Tekstur prosedural.** Kayu, kulit, batu, tanah, dan pasir memakai pola noise di shader (`POLA` di kode), bukan gambar. Pola ini memberi butir dan retakan halus tanpa menambah ukuran unduhan.
- **Tidak fotorealistik.** Air memakai gelombang, buih, dan pantulan langit yang distilisasi. Bayangan lembut, warna cerah tapi tidak jenuh.
- **Identitas Maluku Utara.** Perahu kora-kora dengan haluan dan buritan melengkung, cadik bambu, penabuh tifa; benteng VOC dari batu kapur (Oranje, Tolukko, Kastela, Tahula), rumah beratap limas, pasar rempah, gunung api Gamalama dan Kie Matubu.

## 2. Palet warna

### UI (variabel CSS di `:root`)

| Nama | Hex | Dipakai untuk |
|---|---|---|
| `--laut` | `#04212c` | Latar panel, teks di atas tombol emas (deep navy) |
| `--laut2` | `#08384a` | Latar sekunder |
| `--lagun` | `#2ad1c4` | Aksen toska: bar kemajuan, tombol aksi jelajah |
| `--pala` | `#ffc247` | Emas utama: judul, tombol utama, PERFECT, harga |
| `--pala2` | `#f29f1d` | Emas gelap untuk gradasi |
| `--cengkeh` | `#e8553d` | Merah cengkeh: kabar penting, label kombo, tombol serang |
| `--buih` | `#f6fbf7` | Krem putih: teks utama |
| `--redup` | `#9fc4c2` | Biru kusam: teks keterangan |

Palet ini sudah sesuai arahan dokumen visual (Deep Navy, Warm Gold, Cream, White, Muted Blue), jadi tidak diganti.

### Dunia

- **Laut:** toska di air dangkal, biru dalam di laut lepas, sorot cyan dari pantulan matahari. Warna dihitung dari kedalaman di shader air.
- **Darat:** hijau tropis (`HUTAN`, `HUTAN2`, `KEBUN`), pasir krem (`PASIR`) dan pasir hitam Sulamadaha (`PASIRHITAM`), tanah cokelat hangat.
- **Cahaya:** matahari keemasan saat siang, jingga saat senja, biru lembut saat malam. Diatur oleh siklus waktu `WJ.jam` dan cuaca `WJ.cuaca`.

## 3. Huruf

- **Judul dan angka besar:** Lilita One (Google Fonts), cadangan Arial Black.
- **Isi:** Nunito Sans 600 dan 800, cadangan system-ui.
- Angka waktu memakai `font-variant-numeric: tabular-nums` supaya tidak bergoyang.

## 4. Motif

Garis gelombang emas dengan titik merah cengkeh (`--motif`) di bagian atas panel. Dipakai di semua layar menu sebagai penanda identitas.

## 5. Perahu

- Lambung dari 48×13 titik dengan profil melengkung; warna lambung, hiasan, dan baju pendayung ditentukan pilihan **Warna perahu** (`WARNA`).
- **Hiasan haluan** (ukiran, mahkota, bulu, matahari) dan **bendera** (Pita, Kesultanan, Umbul-umbul) dibeli dengan rempah.
- **Upgrade 1.5.0 terlihat di model:**
  - Kecepatan: umbul-umbul di haluan; tingkat 3 layar tanja tergulung di tiang; tingkat 5 kepala tiang emas.
  - Akselerasi: tingkat 3 ke atas, daun dayung bersepuh emas.
  - Handling: kemudi buritan yang makin besar.
  - Stabilitas: cadik makin tebal; tingkat 3 cadik kedua.
  - Daya Tahan: pelat di lambung, satu pasang per tingkat; tingkat 5 berwarna emas.

## 6. Karakter

Proporsi sedikit stylized (kepala agak besar), sendi pinggul-paha-lutut-telapak dan lengan atas-bawah dengan pegas supaya gerak tidak kaku. Peran dibedakan dari pakaian dan penutup kepala: ikat kepala (pendayung), peci (tetua), caping (nelayan), kerudung, helm dan topi tricorne (serdadu dan perwira VOC).

## 7. Yang belum dikerjakan dari dokumen arahan visual

Dicatat jujur supaya jelas batasnya:

- Ekspresi wajah karakter belum ada (wajah masih sederhana).
- Animasi kemenangan dan dialog khusus belum ada; NPC berbicara dengan animasi diam dan menatap pemain.
- Main menu belum didesain ulang menjadi tampilan baru seperti mockup; yang ada adalah menu lama dengan latar 3D hidup.
- Air terjun kecil di pulau, gua, dan sungai di darat belum dibuat.

# Inventaris Aset — Kora-Kora: Dayung Nusantara

Versi 1.5.0. Game ini **tidak memuat file aset dari luar** (tidak ada .glb, .png, .jpg, atau .mp3). Semua model, tekstur, dan suara dibuat oleh kode saat game berjalan. Akibatnya:

- Unduhan kecil: `index.html` sekitar 1,2 MB, sudah termasuk three.js r128 dan mesin dunia WebAssembly 51 KB.
- Tidak ada lisensi aset pihak ketiga yang perlu dicatat selain pustaka di bawah.
- Tidak ada aset duplikat atau aset mati di disk; yang tidak dipakai hanya bisa berupa fungsi.

## 1. Pustaka

| Pustaka | Versi | Lisensi | Dipakai untuk |
|---|---|---|---|
| three.js | r128 (0.128.0) | MIT | Rendering 3D |
| Lilita One, Nunito Sans | Google Fonts | SIL Open Font License | Huruf UI (dimuat dari fonts.googleapis.com, ada cadangan bila offline) |
| Tauri | 2.x | MIT/Apache-2.0 | Aplikasi Windows, macOS, Linux, Android |

## 2. Model (dibuat dengan kode)

| Aset | Fungsi | Variasi | Instancing |
|---|---|---|---|
| Perahu kora-kora | `buatPerahu`, `lambung`, `tiangUjung` | 8 warna, 4 hiasan haluan, beberapa bendera, tanda upgrade 5 statistik | Pendayung, lengan, dan dayung memakai InstancedMesh (10/20/20/10) |
| Perahu bot jauh | `armadaJauh` | LOD rendah | InstancedMesh |
| Orang (pemain, NPC, serdadu) | `geoTubuhPejalan`, `geoKepala`, `geoTelapak`, `geoLenganBawah` | 8 jenis penutup kepala, warna kulit `KULIT_ORANG`, pakaian per peran | Tidak (rig per orang) |
| Rumah | `siapkanRumah`, `geoAtapLimas` | Warna dinding `CAT_RUMAH`, atap `ATAP_RUMAH` | InstancedMesh per ubin |
| Benteng | data `MUSUH.benteng` + dinding dan bastion | Oranje, Tolukko, Kastela, Tahula | Digabung per benteng |
| Pohon kelapa, pohon hutan, semak, batu, kerikil | ubin dunia | Beberapa bentuk per jenis | InstancedMesh, disembunyikan di jarak jauh |
| Rumput dan bunga | petak rumput | Kerapatan menurut grafik | InstancedMesh, frustum culling per petak |
| Senjata | `pasangSenjata` | Parang dan salawaku (pemain), senapan dan pedang (VOC) | Tidak |

## 3. Tekstur (prosedural)

| Nama | Tempat | Isi |
|---|---|---|
| `kayu` | perahu, rumah | serat kayu |
| `kulit` | orang | gradasi halus |
| `batu` | benteng, batu | butir dan retakan halus |
| `tanah` | jalan, kebun | kerikil kecil |
| Air | shader laut | gelombang 4 arah, buih jejak perahu, buih pantai berenda, kaustik |
| Kilat kena | sprite tempur | kanvas 64×64 radial |
| Ikon UI | SVG sebaris | ikon menu, lencana, dan **5 ikon rempah baru (1.5.0)** |

## 4. Suara

Semua suara dibuat dengan Web Audio (oscillator dan noise): tifa, cipratan, kena, denting tangkisan, nada menu, nada PERFECT dan COMBO BOOST (1.5.0). Teriakan pendayung memakai speechSynthesis peramban bila tersedia.

## 5. Bila nanti membutuhkan aset dari luar

Ikuti aturan ini supaya ukuran dan lisensi tetap terkendali:

1. Catat di tabel ini: nama, sumber, lisensi, ukuran file, dan tempat dipakai.
2. Model: glTF biner (.glb), di bawah 3.000 segitiga untuk properti, di bawah 8.000 untuk karakter, sediakan LOD bila terlihat dari jauh.
3. Tekstur: paling besar 1024 px, format yang didukung WebGL1 dan WebGL2 (PNG/JPG; KTX2 hanya bila semua platform sudah diuji).
4. Muat secara bertahap setelah menu tampil, jangan menunda layar pertama.

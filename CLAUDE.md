# Kora-Kora: Dayung Nusantara — catatan untuk Claude Code

Game balap dan petualangan perahu kora-kora di Maluku Utara. Pemilik berbicara bahasa Indonesia santai; balas dalam bahasa Indonesia. HP uji pemilik: Oppo A5 2020 (lemah), jadi setiap perubahan visual harus tetap ringan.

## Struktur
- `src/kora-kora.html` — **sumber game** (JavaScript + three.js r128, sekitar 7.000 baris dalam satu berkas). Edit di sini.
- `index.html` — hasil build (jangan diedit langsung). Dibuat oleh `python3 alat/bangun.py`.
- `rust/medan/` — mesin medan dunia (Rust → WebAssembly, disisipkan ke index.html sebagai base64).
- `app/` — aplikasi Tauri 2 (Windows, macOS, Linux, Android). Versi ada di `app/src-tauri/tauri.conf.json` dan `Cargo.toml`.
- `api/` — fungsi Vercel untuk papan peringkat (Neon Postgres). `DATABASE_URL` ada di environment Vercel; **jangan pernah ditulis ke repo**.
- `uji/` — tes Playwright. `docs/` — audit, changelog, build, laporan uji, arah visual.

## Build dan uji
```bash
npm install                                  # three 0.128.0
rustup target add wasm32-unknown-unknown     # sekali saja
python3 alat/bangun.py                       # atau --tanpa-cargo bila medan.wasm sudah ada
npx playwright install chromium              # sekali saja
node uji/jalankan.js                         # 19 tes; atau: node uji/jalankan.js gameplay150 rpg
```
Tes membuka `index.html` dengan hook `#uji` (fungsi `window.kora*` di akhir sumber).

## Aturan kerja (dari dokumen pengembangan pemilik)
- Jangan ganti engine atau tulis ulang dari nol; jangan hapus fitur yang sudah jalan.
- Simpanan punya versi (`VERSI_SIMPAN`, sekarang 3) dengan migrasi; perubahan data simpanan wajib menambah langkah migrasi, bukan merusak data lama.
- Jangan klaim build atau fitur berhasil sebelum diuji; catat batas pengujian di `docs/TESTING_REPORT.md` dan perubahan di `docs/CHANGELOG.md`.
- Teks UI dua bahasa: tambahkan terjemahan ke `EN` / `EN_POLA` untuk teks baru.
- Fakta sejarah di Buku Rempah harus akurat; bila ragu, tulis lebih hati-hati.

## Roadmap
1.4.x stabilitas ✓ · 1.5.0 gameplay ✓ (kombo, upgrade perahu, rempah, tempur) · **berikutnya 1.6.0 World Expansion**: perombakan pulau (Maitara, padang lava Batu Angus, tebing, dermaga, variasi pohon), Benteng Oranje lebih detail, air terjun, petik kelapa, orientasi layar Berdua. Rincian di `docs/` dan tinjauan gameplay terakhir.

## Aset 3D dari Blender
Model dari Blender diekspor sebagai `.glb` (target: properti 2.000–8.000 segitiga, tekstur ≤ 1024 px). Simpan sumber `.blend` di `aset/blender/` dan `.glb` di `aset/glb/`. Grafik "Sangat rendah" tetap memakai model prosedural lama sebagai cadangan. Catat setiap aset di `docs/ASSET_INVENTORY.md`.

# Kora-Kora: Dayung Nusantara

Game dayung kora-kora 3D di web, berlatar perairan Maluku Utara.

- `index.html`: seluruh game dalam satu berkas (three.js disertakan di dalamnya).
- `api/posisi.js`: server kecil untuk mode Jelajah online. Posisi perahu tiap pemain disimpan di Neon Postgres (tabel `pemain`).
- `api/rekor.js`: papan peringkat online. Waktu tercepat tiap pemain per peta disimpan di tabel `rekor`.
- `manifest.webmanifest`, `sw.js`, `ikon-*.png`: supaya game bisa dipasang di layar HP dan dibuka tanpa internet.

Variabel lingkungan yang dibutuhkan di Vercel: `DATABASE_URL` (koneksi pooled dari Neon).

Setiap push ke cabang `main` otomatis diterbitkan oleh Vercel.

## Aplikasi (Tauri + Rust)

- `rust/medan`: mesin dunia ditulis di Rust. Isinya tinggi tanah, warna, potongan medan, dan peta pulau-pulau Maluku Utara. Mesin ini dibangun ke WebAssembly dan disisipkan ke `index.html`, dan hasilnya sama dengan versi JavaScript yang dipakai sebagai cadangan.
- `app/`: aplikasi Tauri 2 yang membuka game di jendela sendiri. Kode Rust-nya (`app/src-tauri`) juga memakai crate `medan` secara native.
- `.github/workflows/aplikasi.yml`: membangun aplikasi Windows, Mac, Linux, dan Android lalu menaruhnya di Releases. Alur ini berjalan saat sebuah tag versi dikirim, misalnya `v1.0.0`.

Membangun sendiri:

```
cd app
npm ci
node siapkan.mjs
npx tauri build                      # Windows / Mac / Linux
npx tauri android init && npx tauri android build --apk --debug   # Android
```

# Build Web (browser + Rust WebAssembly)

Platform web adalah platform utama Kora-Kora. Game disajikan sebagai satu berkas `index.html` yang berisi game, three.js r128, dan mesin dunia Rust yang sudah dikompilasi ke WebAssembly (disisipkan sebagai base64).

## Prasyarat
- Rust stable dan target WebAssembly: `rustup target add wasm32-unknown-unknown`
- Node.js 22 dan npm (untuk mengambil `three@0.128.0` dan menjalankan tes)
- Python 3

## Membangun
```bash
npm install                 # mengambil three 0.128.0
python3 alat/bangun.py      # = npm run bangun
```
Skrip itu:
1. `cargo build --release --target wasm32-unknown-unknown` di `rust/medan` (hasil sekitar 51 KB)
2. membaca `src/kora-kora.html`, menyisipkan `three.min.js` dan `medan.wasm`
3. menulis `index.html` (sekitar 1,2 MB)

Hasil build dari repo sudah dicek sama persis (byte demi byte) dengan `index.html` yang dirilis.

## Menjalankan secara lokal
`index.html` bisa dibuka langsung dari disk. Untuk mencoba fitur online (papan peringkat), sajikan lewat server, misalnya `npx vercel dev`.

## Cara WebAssembly dimuat di browser
- `MEDAN_WASM` (base64) dikirim ke Web Worker, diinstansiasi dengan `WebAssembly.instantiate`.
- Worker menghitung petak medan, peta, dan peta kedalaman lewat fungsi `extern "C"` crate `medan`.
- Bila WebAssembly gagal (browser lama, CSP), worker otomatis memakai salinan JavaScript yang hasilnya sama. Setelan menampilkan "Mesin dunia: Rust (WebAssembly)" atau "JavaScript".

## Penyimpanan di browser
Semua progres ada di `localStorage` dengan kunci `korakora-*` dan versi data `korakora-versi` (saat ini 2). Data lama dimigrasikan otomatis saat game dibuka dan tidak pernah dihapus.

## Penyebaran
Setiap push ke `main` disebarkan otomatis oleh Vercel ke https://kora-kora-adventure.vercel.app. `vercel.json` dan `.vercelignore` mengecualikan `app/`, `rust/`, dan `.github/`.

## Tes
```bash
npm run uji                 # semua tes Playwright
node uji/jalankan.js rpg    # satu tes
```

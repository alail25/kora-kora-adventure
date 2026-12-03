# Build Windows

Aplikasi Windows adalah `index.html` yang dibungkus Tauri 2 (Rust). Crate `medan` juga ditautkan ke aplikasi sebagai pustaka Rust biasa (perintah `tinggi_tanah` dan `info_aplikasi`).

## Otomatis (disarankan)
Setiap push ke `main` yang mengubah `index.html`, `app/**`, `rust/**`, atau alur kerja menjalankan `.github/workflows/aplikasi.yml`:
1. menguji crate Rust (`cargo test`) dan membangunnya ke WebAssembly
2. menjalankan semua tes game (`uji.yml`)
3. membangun installer di `windows-latest` dengan `tauri-action`
4. menaruh `Kora-Kora_<versi>_x64-setup.exe` (NSIS) dan `Kora-Kora_<versi>_x64_en-US.msi` di halaman Releases dengan tag `v<versi>`

Versi diambil dari `app/src-tauri/tauri.conf.json`. Menaikkan versi di sana (dan di `Cargo.toml`) membuat rilis baru.

## Manual di komputer Windows
```powershell
# prasyarat: Rust stable (MSVC), Node.js 22, WebView2 (sudah ada di Windows 10/11)
cd app
npm ci
node siapkan.mjs          # menyalin index.html dan ikon ke app/dist
npx tauri build           # hasil di app/src-tauri/target/release/bundle/
```

## Catatan
- Installer belum ditandatangani sertifikat kode, sehingga Windows SmartScreen bisa menampilkan peringatan.
- Pengaturan grafis (Sangat rendah, Rendah, Medium, Tinggi), keyboard, dan mouse berasal dari game web yang sama.

# Build Android

Aplikasi Android dibuat dengan Tauri 2 Android dari `index.html` yang sama.

## Otomatis
Job `android` di `.github/workflows/aplikasi.yml`:
1. memasang NDK 27.0.12077973, platform android-34, build-tools 34 dari SDK bawaan runner
2. `npx tauri android init --ci`
3. `npx tauri android build --apk --debug --target aarch64 --target armv7`
4. mengunggah `Kora-Kora-android.apk` ke rilis `v<versi>`

APK dibangun dengan `--debug` supaya bisa dipasang tanpa kunci tanda tangan. Profil `dev` di `app/src-tauri/Cargo.toml` diatur `opt-level = 2`, `debug = false`, `strip = true`, sehingga APK hanya sekitar 17 MB (sebelumnya 218 MB) dan berjalan cepat.

## Manual
```bash
# prasyarat: Android SDK + NDK 27, Java 17, Rust dengan target aarch64-linux-android dan armv7-linux-androideabi
cd app
npm ci && node siapkan.mjs
npx tauri android init
npx tauri android build --apk --debug --target aarch64 --target armv7
```

## Perilaku khusus HP di dalam game
- Kontrol sentuh: stik virtual, tombol Dayung, Sprint, Lari, Lompat, Tebas, Tangkis, seret layar untuk memutar kamera, cubit peta.
- Area aman layar (`env(safe-area-inset-*)`) dipakai untuk HUD dan tombol.
- Resolusi dasar lebih rendah di HP; resolusi dinamis turun bila FPS di bawah 45; efek berkas sinar dimatikan lebih dulu sebelum resolusi diturunkan.
- Game dijeda otomatis saat aplikasi tidak terlihat (`visibilitychange`), dan progres tersimpan di `localStorage` WebView.

## Untuk rilis Play Store (belum dilakukan)
Perlu keystore dan `tauri android build --aab` (rilis), lalu menandatangani. Kunci tidak boleh disimpan di repo; pakai GitHub Secrets.

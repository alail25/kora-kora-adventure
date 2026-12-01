# Kora-Kora: Dayung Nusantara

Game dayung kora-kora 3D di web, berlatar perairan Maluku Utara.

- `index.html`: seluruh game dalam satu berkas (three.js disertakan di dalamnya).
- `api/posisi.js`: server kecil untuk mode Jelajah online. Posisi perahu tiap pemain disimpan di Neon Postgres (tabel `pemain`).
- `api/rekor.js`: papan peringkat online. Waktu tercepat tiap pemain per peta disimpan di tabel `rekor`.
- `manifest.webmanifest`, `sw.js`, `ikon-*.png`: supaya game bisa dipasang di layar HP dan dibuka tanpa internet.

Variabel lingkungan yang dibutuhkan di Vercel: `DATABASE_URL` (koneksi pooled dari Neon).

Setiap push ke cabang `main` otomatis diterbitkan oleh Vercel.

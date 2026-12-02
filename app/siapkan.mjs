// Salin game (index.html) dan ikon dari akar repo ke app/dist, tempat Tauri mengambil halaman.
import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
for (const f of ['index.html', 'ikon-192.png', 'ikon-512.png']) copyFileSync(`../${f}`, `dist/${f}`);
console.log('dist siap');

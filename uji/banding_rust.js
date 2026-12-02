/* Mesin dunia Rust (WebAssembly) harus memberi hasil yang sama dengan cadangan JavaScript di game. */
const fs = require('fs'), path = require('path');
const { BERKAS } = require('./alamat');
const html = fs.readFileSync(BERKAS, 'utf8');
const awal = html.indexOf('function modulMedan(){'); const akhir = html.indexOf('\n}\n', awal) + 2;
const M = (new Function(html.slice(awal, akhir) + '\nreturn modulMedan();'))();
const wasm = fs.readFileSync(path.resolve(__dirname, '../rust/medan/target/wasm32-unknown-unknown/release/medan.wasm'));
(async () => {
  const W = (await WebAssembly.instantiate(wasm, {})).instance.exports;
  let gagal = 0; const cek = (nama, ok) => { console.log((ok ? 'lulus ' : 'GAGAL ') + nama); if (!ok) gagal++; };
  let maks = 0; for (let i = 0; i < 5000; i++) { const x = (Math.random() - 0.5) * 260000, z = (Math.random() - 0.3) * 400000; maks = Math.max(maks, Math.abs(M.tanah(x, z) - W.tanah(x, z))); }
  cek('tinggi tanah sama (selisih ' + maks.toExponential(1) + ' m)', maks < 1e-4);
  const c = M.kePeta(0.80, 127.335);
  const r = M.buatPetak(c[0] - 2000, c[1] - 2000, 4096, 32), ni = W.buat_petak(c[0] - 2000, c[1] - 2000, 4096, 32), nt = W.petak_jumlah_titik();
  const pos = new Float32Array(W.memory.buffer, W.petak_pos(), nt * 3); let bp = 0; for (let i = 0; i < pos.length; i++) bp = Math.max(bp, Math.abs(pos[i] - r.pos[i]));
  cek('potongan medan sama', nt * 3 === r.pos.length && ni === r.idx.length && bp < 1e-3);
  for (const [nama, fj, fr] of [['peta', 'buatPeta', 'buat_peta'], ['kedalaman', 'buatKedalaman', 'buat_kedalaman']]) {
    const a = M[fj](c[0] - 3000, c[1] - 3000, 96, 96, 40), p = W[fr](c[0] - 3000, c[1] - 3000, 96, 96, 40), b = new Uint8Array(W.memory.buffer, p, 96 * 96 * 4);
    let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); cek(nama + ' sama', d <= 1);
  }
  console.log(gagal ? 'error [' + gagal + ' gagal]' : 'error []'); process.exit(gagal ? 1 : 0);
})();

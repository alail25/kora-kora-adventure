/* Menjalankan semua tes game satu per satu. Tes dianggap gagal bila keluar dengan galat,
   mencatat error halaman (baris "error [...]" tidak kosong), atau melaporkan TOTAL ERROR > 0. */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
fs.mkdirSync(path.join(__dirname, 'hasil'), { recursive: true });
const daftar = process.argv.slice(2).length ? process.argv.slice(2) : ['banding_rust', 'asap', 'grafik4', 'menupeta', 'kamera', 'kaki', 'dunia2', 'rekor', 'peta2', 'pantai', 'lompat', 'rumah', 'air', 'orang', 'rpg', 'rpgmisi', 'hprpg', 'temuan', 'gameplay150'];
let gagal = [];
for (const t of daftar) {
  const mulai = Date.now();
  const r = spawnSync(process.execPath, [path.join(__dirname, t + '.js')], { cwd: __dirname, encoding: 'utf8', timeout: 15 * 60 * 1000 });
  const keluar = (r.stdout || '') + (r.stderr || '');
  const errorHalaman = (keluar.match(/error \[(.*)\]/g) || []).some(b => b !== 'error []');
  const totalError = /TOTAL ERROR [1-9]/.test(keluar);
  const ok = r.status === 0 && !errorHalaman && !totalError;
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${t}  (${Math.round((Date.now() - mulai) / 1000)} dtk)`);
  if (!ok) { gagal.push(t); console.log(keluar.split('\n').slice(-25).join('\n')); }
}
console.log(gagal.length ? `\n${gagal.length} tes gagal: ${gagal.join(', ')}` : '\nSemua tes lulus');
process.exit(gagal.length ? 1 : 0);

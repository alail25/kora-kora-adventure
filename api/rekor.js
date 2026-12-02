import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const PETA = ['laut', 'sungai', 'terjun', 'puncak', 'tolire', 'sulamadaha', 'tidore', 'jailolo'];
const TINGKAT = ['santai', 'seru', 'jagoan'];
/* aplikasi Kora-Kora (Tauri) memanggil server ini dari luar domain website */
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }
const balas = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS }
});

async function papan(peta, pemain) {
  const atas = await sql`SELECT pemain, nama, waktu_ms, tingkat FROM rekor WHERE peta = ${peta} ORDER BY waktu_ms ASC, dibuat ASC LIMIT 10`;
  let saya = null;
  if (pemain) {
    const r = await sql`SELECT r.waktu_ms, (SELECT count(*) + 1 FROM rekor x WHERE x.peta = ${peta} AND x.waktu_ms < r.waktu_ms) AS peringkat
                        FROM rekor r WHERE r.peta = ${peta} AND r.pemain = ${pemain}`;
    if (r.length) saya = { waktu: r[0].waktu_ms / 1000, peringkat: Number(r[0].peringkat) };
  }
  return { peta, daftar: atas.map(b => ({ nama: b.nama, waktu: b.waktu_ms / 1000, tingkat: b.tingkat, saya: b.pemain === pemain })), saya };
}

/* GET /api/rekor?peta=laut&id=... : 10 waktu tercepat di satu peta, plus peringkat pemain ini */
export async function GET(request) {
  const u = new URL(request.url), peta = u.searchParams.get('peta'), id = u.searchParams.get('id');
  if (!PETA.includes(peta)) return balas({ galat: 'peta tidak dikenal' }, 400);
  try { return balas(await papan(peta, /^[a-z0-9]{8,24}$/.test(id || '') ? id : null)); }
  catch (e) { console.error('rekor baca gagal', e); return balas({ galat: 'server sibuk' }, 503); }
}

/* POST {id, peta, nama, waktu, tingkat}: simpan bila lebih cepat dari rekor pemain ini sebelumnya */
export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return balas({ galat: 'isi tidak sah' }, 400); }
  const id = typeof b.id === 'string' && /^[a-z0-9]{8,24}$/.test(b.id) ? b.id : null;
  const waktu = Math.round(Number(b.waktu) * 1000);
  if (!id || !PETA.includes(b.peta) || !Number.isFinite(waktu) || waktu < 25000 || waktu > 1800000) return balas({ galat: 'data tidak sah' }, 400);
  const nama = String(b.nama || 'Pendayung').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Pendayung';
  const tingkat = TINGKAT.includes(b.tingkat) ? b.tingkat : 'seru';
  try {
    await sql`INSERT INTO rekor (pemain, peta, nama, waktu_ms, tingkat) VALUES (${id}, ${b.peta}, ${nama}, ${waktu}, ${tingkat})
              ON CONFLICT (pemain, peta) DO UPDATE SET nama = EXCLUDED.nama,
                waktu_ms = LEAST(rekor.waktu_ms, EXCLUDED.waktu_ms),
                tingkat = CASE WHEN EXCLUDED.waktu_ms < rekor.waktu_ms THEN EXCLUDED.tingkat ELSE rekor.tingkat END,
                dibuat = CASE WHEN EXCLUDED.waktu_ms < rekor.waktu_ms THEN now() ELSE rekor.dibuat END`;
    return balas(await papan(b.peta, id));
  } catch (e) {
    console.error('rekor simpan gagal', e);
    return balas({ galat: 'server sibuk' }, 503);
  }
}

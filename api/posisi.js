import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const angka = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 0; };
/* aplikasi Kora-Kora (Tauri) memanggil server ini dari luar domain website */
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }
const balas = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS }
});

/* Satu panggilan: simpan posisi perahu pemain ini, lalu kirim balik perahu pemain lain yang masih aktif. */
export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return balas({ galat: 'isi tidak sah' }, 400); }
  const id = typeof b.id === 'string' && /^[a-z0-9]{8,24}$/.test(b.id) ? b.id : null;
  if (!id) return balas({ galat: 'id tidak sah' }, 400);
  try {
    if (b.pergi) {
      await sql`DELETE FROM pemain WHERE id = ${id}`;
      return balas({ ok: true });
    }
    const x = angka(b.x, -400000, 400000), z = angka(b.z, -400000, 400000), h = angka(b.h, -100, 100), v = angka(b.v, 0, 80);
    const n = String(b.n || 'Pemain').replace(/[\u0000-\u001f]/g, '').slice(0, 14) || 'Pemain';
    const w = Math.round(angka(b.w, 0, 7)), s = Math.round(angka(b.s, 0, 9e15));
    const hasil = await sql.transaction([
      sql`INSERT INTO pemain (id, x, z, h, v, nama, warna, sapa, waktu) VALUES (${id}, ${x}, ${z}, ${h}, ${v}, ${n}, ${w}, ${s}, now())
          ON CONFLICT (id) DO UPDATE SET x = EXCLUDED.x, z = EXCLUDED.z, h = EXCLUDED.h, v = EXCLUDED.v, nama = EXCLUDED.nama,
          warna = EXCLUDED.warna, sapa = EXCLUDED.sapa, waktu = now()`,
      sql`SELECT id, x, z, h, v, nama AS n, warna AS w, sapa AS s FROM pemain
          WHERE id <> ${id} AND waktu > now() - interval '8 seconds' ORDER BY (x - ${x})^2 + (z - ${z})^2 LIMIT 40`
    ]);
    const baris = hasil[1];
    if (Math.random() < 0.02) await sql`DELETE FROM pemain WHERE waktu < now() - interval '10 minutes'`;
    return balas({ pemain: baris.map(p => ({ ...p, s: Number(p.s) })) });
  } catch (e) {
    console.error('posisi gagal', e);
    return balas({ galat: 'server sibuk' }, 503);
  }
}

export function GET() {
  return balas({ ok: true, nama: 'Kora-Kora server' });
}

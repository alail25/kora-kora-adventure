const { GAME, BERKAS } = require('./alamat');
const http = require('http'), fs = require('fs'); const { chromium } = require('playwright');
const rekor = {};
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  const papan = (peta, id) => { const d = Object.entries(rekor[peta]||{}).map(([pid,v])=>({pid, ...v})).sort((a,b)=>a.waktu-b.waktu);
    const i = d.findIndex(x=>x.pid===id); return {peta, daftar:d.slice(0,10).map(x=>({nama:x.nama, waktu:x.waktu, tingkat:x.tingkat, saya:x.pid===id})), saya: i>=0 ? {waktu:d[i].waktu, peringkat:i+1} : null}; };
  r.setHeader('Content-Type','application/json');
  if (u.pathname === '/api/rekor' && q.method === 'GET') return r.end(JSON.stringify(papan(u.searchParams.get('peta'), u.searchParams.get('id'))));
  if (u.pathname === '/api/rekor' && q.method === 'POST') { let s=''; q.on('data', d=>s+=d); q.on('end', () => { const b = JSON.parse(s);
    rekor[b.peta] = rekor[b.peta] || {}; const lama = rekor[b.peta][b.id]; if(!lama || b.waktu < lama.waktu) rekor[b.peta][b.id] = {nama:b.nama, waktu:b.waktu, tingkat:b.tingkat};
    r.end(JSON.stringify(papan(b.peta, b.id))); }); return; }
  if (u.pathname.startsWith('/api/')) { r.end('{}'); return; }
  r.setHeader('Content-Type','text/html'); r.end(fs.readFileSync(BERKAS));
}).listen(8766);
(async () => {
  for (let i=0;i<12;i++) { rekor.laut = rekor.laut || {}; rekor.laut['bot'+i+'xxxxxx'] = {nama:'Tim '+i, waktu:40+i*1.7, tingkat:['santai','seru','jagoan'][i%3]}; }
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:900,height:700}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); localStorage.setItem('korakora-profil', JSON.stringify({nama:'Uji Kora', warna:0, tabungan:0})); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto('http://localhost:8766/#uji'); await p.waitForTimeout(1500);
  console.log('kirim', JSON.stringify(await p.evaluate(()=>koraRekor('laut', 44.2))).slice(0,200));
  await p.click('[data-buka="peringkat"]'); await p.waitForTimeout(800);
  console.log('papan', await p.evaluate(()=>[...document.querySelectorAll('#papanDaftar li')].map(l=>l.textContent).join(' | ')), '/', await p.textContent('#papanInfo'));
  await p.screenshot({path:'hasil/rekor-papan.png'});
  await p.click('#papanPeta button[data-k="tolire"]'); await p.waitForTimeout(500); console.log('tolire', await p.textContent('#papanInfo'));
  await p.click('#peringkat .utama'); await p.click('[data-buka="bukuLayar"]'); await p.waitForTimeout(300);
  console.log('buku', await p.textContent('#bukuJumlah'));
  await p.evaluate(()=>localStorage.setItem('korakora-kunjung', JSON.stringify({oranje:1, kastela:1})));
  await p.click('#bukuLayar .utama'); await p.click('[data-buka="bukuLayar"]'); await p.waitForTimeout(300);
  await p.click('#bukuDaftar button:nth-child(5)'); await p.waitForTimeout(300);
  await p.screenshot({path:'hasil/buku.png'});
  console.log('baca', (await p.textContent('#bukuJudul')), (await p.textContent('#bukuTeks')).slice(0,60));
  // bahasa Inggris
  await p.click('#bukuLayar .utama'); await p.click('[data-buka="setelan"]'); await p.click('#tombolBahasa'); await p.waitForTimeout(2500);
  await p.screenshot({path:'hasil/en-menu.png'});
  console.log('EN', await p.textContent('#mulai'), '|', await p.textContent('[data-buka="peringkat"]'), '|', await p.textContent('#tombolBahasa'));
  await p.click('[data-buka="bukuLayar"]'); await p.waitForTimeout(300); await p.click('#bukuDaftar button:nth-child(1)'); await p.waitForTimeout(300);
  console.log('EN buku', (await p.textContent('#bukuTeks')).slice(0,70), '|', await p.textContent('#bukuJumlah'));
  console.log('error', err); await b.close(); srv.close();
})();

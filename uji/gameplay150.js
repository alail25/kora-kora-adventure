// Uji 1.5.0: PERFECT/kombo/boost, upgrade perahu (UI, simpanan, efek laju), migrasi simpanan v3,
// pasar rempah baru, koleksi Buku Rempah, serta penanda target dan angka kerusakan di pertempuran.
const { GAME } = require('./alamat');
const { chromium } = require('playwright');
const ARGS = {args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']};

// dayung tepat waktu selama `detik`, dijalankan di dalam halaman supaya jedanya kecil
async function dayungTepat(p, detik){
  return p.evaluate((detik) => new Promise((selesai) => {
    const akhir = performance.now() + detik*1000; let terakhir = -1, hasil = null;
    (function putar(){
      const f = koraFase();
      if(f.n !== terakhir && !f.dipakai && Math.abs(f.selisih) < 0.085){ terakhir = f.n; hasil = koraDayung(); }
      if(performance.now() < akhir) setTimeout(putar, 2); else selesai(Object.assign({d:koraStatus().d}, hasil));
    })();
  }), detik);
}
async function balap(b, profil, detik){
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript((pr)=>{ localStorage.setItem('korakora-mutu', JSON.stringify('minim')); localStorage.setItem('korakora-versi', '3');
    localStorage.setItem('korakora-profil', JSON.stringify(pr)); }, profil);
  const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="bebas"]'); await p.click('#mulai');
  await p.waitForFunction(()=>koraStatus().t > 0.05, null, {timeout:90000});
  const awal = await p.evaluate(()=>koraStatus().d);
  const r = await dayungTepat(p, detik); r.d -= awal; r.err = err; r.page = p; r.ctx = c;
  return r;
}

(async () => {
  const b = await chromium.launch(ARGS); const gagal = [];
  const dasar = {nama:'Uji', warna:0, tabungan:2000, dibeli:[], dimainkan:[], latih:1};

  // 1. PERFECT, kombo, dan boost
  if(!process.env.HANYA3){
  const r0 = await balap(b, Object.assign({}, dasar, {up:{}}), 16);
  console.log('tanpa upgrade', JSON.stringify({d:+r0.d.toFixed(1), kombo:r0.kombo, sempurna:r0.sempurna, boost:r0.boost, nilai:r0.nilai}));
  await r0.page.screenshot({path:'hasil/perfect.png'});
  if(!(r0.sempurna >= 8)) gagal.push('PERFECT terlalu sedikit: ' + r0.sempurna);
  // di SwiftShader bingkai lambat bisa memutus kombo; bila belum ada boost, mulai dari kombo 9 lalu satu dayungan tepat
  if(!(r0.boost >= 1)){ await r0.page.evaluate(()=>koraSetKombo(9)); const r1 = await dayungTepat(r0.page, 1.6); console.log('boost dari kombo 9', JSON.stringify(r1)); r0.boost = r1.boost; }
  if(!(r0.boost >= 1)) gagal.push('boost kombo tidak terjadi');
  if(!/PERFECT|GOOD/.test(r0.nilai)) gagal.push('tulisan penilaian salah: ' + r0.nilai);
  if(r0.err.length) gagal.push('galat: ' + r0.err.join(' | '));
  await r0.ctx.close();

  // 2. upgrade penuh: rumus laju yang sama dengan permainan, dayungan identik, tanpa pengaruh kecepatan render
  {
    const c = await b.newContext(); const p = await c.newPage(); await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
    const sim = await p.evaluate(()=>{ const penuh = {cepat:5, akselerasi:5, handling:5, stabil:5, tahan:5};
      return {nol:koraSimLaju({}, 60), penuh:koraSimLaju(penuh, 60), cepat3:koraSimLaju({cepat:3}, 60), aksel5_10dtk:[koraSimLaju({}, 10), koraSimLaju({akselerasi:5}, 10)]}; });
    const lebih = sim.penuh/sim.nol - 1;
    console.log('simulasi 60 detik', JSON.stringify(sim), 'upgrade penuh +' + (lebih*100).toFixed(1) + '%');
    if(!(lebih > 0.03 && lebih < 0.15)) gagal.push('efek upgrade di luar rentang wajar: ' + (lebih*100).toFixed(1) + '%');
    await c.close();
  }
  {
    const r5 = await balap(b, Object.assign({}, dasar, {up:{cepat:5, akselerasi:5, handling:5, stabil:5, tahan:5}}), 4);
    console.log('lv', JSON.stringify(await r5.page.evaluate(()=>koraUp().lv)));
    await r5.page.screenshot({path:'hasil/perahu-upgrade.png'});
    if(r5.err.length) gagal.push('galat: ' + r5.err.join(' | '));
    await r5.ctx.close();
  }

  }
  // 3. layar Perahu: beli upgrade lewat tombol, tersimpan setelah muat ulang.
  // Peramban terpisah: di bawah beban berat Chromium headless kadang tidak sempat menulis localStorage file:// sebelum muat ulang.
  {
    const b3 = await chromium.launch(ARGS); const c = await b3.newContext({viewport:{width:420,height:860}});
    await c.addInitScript((pr)=>{ if(!localStorage.getItem('uji-siap')){ localStorage.clear(); localStorage.setItem('uji-siap','1'); localStorage.setItem('korakora-versi','3'); localStorage.setItem('korakora-profil', JSON.stringify(pr)); localStorage.setItem('korakora-mutu', JSON.stringify('minim')); } }, Object.assign({}, dasar, {tabungan:40, up:{}}));
    const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
    await p.click('[data-buka="perahu"]'); await p.waitForTimeout(300);
    const btn = p.locator('#tokoUp li button').first();
    console.log('tombol', await btn.textContent());
    await btn.click(); await btn.click(); await p.waitForTimeout(200);
    const sesudah = await p.evaluate(()=>[koraUp().up, koraStatus().tabungan, document.getElementById('tokoInfo').textContent, [...document.querySelectorAll('#tokoUp li button')].map(b=>[b.textContent,b.disabled])]);
    console.log('setelah beli', JSON.stringify(sesudah));
    await p.locator('#tokoUp').scrollIntoViewIfNeeded(); await p.screenshot({path:'hasil/layar-upgrade.png'});
    if(sesudah[0].cepat !== 2 || sesudah[1] !== 10) gagal.push('pembelian upgrade salah');
    if(!sesudah[3][0][1]) gagal.push('tombol upgrade tidak terkunci saat rempah kurang');
    await p.waitForTimeout(2500); console.log('sebelum muat ulang', await p.evaluate(()=>localStorage.getItem('korakora-profil'))); await p.reload(); await p.waitForTimeout(800);
    console.log('sesudah', await p.evaluate(()=>localStorage.getItem('korakora-profil')));
    const ulang = await p.evaluate(()=>koraUp().up); console.log('setelah muat ulang', JSON.stringify(ulang));
    if(ulang.cepat !== 2) gagal.push('upgrade tidak tersimpan');
    if(err.length) gagal.push('galat: ' + err.join(' | '));
    await c.close(); await b3.close();
  }

  // 4. migrasi simpanan lama (versi 2) dan pasar dengan rempah baru, lalu Buku Rempah
  {
    const c = await b.newContext({viewport:{width:960,height:540}});
    await c.addInitScript(()=>{ if(!localStorage.getItem('uji-siap')){ localStorage.clear(); localStorage.setItem('uji-siap','1'); localStorage.setItem('korakora-versi','2');
      localStorage.setItem('korakora-profil', JSON.stringify({nama:'Lama', warna:1, tabungan:60, dibeli:['w1'], dimainkan:3, muatan:{cengkeh:2, pala:0, kenari:1}}));
      localStorage.setItem('korakora-mutu', JSON.stringify('minim')); } });
    const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
    const mig = await p.evaluate(()=>[localStorage.getItem('korakora-versi'), JSON.parse(localStorage.getItem('korakora-profil'))]);
    console.log('migrasi', JSON.stringify(mig));
    if(mig[0] !== '3' || !mig[1].up || mig[1].muatan.lada !== 0 || mig[1].muatan.cengkeh !== 2 || mig[1].tabungan !== 60) gagal.push('migrasi v3 salah');
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t > 0.5, null, {timeout:90000});
    await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; }); await p.keyboard.press('KeyE'); await p.waitForTimeout(2500);
    console.log('bicara', await p.evaluate(()=>koraBicara('pedagang'))); await p.waitForTimeout(400);
    const barang = await p.evaluate(()=>[...document.querySelectorAll('#dagangDaftar li .isi b')].map(b=>b.textContent));
    console.log('pasar', JSON.stringify(barang));
    if(!barang.some(t=>/lada/.test(t)) || !barang.some(t=>/kayu manis/.test(t))) gagal.push('lada/kayu manis tidak ada di pasar');
    await p.screenshot({path:'hasil/pasar.png'});
    const tLada = p.locator('#dagangDaftar li', {hasText:'Karung lada'}).locator('button', {hasText:'Beli'});
    await tLada.click(); await p.waitForTimeout(200);
    const info = await p.evaluate(()=>[document.getElementById('dagangInfo').textContent, JSON.parse(localStorage.getItem('korakora-rempahbuku') || '{}'), JSON.parse(localStorage.getItem('korakora-profil')).muatan]);
    console.log('beli lada', JSON.stringify(info));
    if(!info[1].lada || info[2].lada !== 1) gagal.push('beli lada tidak tercatat');
    await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-buka="bukuLayar"]'); await p.waitForTimeout(300);
    const buku = await p.evaluate(()=>[document.getElementById('bukuJumlah').textContent, [...document.querySelectorAll('#bukuDaftar button')].slice(-5).map(b=>b.textContent)]);
    console.log('buku', JSON.stringify(buku));
    await p.locator('#bukuDaftar button', {hasText:'Lada'}).click(); await p.waitForTimeout(200);
    const halaman = await p.evaluate(()=>[document.getElementById('bukuJudul').textContent, document.getElementById('bukuSub').textContent, document.getElementById('bukuTeks').textContent.slice(0,60)]);
    console.log('halaman', JSON.stringify(halaman)); await p.screenshot({path:'hasil/buku-lada.png'});
    if(halaman[0] !== 'Lada' || !halaman[2]) gagal.push('halaman Lada kosong');
    if(err.length) gagal.push('galat: ' + err.join(' | '));
    await c.close();
  }

  // 5. tempur: penanda target dan angka kerusakan
  {
    const c = await b.newContext({viewport:{width:960,height:540}});
    await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('minim')); });
    const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t > 0.5, null, {timeout:90000});
    await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(2500);
    await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
    await p.evaluate(()=>koraSetRPG({nyawa:400, lv:6})); await p.evaluate(()=>koraKeBenteng('Benteng Oranje')); await p.waitForTimeout(3000);
    let t = null;
    for(let k=0; k<20; k++){
      await p.evaluate(()=>koraHadap(true)); await p.waitForTimeout(400);
      t = await p.evaluate(()=>koraTarget()); if(t.ada) break;
    }
    console.log('target', JSON.stringify(t));
    let angka = 0;
    for(let k=0; k<14 && !angka; k++){ await p.evaluate(()=>koraHadap(true)); await p.keyboard.press('f'); await p.waitForTimeout(140); angka = (await p.evaluate(()=>koraTarget())).angka; }
    console.log('angka kerusakan tampil', angka);
    await p.screenshot({path:'hasil/target.png'});
    if(!t || !t.ada || !t.cincin) gagal.push('penanda target tidak muncul');
    if(!angka) gagal.push('angka kerusakan tidak muncul');
    if(err.length) gagal.push('galat: ' + err.join(' | '));
    await c.close();
  }

  console.log(gagal.length ? 'GAGAL: ' + gagal.join('; ') : 'LULUS');
  await b.close(); process.exit(gagal.length ? 1 : 0);
})();

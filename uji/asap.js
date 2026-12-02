const { GAME, BERKAS } = require('./alamat');
/* uji asap: tekan semua tombol, semua peta, semua mode, ganti ukuran layar dan grafik; catat semua error */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:800,height:450}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); });
  const p = await c.newPage(); const err=[];
  p.on('pageerror',e=>err.push('PAGE ' + e.message + ' ' + (e.stack||'').split('\n')[1]));
  p.on('console',m=>{ if(m.type()==='error' && !/ERR_TUNNEL|Failed to load resource/.test(m.text())) err.push('CON ' + m.text()); });
  const langkah = async (nama, fn) => { const n = err.length; try { await fn(); } catch(e){ err.push('UJI ' + nama + ': ' + e.message.split('\n')[0]); } if(err.length > n) console.log('!!', nama, err.slice(n)); else console.log('ok', nama); };
  const tunggu = (ms) => p.waitForTimeout(ms);
  const main = async () => p.waitForFunction(()=>koraStatus().mode==='main' && koraStatus().t>0.3, null, {timeout:60000});
  const keMenu = async () => { await p.evaluate(()=>{ document.getElementById('jeda').click(); }); await tunggu(100); await p.evaluate(()=>document.querySelector('#rehat .kemenu').click()); await tunggu(200); };
  await p.goto(GAME + '#uji'); await tunggu(800);
  for (const pt of ['laut','sungai','terjun','puncak','tolire','sulamadaha','tidore','jailolo']) {
    await langkah('peta ' + pt, async () => {
      await p.click('[data-m="bebas"]'); await p.click(`.peta [data-p="${pt}"], .peta button[data-peta="${pt}"]`).catch(async()=>{ await p.evaluate(pt=>{ const bt=[...document.querySelectorAll('.peta button')].find(x=>x.outerHTML.includes(pt)); bt.click(); }, pt); });
      await p.click('#mulai'); await main();
      for(let i=0;i<4;i++){ await p.keyboard.press('Space'); await tunggu(300); }
      await p.keyboard.down('ArrowLeft'); await tunggu(300); await p.keyboard.up('ArrowLeft');
      await p.evaluate(()=>koraLoncat(250)); await tunggu(500);
      await p.evaluate(()=>koraLoncat(499.5, 300)); await p.keyboard.press('Space');
      await p.waitForFunction(()=>koraStatus().mode==='hasil', null, {timeout:30000});
      await p.evaluate(()=>document.querySelector('#hasil .kemenu').click()); await tunggu(200);
    });
  }
  await langkah('jeda saat hitung mundur', async () => { await p.click('[data-m="bebas"]'); await p.click('#mulai'); await tunggu(200); await p.click('#jeda'); await tunggu(300); await p.click('#lanjut'); await main(); await keMenu(); });
  await langkah('ganti grafik saat balapan', async () => { await p.click('#mulai'); await main(); await p.click('#jeda'); await p.click('#rehat [data-buka="setelan"]'); for(const g of ['tinggi','hemat','minim','ringan']){ await p.click('#pilihGrafik [data-g="'+g+'"]'); await tunggu(200); } await p.click('#setelan .utama.tutup'); await tunggu(200); console.log('   setelah setelan:', await p.evaluate(()=>[koraStatus().layar, koraStatus().mode])); await p.click('#lanjut'); await main(); await keMenu(); });
  await langkah('ubah ukuran layar', async () => { await p.click('#mulai'); await main(); for (const v of [[360,640],[1280,720],[640,360],[800,450]]) { await p.setViewportSize({width:v[0],height:v[1]}); await tunggu(300); } await keMenu(); });
  await langkah('berdua', async () => { await p.click('[data-m="duo"]'); await p.click('#mulai'); await main(); await p.keyboard.press('KeyA'); await p.keyboard.press('KeyL'); await tunggu(400); await keMenu(); });
  await langkah('kejuaraan', async () => { await p.click('[data-m="juara"]'); await p.click('#mulai'); await tunggu(300); await p.click('#berangkat'); await main(); await p.evaluate(()=>koraLoncat(499.5, 300)); await p.keyboard.press('Space'); await p.waitForFunction(()=>koraStatus().mode==='hasil', null, {timeout:30000}); await p.evaluate(()=>document.querySelector('#hasil .kemenu').click()); await tunggu(200); });
  await langkah('misi', async () => { await p.click('[data-m="misi"]'); await p.click('#mulai'); await tunggu(300); await p.click('#berangkat'); await main(); await keMenu(); });
  await langkah('layar menu', async () => { await p.click('[data-m="bebas"]'); for (const l of ['perahu','lencana','setelan','cara']) { await p.click(`#menu [data-buka="${l}"]`); await tunggu(250); await p.evaluate(l=>{ const s=document.getElementById(l); (s.querySelector('.kembali')||s.querySelector('.tutup')||s.querySelector('.kemenu')).click(); }, l); await tunggu(150); } });
  await langkah('toko', async () => { await p.click('#menu [data-buka="perahu"]'); const n = await p.$$eval('#perahu button.warna, #perahu .toko button', x=>x.length); for(let i=0;i<n;i++){ await p.evaluate(i=>[...document.querySelectorAll('#perahu button.warna, #perahu .toko button')][i].click(), i); await tunggu(60); } await p.evaluate(()=>{ const s=document.getElementById('perahu'); (s.querySelector('.kembali')||s.querySelector('.tutup')||s.querySelector('.kemenu')).click(); }); });
  await langkah('jelajah lengkap', async () => {
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await main();
    for(let i=0;i<5;i++){ await p.keyboard.press('Space'); await tunggu(350); }
    await p.keyboard.press('KeyH'); await p.keyboard.press('KeyM'); await tunggu(300); await p.keyboard.press('KeyM'); await tunggu(300);
    for (const id of ['makian','dodola','bacan','gamalama','maitara','sofifi']) { await p.evaluate(id=>koraPindah(id), id); await tunggu(700); }
    await p.setViewportSize({width:360,height:640}); await tunggu(400); await p.setViewportSize({width:800,height:450});
    await p.click('#jeda'); await p.click('#rehat [data-buka="setelan"]'); await p.click('#pilihGrafik [data-g="minim"]'); await tunggu(300); await p.click('#pilihGrafik [data-g="hemat"]'); await tunggu(300);
    await p.evaluate(()=>{ const s=document.getElementById('setelan'); (s.querySelector('.kembali')||s.querySelector('.tutup')||s.querySelector('.kemenu')).click(); }); await tunggu(300);
    console.log('   layar setelah setelan:', await p.evaluate(()=>koraStatus().layar), await p.evaluate(()=>koraStatus().mode));
    if(await p.evaluate(()=>koraStatus().mode) === 'rehat') await p.click('#lanjut');
    await tunggu(500); await keMenu();
    await p.click('[data-m="bebas"]'); await p.click('#mulai'); await main(); await keMenu();
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await main();
    await p.evaluate(()=>koraPindah('tahula')); await tunggu(800); await p.keyboard.press('KeyE'); await tunggu(400);
    if(!(await p.evaluate(()=>koraJelajah().kaki))) throw new Error('tidak bisa turun');
    await p.keyboard.down('KeyW'); await tunggu(1200); await p.keyboard.press('Space'); await p.keyboard.up('KeyW');
    await p.click('#jeda'); await tunggu(200); await p.click('#lanjut'); await tunggu(300);
    await p.keyboard.press('KeyM'); await tunggu(300); await p.click('#tujuanJ button:nth-child(5)'); await tunggu(500);
    if(await p.evaluate(()=>koraJelajah().kaki)) throw new Error('masih berjalan setelah berlayar');
    await p.keyboard.press('KeyE'); await tunggu(300); await keMenu();
    await p.click('[data-m="bebas"]'); await p.click('#mulai'); await main();
    if(await p.isVisible('#stik')) throw new Error('stik muncul di balapan'); await keMenu();
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await main();
    if(await p.evaluate(()=>koraJelajah().kaki)) throw new Error('masih berjalan saat masuk lagi'); await keMenu();
  });
  console.log('\nTOTAL ERROR', err.length); err.forEach(e=>console.log(' -', e));
  await b.close();
})();

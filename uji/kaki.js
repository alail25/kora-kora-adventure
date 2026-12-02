const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const lebar = +process.argv[2] || 800, tinggi = +process.argv[3] || 450;
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:lebar,height:tinggi}, hasTouch:true});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('hemat')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1])); p.on('console',m=>{ if(m.type()==='error' && !/ERR_TUNNEL|Failed to load/.test(m.text())) err.push('CON '+m.text().slice(0,300)); });
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); const t0 = Date.now(); await p.click('#mulai');
  await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000}); console.log('muat ms', Date.now()-t0);
  console.log('awal', JSON.stringify(await p.evaluate(()=>koraJelajah())), JSON.stringify(await p.evaluate(()=>koraUkurJ())));
  await p.screenshot({path:'hasil/k-awal.png'});
  await p.evaluate(()=>koraPindah('oranje')); await p.waitForTimeout(1500);
  console.log('di oranje', JSON.stringify(await p.evaluate(()=>{ const j=koraJelajah(); return [j.aksi, j.lokasi, j.draw, j.segitiga]; })));
  await p.screenshot({path:'hasil/k-perahu.png'});
  await p.click('#aksiJ'); await p.waitForTimeout(800);
  console.log('turun', JSON.stringify(await p.evaluate(()=>koraJelajah().kaki)), await p.isVisible('#stik'), await p.isVisible('#kendali'));
  await p.screenshot({path:'hasil/k-turun.png'});
  await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.screenshot({path:'hasil/k-jalan.png'});
  await p.keyboard.down('ShiftLeft'); await p.waitForTimeout(2500); await p.keyboard.up('ShiftLeft'); await p.keyboard.up('KeyW');
  console.log('setelah jalan', JSON.stringify(await p.evaluate(()=>{ const j=koraJelajah(); return [j.kaki, j.lokasi, j.draw, j.segitiga]; })));
  await p.screenshot({path:'hasil/k-lari.png'});
  // stik sentuh
  const s = await p.evaluate(()=>document.getElementById('stik').getBoundingClientRect().toJSON());
  await p.mouse.move(s.x+s.width/2, s.y+s.height/2); await p.mouse.down(); await p.mouse.move(s.x+s.width, s.y+s.height/2, {steps:4}); await p.waitForTimeout(1500); await p.mouse.up();
  console.log('setelah stik', JSON.stringify(await p.evaluate(()=>koraJelajah().kaki)));
  // kembali ke perahu
  await p.keyboard.press('Space'); 
  await p.evaluate(()=>koraPindah('tahula')); await p.waitForTimeout(1200);
  console.log('pindah saat jalan', JSON.stringify(await p.evaluate(()=>[koraJelajah().kaki, koraJelajah().aksi])), await p.isVisible('#kendali'));
  await p.click('#aksiJ'); await p.waitForTimeout(500);
  console.log('turun lagi', !!(await p.evaluate(()=>koraJelajah().kaki)), await p.evaluate(()=>koraJelajah().aksi));
  await p.click('#aksiJ'); await p.waitForTimeout(500);
  console.log('naik', await p.evaluate(()=>koraJelajah().kaki), await p.isVisible('#kendali'), await p.isVisible('#stik'));
  await p.click('#jeda'); await p.click('#rehat .kemenu'); await p.waitForTimeout(400);
  console.log('menu', await p.isVisible('#stik'), await p.isVisible('#aksiJ'));
  console.log('error', err); await b.close();
})();

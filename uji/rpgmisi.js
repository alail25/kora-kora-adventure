const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
  await p.evaluate(()=>koraMulaiMisiJ('patroli')); await p.waitForTimeout(600);
  console.log('misi', JSON.stringify(await p.evaluate(()=>koraJelajah().misi)));
  await p.evaluate(()=>{ koraKeBenteng('Benteng Oranje'); koraSetRPG({nyawa:400}); }); await p.waitForTimeout(2500);
  console.log('misi', JSON.stringify(await p.evaluate(()=>koraJelajah().misi)));
  for(let i=0;i<60;i++){ const m = await p.evaluate(()=>koraJelajah().misi); if(!m) break; const d = await p.evaluate(()=>koraHadap(true)); if(d===null){ await p.waitForTimeout(800); continue; } await p.keyboard.press('KeyF'); await p.waitForTimeout(250); }
  console.log('misi selesai?', JSON.stringify(await p.evaluate(()=>[koraJelajah().misi, localStorage.getItem('korakora-misiJ')])));
  // kelapa
  await p.evaluate(()=>koraMulaiMisiJ('kelapa')); await p.waitForTimeout(400);
  console.log('kelapa', JSON.stringify(await p.evaluate(()=>koraJelajah().misi.teks)));
  console.log('error', err); await b.close();
})();

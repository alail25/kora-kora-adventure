const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:780,height:360}, hasTouch:true, isMobile:true, deviceScaleFactor:2});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('minim')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.tap('[data-m="jelajah"]'); await p.tap('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500);
  await p.tap('#aksiJ').catch(()=>p.evaluate(()=>document.getElementById('aksiJ').click())); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; });
  await p.screenshot({path:'hasil/hp-rpg.png'});
  await p.tap('#serangJ'); await p.waitForTimeout(200); await p.screenshot({path:'hasil/hp-rpg2.png'});
  console.log('error', err); await b.close();
})();

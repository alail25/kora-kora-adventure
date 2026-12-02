const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('tinggi')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
  console.log('rumah', JSON.stringify(await p.evaluate(()=>koraRumah()))); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; }); await p.screenshot({path:'hasil/rumah-depan.png'});
  await p.mouse.move(480,270); await p.mouse.down(); await p.mouse.move(330,250,{steps:10}); await p.mouse.up(); await p.waitForTimeout(1500);
  await p.screenshot({path:'hasil/rumah-samping.png'});
  console.log('error', err); await b.close();
})();

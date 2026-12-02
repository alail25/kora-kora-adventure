const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('hemat')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(700);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ const k=document.getElementById('kisah'); k && (k.hidden=true); koraPindah('maitara'); koraWaktu(9,'cerah'); });
  await p.waitForTimeout(2500); await p.keyboard.press('KeyE'); await p.waitForTimeout(2500);
  await p.mouse.move(480,270); await p.mouse.down(); await p.mouse.move(250,300,{steps:8}); await p.mouse.up(); await p.waitForTimeout(400);
  await p.keyboard.down('KeyS'); await p.waitForTimeout(1800); await p.keyboard.up('KeyS'); await p.waitForTimeout(1500);
  await p.screenshot({path:'hasil/pantai-1.png'});
  await p.mouse.move(480,270); await p.mouse.down(); await p.mouse.move(700,260,{steps:8}); await p.mouse.up(); await p.waitForTimeout(1500);
  await p.screenshot({path:'hasil/pantai-2.png'});
  console.log('error', err); await b.close();
})();

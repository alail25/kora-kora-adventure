const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}, deviceScaleFactor:2});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('tinggi')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(2500);
  await p.mouse.move(480,270); for(let i=0;i<8;i++){ await p.mouse.wheel(0,-300); await p.waitForTimeout(60); }
  await p.waitForTimeout(800); await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; });
  await p.screenshot({path:'hasil/orang-belakang.png'});
  await p.mouse.down(); await p.mouse.move(80,270,{steps:20}); await p.mouse.up(); await p.waitForTimeout(1500);
  await p.screenshot({path:'hasil/orang-depan.png'});
  await p.mouse.down(); await p.mouse.move(380,270,{steps:10}); await p.mouse.up(); await p.waitForTimeout(800);
  await p.keyboard.down('KeyW'); await p.waitForTimeout(900); await p.screenshot({path:'hasil/orang-jalan.png'});
  await p.keyboard.down('ShiftLeft'); await p.waitForTimeout(900); await p.screenshot({path:'hasil/orang-lari.png'});
  await p.keyboard.up('ShiftLeft'); await p.keyboard.up('KeyW');
  await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.screenshot({path:'hasil/orang-lompat.png'});
  console.log('error', err); await b.close();
})();

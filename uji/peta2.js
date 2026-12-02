const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:640}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(700);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ const k=document.getElementById('kisah'); k && (k.hidden=true); koraPindah('maitara'); });
  await p.waitForTimeout(4000);
  await p.screenshot({path:'hasil/peta2-mini.png', clip:{x:780,y:50,width:180,height:180}});
  await p.click('#bukaPetaJ'); await p.waitForTimeout(3000); await p.screenshot({path:'hasil/peta2-a.png'});
  await p.click('#petaPlus'); await p.click('#petaPlus'); await p.waitForTimeout(3500); await p.screenshot({path:'hasil/peta2-b.png'});
  console.log('error', err); await b.close();
})();

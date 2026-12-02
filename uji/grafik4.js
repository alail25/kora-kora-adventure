const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const err=[];
  for (const g of ['minim','ringan','hemat','tinggi']) {
    const c = await b.newContext({viewport:{width:800,height:450}});
    await c.addInitScript((m)=>{ localStorage.setItem('korakora-mutu', JSON.stringify(m)); localStorage.setItem('korakora-fps','true'); }, g);
    const p = await c.newPage(); p.on('pageerror',e=>err.push(g+': '+e.message));
    await p.goto(GAME + '#uji'); await p.waitForTimeout(700);
    await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
    await p.evaluate(()=>{ const k=document.getElementById('kisah'); k && (k.hidden=true); koraPindah('sulamadaha'); koraWaktu(16.5,'cerah'); });
    await p.waitForTimeout(5000);
    await p.screenshot({path:`hasil/g4-${g}.png`});
    console.log(g, await p.textContent('#fps'));
    await c.close();
  }
  console.log('error', err); await b.close();
})();

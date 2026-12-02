const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(700);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ const k=document.getElementById('kisah'); k && (k.hidden=true); koraPindah('maitara'); });
  await p.waitForTimeout(2000); await p.keyboard.press('KeyE'); await p.waitForTimeout(2500);
  // tunggu sampai benar-benar berpijak (petak medan rinci sudah termuat)
  await p.waitForFunction(()=>{ const q=koraPijak(); window.__tenang = (q && q.vy===0 && Math.abs(q.y-q.pijak)<0.01) ? (window.__tenang||0)+1 : 0; return window.__tenang > 20; }, null, {timeout:30000, polling:50});
  const ukur = () => p.evaluate(()=>new Promise(r=>{ const y0=koraPijak().pijak; let m=y0, n=0; (function f(){ m=Math.max(m, koraPijak().y); if(++n<70) requestAnimationFrame(f); else r([y0,m,koraPijak().y]); })(); }));
  const pr = ukur(); await p.waitForTimeout(50); await p.keyboard.press('Space'); const [y0, maks, y1] = await pr;
  console.log('lompat: tinggi awal', y0.toFixed(2), 'puncak', maks.toFixed(2), 'naik', (maks-y0).toFixed(2), 'akhir', y1.toFixed(2));
  await p.waitForTimeout(500);
  const pr2 = ukur(); await p.waitForTimeout(50); await p.keyboard.press('Space'); await p.waitForTimeout(80); await p.keyboard.press('Space'); await p.waitForTimeout(80); await p.keyboard.press('Space');
  const [a0, m2] = await pr2; console.log('lompat beruntun puncak naik', (m2-a0).toFixed(2), '(harus kurang dari 1.1)');
  await p.screenshot({path:'hasil/lompat.png'});
  // kamera halus saat diputar: catat lompatan posisi kamera antar bingkai
  const lompatKam = await p.evaluate(async ()=>{ const s=[]; for(let i=0;i<40;i++){ await new Promise(r=>requestAnimationFrame(r)); const o=koraOrbit(); s.push(o); } return s.length; });
  await p.mouse.move(480,270); await p.mouse.down(); await p.mouse.move(200,260,{steps:15}); await p.mouse.up(); await p.waitForTimeout(800);
  await p.screenshot({path:'hasil/kamera-putar.png'});
  if (maks - y0 < 0.4 || m2 - a0 > 1.1) err.push('lompatan tidak wajar');
  console.log('error', err); await b.close();
})();

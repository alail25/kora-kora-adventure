const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  for (const vp of [{width:1280,height:720},{width:1366,height:640}]) {
  const c = await b.newContext({viewport:vp});
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + ''); await p.waitForTimeout(1500);
  const r = await p.evaluate(()=>{ const e=document.querySelector('.peta').getBoundingClientRect(); return [e.x,e.y,e.width,e.height]; });
  const sl = ()=>p.evaluate(()=>document.querySelector('.peta').scrollLeft);
  console.log(vp.width, 'awal', await sl(), 'lebar', await p.evaluate(()=>[document.querySelector('.peta').scrollWidth, document.querySelector('.peta').clientWidth]));
  await p.mouse.move(r[0]+r[2]/2, r[1]+r[3]/2); await p.mouse.wheel(0, 300); await p.waitForTimeout(400);
  console.log('roda', await sl());
  await p.mouse.down(); await p.mouse.move(r[0]+r[2]/2-250, r[1]+r[3]/2, {steps:8}); await p.mouse.up(); await p.waitForTimeout(400);
  console.log('seret', await sl(), 'terpilih', await p.evaluate(()=>document.querySelector('.peta [aria-pressed=true]').dataset.p));
  await p.click('.pKiri'); await p.waitForTimeout(700); console.log('panah kiri', await sl());
  await p.click('.pKanan'); await p.waitForTimeout(700); console.log('panah kanan', await sl());
  await p.click('[data-p="tolire"]'); console.log('klik tetap memilih', await p.evaluate(()=>document.querySelector('.peta [aria-pressed=true]').dataset.p));
  await p.screenshot({path:`hasil/menupeta-${vp.width}.png`});
  console.log('error', err); await c.close(); }
  await b.close();
})();

const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const mutu = process.argv[2] || 'tinggi';
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}, hasTouch:true});
  await c.addInitScript((m)=>{ localStorage.setItem('korakora-mutu', JSON.stringify(m)); localStorage.setItem('korakora-fps', 'false'); }, mutu);
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ const k=document.getElementById("kisah"); k && (k.hidden=true); });
  await p.evaluate(()=>koraPindah('oranje')); await p.waitForTimeout(2500);
  const el = await p.evaluate(()=>{ const e=document.elementFromPoint(innerWidth/2, innerHeight*0.4); return e.tagName+'#'+e.id; });
  console.log('di tengah layar', el);
  await p.screenshot({path:'hasil/kam-perahu-0.png'});
  await p.mouse.move(480, 220); await p.mouse.down(); await p.mouse.move(160, 160, {steps:10}); await p.mouse.up(); await p.waitForTimeout(1200);
  console.log('perahu orb', JSON.stringify(await p.evaluate(()=>koraOrbit())));
  await p.screenshot({path:'hasil/kam-perahu-1.png'});
  await p.click('#aksiJ'); await p.waitForTimeout(1500);
  await p.evaluate(()=>koraRumah()); await p.waitForTimeout(4000);
  await p.screenshot({path:'hasil/kam-kaki-0.png'});
  for (const [i, dx, dy] of [[1, 300, 0],[2, 300, -60],[3, -200, 120]]) {
    await p.mouse.move(480, 270); await p.mouse.down(); await p.mouse.move(480-dx, 270+dy, {steps:10}); await p.mouse.up(); await p.waitForTimeout(1500);
    await p.screenshot({path:`hasil/kam-kaki-${i}.png`});
  }
  await p.mouse.move(480, 270); await p.mouse.wheel(0, 500); await p.waitForTimeout(1500); await p.screenshot({path:'hasil/kam-kaki-zoom.png'});
  console.log('kaki orb', JSON.stringify(await p.evaluate(()=>koraOrbit())));
  await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW');
  console.log('jalan masih jalan', JSON.stringify(await p.evaluate(()=>koraJelajah().kaki)));
  console.log('error', err); await b.close();
})();

const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const mutu = process.argv[2] || 'tinggi';
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(m=>{ localStorage.setItem('korakora-mutu', JSON.stringify(m)); }, mutu);
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500); await p.evaluate(()=>koraPutarPerahu(Math.PI));
  for(let i=0;i<20;i++){ await p.keyboard.press('Space'); if(i%5==4) await p.keyboard.press('KeyW'); await p.waitForTimeout(330); }
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; });
  await p.screenshot({path:'hasil/air-'+mutu+'-lurus.png'});
  await p.keyboard.down('KeyA'); for(let i=0;i<6;i++){ await p.keyboard.press('Space'); await p.waitForTimeout(330); } await p.keyboard.up('KeyA');
  await p.screenshot({path:'hasil/air-'+mutu+'-belok.png'}); if(process.env.TANPA) { await p.evaluate(()=>{ koraCiprat.cincin.visible=false; koraCiprat.titik.visible=false; }); await p.waitForTimeout(100); await p.screenshot({path:'hasil/air-tanpa.png'}); }
  await p.mouse.move(480,270); await p.mouse.down(); await p.mouse.move(200,200,{steps:12}); await p.mouse.up(); 
  for(let i=0;i<4;i++){ await p.keyboard.press('Space'); await p.waitForTimeout(330); }
  await p.screenshot({path:'hasil/air-'+mutu+'-samping.png'});
  console.log('status', JSON.stringify(await p.evaluate(()=>({fps:koraStatus().t, v:koraStatus().v}))));
  console.log('error', err); await b.close();
})();

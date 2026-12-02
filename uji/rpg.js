const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('hemat')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message + ' ' + (e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('oranje'); }); await p.waitForTimeout(1500);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
  console.log('awal', JSON.stringify((await p.evaluate(()=>koraRPG())).rpg));
  console.log('benteng', JSON.stringify((await p.evaluate(()=>koraRPG())).benteng));
  console.log('ke benteng', JSON.stringify(await p.evaluate(()=>koraKeBenteng('Benteng Oranje'))));
  await p.waitForTimeout(2500);
  let r = await p.evaluate(()=>koraRPG()); console.log('musuh', r.musuh.length, JSON.stringify(r.musuh.map(m=>m.keadaan)));
  await p.evaluate(()=>koraSetRPG({lv:6, nyawa:500}));
  await p.evaluate(()=>koraHadap(false)); await p.keyboard.down('KeyW'); await p.waitForTimeout(1200); await p.keyboard.up('KeyW');
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; });
  await p.screenshot({path:'hasil/rpg-1.png'});
  let foto = 0;
  for(let i=0;i<60;i++){
    const d = await p.evaluate(()=>koraHadap(true)); if(d === null) break;
    await p.keyboard.press('KeyF'); await p.waitForTimeout(250);
    if(i === 6){ await p.screenshot({path:'hasil/rpg-2.png'}); }
    if(i === 12){ await p.keyboard.down('KeyQ'); await p.waitForTimeout(500); await p.screenshot({path:'hasil/rpg-tangkis.png'}); await p.keyboard.up('KeyQ'); }
  }
  r = await p.evaluate(()=>koraRPG()); console.log('akhir', JSON.stringify(r.rpg), 'musuh', JSON.stringify(r.musuh));
  await p.keyboard.press('Digit1'); await p.waitForTimeout(300); await p.keyboard.press('KeyI'); await p.waitForTimeout(400); await p.screenshot({path:'hasil/rpg-tas.png'}); await p.keyboard.press('KeyI');
  // pingsan
  await p.evaluate(()=>koraSetRPG({nyawa:0.5, lapar:0}));
  for(let i=0;i<30 && !(await p.evaluate(()=>koraRPG().pingsan)); i++) await p.waitForTimeout(500);
  console.log('pingsan?', await p.evaluate(()=>koraRPG().pingsan)); await p.screenshot({path:'hasil/rpg-pingsan.png'});
  await p.waitForTimeout(7000); console.log('sesudah', JSON.stringify(await p.evaluate(()=>[koraRPG().rpg.nyawa, !!koraJelajah().kaki])));
  console.log('error', err); await b.close();
})();

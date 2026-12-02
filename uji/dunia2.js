const { GAME, BERKAS } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('hemat')); localStorage.setItem('korakora-profil', JSON.stringify({tabungan:50, warna:0, nama:'Uji'})); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  await p.evaluate(()=>{ const k=document.getElementById('kisah'); k && (k.hidden=true); });
  await p.evaluate(()=>koraPindah('oranje')); await p.waitForTimeout(1500);
  for (const [jam, cuaca, nama] of [[8,'cerah','pagi'],[17.9,'cerah','senja'],[22,'cerah','malam'],[13,'hujan','hujan'],[15,'badai','badai']]) {
    await p.evaluate(([j,cu])=>koraWaktu(j,cu), [jam,cuaca]); await p.waitForTimeout(1500);
    await p.screenshot({path:`hasil/w-${nama}.png`});
    console.log(nama, await p.textContent('#onlineJ'));
  }
  await p.evaluate(()=>koraWaktu(10,'cerah')); 
  await p.keyboard.press('KeyE'); await p.waitForTimeout(2500);
  const o = await p.evaluate(()=>koraPenduduk());
  console.log('penduduk', JSON.stringify(o));
  await p.screenshot({path:'hasil/w-penduduk.png'});
  // bicara dengan pedagang
  const ok = await p.evaluate(()=>koraBicara('pedagang'));
  await p.waitForTimeout(500); await p.screenshot({path:'hasil/w-dagang.png'});
  console.log('bicara', ok, await p.textContent('#dagangInfo'));
  await p.click('#dagangDaftar li:first-child button:nth-of-type(1)'); await p.waitForTimeout(200);
  console.log('setelah beli', await p.textContent('#dagangInfo'));
  await p.click('#bicaraTutup'); await p.waitForTimeout(300);
  await p.evaluate(()=>koraBicara('tetua')); await p.waitForTimeout(300); console.log('tetua:', (await p.textContent('#bicaraTeks')).slice(0,120));
  await p.click('#bicaraTutup');
  console.log('error', err); await b.close();
})();

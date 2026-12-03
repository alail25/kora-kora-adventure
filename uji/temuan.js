const { GAME } = require('./alamat');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport:{width:960,height:540}});
  await c.addInitScript(()=>{ localStorage.setItem('korakora-mutu', JSON.stringify('ringan')); });
  const p = await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message));
  await p.goto(GAME + '#uji'); await p.waitForTimeout(800);
  console.log('versi', await p.evaluate(()=>localStorage.getItem('korakora-versi')));
  await p.click('[data-m="jelajah"]'); await p.click('#mulai'); await p.waitForFunction(()=>koraStatus().t>0.5, null, {timeout:90000});
  const awal = await p.evaluate(()=>[koraTemu(), koraStatus().tabungan]); console.log('awal', JSON.stringify(awal));
  await p.evaluate(()=>{ document.getElementById('kisah').hidden = true; koraPindah('maitara'); }); await p.waitForTimeout(3500);
  const sesudah = await p.evaluate(()=>[koraTemu(), koraStatus().tabungan, !document.getElementById('temuan').hidden, document.getElementById('temuanNama').textContent]); console.log('sesudah', JSON.stringify(sesudah));
  await p.screenshot({path:'hasil/temuan.png'});
  await p.click('#bukaPetaJ'); await p.waitForTimeout(800);
  const daftar = await p.evaluate(()=>[...document.querySelectorAll('#tujuanJ button')].map(b=>b.textContent));
  console.log('daftar', JSON.stringify(daftar.slice(0, 20)));
  await p.screenshot({path:'hasil/temuan-peta.png'});
  const kunci = await p.$('#tujuanJ button.kunci'); if(kunci){ await kunci.click(); await p.waitForTimeout(300); console.log('kabar', await p.evaluate(()=>document.getElementById('kabar').textContent)); }
  // pemuatan ulang: penemuan tetap
  await p.reload(); await p.waitForTimeout(800); console.log('setelah muat ulang', JSON.stringify(await p.evaluate(()=>JSON.parse(localStorage.getItem('korakora-pulau')))));
  if(!sesudah[0].temu.Maitara || sesudah[1] <= awal[1]) err.push('penemuan tidak tercatat');
  console.log('error', err); await b.close();
})();

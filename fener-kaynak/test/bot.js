const {w,ev,hata,bekle}=require('./ortak')();
const ZOR=process.argv[2]||'hikaye', ADIM=+(process.argv[3]||3000);
w.requestAnimationFrame=f=>{ if(f.name==="kilavuzKare") return 0; try{ f(Date.now()); }catch(e){} return 0; }; w.eval("requestAnimationFrame=window.requestAnimationFrame");
(async()=>{
 ev("localStorage.setItem('fener-tam','1'); AYAR.sinemaGordu=true; AYAR.bildirimSoruldu=true;"); ev(`ayarDegis('dil','tr',true); basla('${ZOR}','halil')`); await bekle(300);
 const t0=Date.now(); let yavas=0, enYavas=0;
 for (let i=0;i<ADIM;i++){
  const t=Date.now();
  try { ev(`(()=>{
   const sy=$('sayfa'); const acik=sy.classList.contains('acik')||KUYRUK.length;
   if (!$('son-ekran').classList.contains('gizli')) { return 'son'; }
   if (sy.classList.contains('acik')) {
     const b=[...sy.querySelectorAll('button')].filter(x=>!x.disabled && x.offsetParent!==undefined);
     const ana=b.filter(x=>!x.classList.contains('kapat'));
     if (KLV && !KLV.bitti) { kilavuzBitir(Math.random()<.7); return; }
     if (ana.length && Math.random()<.85) ana[Math.floor(Math.random()*ana.length)].click(); else kapat();
     return;
   }
   if (KUYRUK.length) { sayfaAc(KUYRUK.shift()); return; }
   const r=Math.random();
   if (r<.55) { const k=yerKartlari(S.yer); yerKart(k[Math.floor(Math.random()*k.length)]); }
   else if (r<.75) haritaAc(); else if (r<.82) uretAc(); else if (r<.86) ggAc(); else if (r<.9) evAc(); else if (r<.93) gorevAc(); else { const k=yerKartlari(S.yer); yerKart(k[0]); }
  })()`); } catch(e) { hata.push('BOT '+e.message.slice(0,200)); }
  if (ev("!$('son-ekran').classList.contains('gizli')")) { console.log('oyun bitti, adım', i, 'gün', ev('S.gun'), ev('JSON.stringify(S.son||"").slice(0,80)')); break; }
  const d=Date.now()-t; if(d>50) yavas++; enYavas=Math.max(enYavas,d);
  if (i%400===0) await bekle(5);
  if (process.env.DBG && i%25===0) console.log(i, ev("S.dk"), ev("$('sayfa').classList.contains('acik')"), ev("($('sayfa').querySelector('h3')||{}).textContent"), ev("$('giris').classList.contains('gizli')"));
 }
 console.log(ZOR,'gün:', ev('S.gun'), 'bölüm', ev('S.bolum'), 'seyir', ev('S.seyir.length'), 'kılavuz', ev('S.kilavuz||0'), 'sis', ev('JSON.stringify(S.sis||null)'), 'atölye', ev('JSON.stringify(S.atolye||{})'), 'mektup', ev('JSON.stringify(S.mektuplar&&S.mektuplar.say||{})'));
 console.log('anahtarlar', ev("Object.entries(S).map(([k,v])=>[k,JSON.stringify(v).length]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x.join(':')).join(' ')"));
 console.log('süre', Date.now()-t0,'ms; >50ms adım:', yavas, 'en yavaş', enYavas,'ms; kayıt boyutu', ev('JSON.stringify(S).length'));
 const u=[...new Set(hata.filter(h=>!/WebGL/.test(h)))]; console.log('HATALAR', u.length); u.slice(0,10).forEach(h=>console.log(' -',h.replace(/\s+/g,' ').slice(0,260)));
 process.exit(0);
})();

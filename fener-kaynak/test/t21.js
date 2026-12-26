const {w,ev,hata,bekle}=require('./ortak')();
const kapatHepsi=async()=>{ for(let i=0;i<8&&ev('sayfaAcikMi()||KUYRUK.length');i++){ ev('KUYRUK.length=0; _kapat16()'); await bekle(250);} };
const sayfa=()=>ev("$('sayfa').classList.contains('acik') ? $('sayfa').textContent.replace(/\\s+/g,' ').slice(0,130) : '(kapalı)'");
(async()=>{
 ev("localStorage.setItem('fener-tam','1')");
 for (const dil of ['tr','en','es']) {
  ev(`AYAR.sinemaGordu=false; ayarDegis('dil','${dil}',true); basla('normal','halil')`); await bekle(400);
  console.log(dil,'sinema:', ev("!!$('sinema')"), ev("$('sinemaAtla').textContent")); ev("$('sinemaAtla').click()"); await bekle(800); console.log(' sinema kapandı:', !ev("!!$('sinema')"), 'gördü', ev('AYAR.sinemaGordu'));
  await kapatHepsi(); ev("S.ist.yakit=0; ciz()"); await bekle(1100); console.log(' parlayan:', ev("(document.querySelector('.rehber-parla')||{}).outerHTML?.slice(0,60)"));
  // dalış (jsdom: canvas yok → otomatik sonuç)
  ev("S.yer='gemi'; S.hava='acik'; S.dk=(S.gun-1)*1440+11*60; S.dalisGun=0"); console.log(' gemi kartları:', ev("yerKartlari('gemi').join(',')"));
  ev("yerKart('dalis')"); const i=ev("EYL.findIndex(e=>e.ozel&&/🤿/.test(e.ad))"); ev(`EYL[${i}].ozel()`); await bekle(900); console.log(' dalış:', sayfa(), 'ist', ev('S.ist.dalis'));
  await kapatHepsi();
  // eski hazine dalışı hâlâ çalışıyor mu
  console.log(' eski dalis():', ev("typeof dalis"), ev("dalisBitir.length"));
  // kaçakçı
  for (const sec of [0,1,2]) { ev("S.kacak=null; S.canta.konserve=5; S.canta.tsu=5; S.olay='kacakci'; olayGoster()"); await bekle(250); ev(`olaySecim(${sec})`); await bekle(250); console.log(' kaçakçı', sec, ev('S.kacak'), ev('N(S.son)').slice(0,60)); await kapatHepsi();
    if (sec!==1){ ev("S.gun=S.kacakGun; S.hava='acik'; dunyaSabah()"); await bekle(300); console.log('   sonuç:', sayfa()); await kapatHepsi(); } }
  // fırtına haftası
  ev("S.fh=null; S.olay='firtinahaftasi'; olayGoster()"); await bekle(250); ev("olaySecim(0)"); await kapatHepsi();
  for (let d=0; d<3; d++){ ev("S.dk=S.gun*1440+6*60; sabah()"); await bekle(200); console.log(' fırtına gün', d+1, 'hava', ev('S.hava'), 'hasar', ev('S.fh.hasar'), 'kalan', ev('S.fh.kalan')); if (d==1){ ev("S.yer='fener'; S.canta.kereste=3; S.canta.civi=6; yerKart('hasar')"); const j=ev("EYL.findIndex(e=>!e.bilgi&&e.kosul)"); ev(`EYL[${j}].fn()`); } await kapatHepsi(); }
  console.log(' fırtına bitti:', ev('S.fh.bitti'), 'hasar', ev('S.fh.hasar'));
  // şenlik
  ev("S.olay='senlik'; olayGoster()"); await bekle(250); ev("olaySecim(2)"); await bekle(200); console.log(' şenlik:', ev('N(S.son)').slice(0,70)); await kapatHepsi();
  // ışıkla balık
  ev("S.yer='fener'; S.dk=(S.gun-1)*1440+22*60; S.lamba.acik=true; S.canta.olta=1; S.isikBalik=0; yerKart('lamba')"); const b=ev("EYL.findIndex(e=>/🎣/.test(e.ad))"); console.log(' ışıkla balık var:', b>=0); if(b>=0){ ev(`EYL[${b}].fn()`); console.log('  ', ev('N(S.son)').slice(0,70)); }
  await kapatHepsi();
  // ayarlar
  ev("ayarAc()"); console.log(' ayar:', ev("[...$('sayfa').querySelectorAll('button.eylem')].slice(0,6).map(b=>b.textContent.replace(/\\s+/g,' ').trim().slice(0,22)).join(' | ')"));
  ev("fotoAc()"); await bekle(200); console.log(' foto (jsdom 3B yok):', ev("document.body.classList.contains('fotomod')")); await kapatHepsi();
 }
 // kış etkinliği (tarih taklidi)
 ev("kisEtkinligi=()=>true; AYAR.kisHediye=null"); await kapatHepsi(); await bekle(3800); console.log('kış hediyesi:', sayfa()); await kapatHepsi();
 console.log('yılbaşı kartı:', ev("yerKartlari('fener').join(',')").includes('yilbasi'), 'kar:', ev("!!$('karKatman')"));
 // günün denemesi
 ev("meydanBasla()"); await bekle(700); console.log('deneme:', ev('KAYIT'), ev("$('tanitimBant').textContent"), 'karakter', ev('S.karakter'));
 const r1=ev("Math.random()"); console.log(' tohumlu rastgele:', typeof r1);
 await kapatHepsi(); ev("S.gun=4"); await bekle(1800); console.log(' deneme sonu:', sayfa()); ev("_kapat26()"); await bekle(300); console.log(' kapat engelli (açık kalmalı):', ev("$('sayfa').classList.contains('acik')"));
 console.log('HATALAR', hata.length, [...new Set(hata)].slice(0,6));
 process.exit(0);
})();

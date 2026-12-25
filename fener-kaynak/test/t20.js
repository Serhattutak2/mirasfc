const {w,ev,hata,bekle}=require('./ortak')();
const kapatHepsi=async()=>{ for(let i=0;i<8&&ev('sayfaAcikMi()||KUYRUK.length');i++){ ev('KUYRUK.length=0; _kapat16()'); await bekle(250);} };
(async()=>{
 ev("localStorage.setItem('fener-tam','1')");
 for (const dil of ['tr','en','es']) {
  ev(`ayarDegis('dil','${dil}',true); basla('normal','halil')`); await bekle(500); await kapatHepsi();
  // 1 sade liste
  ev("yerKart('lamba')"); console.log(dil,'kilitli grup:', ev("!!$('sayfa').querySelector('details.kilitli-grup')"), ev("$('sayfa').querySelector('summary')&&$('sayfa').querySelector('summary').textContent"), '| atölye düğmesi:', ev("[...$('sayfa').querySelectorAll('button.eylem')].some(b=>/🛠️/.test(b.textContent))"));
  await kapatHepsi();
  // 2 sabah raporu
  ev("S.dk=(S.gun)*1440+6*60; sabah()"); await bekle(300); console.log(' rapor:', ev("$('sayfa').textContent.replace(/\\s+/g,' ').slice(0,150)"));
  await kapatHepsi();
  // 3 haftalık
  ev("ggAc()"); console.log(' hafta:', ev("$('sayfa').querySelector('.hafta-panel').textContent.replace(/\\s+/g,' ').slice(0,160)"));
  await kapatHepsi();
  ev("const h=haftaKur(); h.hedef.forEach(g=>g.bas=-999); haftaKontrol()"); await bekle(300); console.log(' hafta ödül:', ev("$('sayfa').textContent.replace(/\\s+/g,' ').slice(0,60)"), ev('S.hafta.alindi'));
  await kapatHepsi();
  // 4 ilk kılavuz
  ev("S.ilkKilavuz=false; S.gun=1; S.lamba.acik=true"); console.log(' ilk gece olayı:', ev('geceOlayi()'));
  ev("S.olay='ilkkilavuz'; olayGoster()"); await bekle(300); console.log('  ', ev("$('sayfa').textContent.replace(/\\s+/g,' ').slice(0,90)"));
  await kapatHepsi();
  // 5 sinyal zinciri
  ev("S.sis=null; S.gun=10; S.geceHava='sis'; S.kilavuzGun=0; S.gemiGecer=false; S.ilkKilavuz=true");
  for (let k=1;k<=3;k++){ const ol=ev("(()=>{let o=null; for(let t=0;t<30&&!(o&&o.startsWith('sinyal'));t++){ o=geceOlayi(); } return o})()"); ev(`S.olay='${'sinyal'}'+${k}; olayGoster()`); await bekle(250); ev("olaySecim(0)"); await bekle(250); console.log(' sinyal',k,'olay:',ol,'aşama', ev('S.sis.asama')); ev("S.gun+=2"); await kapatHepsi(); }
  console.log(' sis adası haritada:', ev("S.adalar.includes('sisadasi')"), ev("ISSIZ_ADALAR.some(a=>a.id==='sisadasi')"));
  ev("Object.assign(S.canta,{konserve:10,tsu:10}); S.hava='acik'; S.yarin='acik'; seferAc()"); console.log(' harita:', ev("$('sayfa').textContent.includes('Sis')||$('sayfa').textContent.includes('Fog')||$('sayfa').textContent.includes('Niebla')"));
  await kapatHepsi();
  for (let k=0;k<3;k++){ ev("S.varisKesif=false; varisAc('ada:sisadasi',[])"); const i=ev("EYL.findIndex(e=>!e.bilgi&&(e.kosul===undefined||e.kosul)&&!/⛵/.test(e.ad))"); if(k==2) ev("S.canta.ilac=1"); const i2=ev("EYL.findIndex(e=>!e.bilgi&&(e.kosul===undefined||e.kosul)&&!/⛵/.test(e.ad))"); ev(`EYL[${i2}].ozel()`); await bekle(200); console.log('  ziyaret',k+1, ev('S.sis.ziyaret'), 'venedik', ev('!!S.lamba.venedik'), 'bitti', ev('!!S.sis.bitti')); }
  ev("const e=EYL.find(e=>/⛵/.test(e.ad)); e.ozel()"); await bekle(400); await kapatHepsi();
  // 6 atölye
  ev("Object.assign(S.canta,{demir:20,bakirtel:20,civi:20,yag:5,ayna:9,pcam:5,recine:5,kereste:10,kirec:5}); S.dk=(S.gun-1)*1440+10*60; atolyeAc()");
  for (let k=0;k<5;k++){ const i=ev("EYL.findIndex(e=>e.kosul)"); if(i<0) break; ev(`EYL[${i}].fn()`); ev('kapat(); atolyeAc()'); }
  console.log(' atölye:', ev("JSON.stringify(Object.keys(S.atolye))"), 'verim', ev('lambaVerim()'));
  await kapatHepsi();
  // 7 mektup
  ev("mektupAc()"); let i=ev("EYL.findIndex(e=>!e.bilgi&&e.kosul)"); ev(`EYL[${i}].fn()`); console.log(' yolda:', ev("JSON.stringify(S.mektuplar.yolda)"));
  await kapatHepsi(); ev("S.gun+=3; S.hava='acik'; dunyaSabah()"); await bekle(300); console.log(' mektup geldi:', ev("$('sayfa').textContent.replace(/\\s+/g,' ').slice(0,140)"));
  await kapatHepsi();
  ev("yerKart('yatak')"); console.log(' yatakta mektup düğmesi:', ev("[...$('sayfa').querySelectorAll('button.eylem')].some(b=>/✉️/.test(b.textContent))")); await kapatHepsi();
  // 8 miras
  ev("bitir('bekci')"); await bekle(200); console.log(' miras panel:', ev("!!document.querySelector('.miras-sec')")); ev("document.querySelector('.miras-sec button').click()");
  ev("$('son-ekran').classList.add('gizli'); basla('normal','zeynep')"); await bekle(300); console.log(' yeni oyunda gaz:', ev('S.canta.gaz'), 'not:', ev("!!S.mirasNot"), 'miras sayısı', ev('AYAR.miras.say'));
  await bekle(2300); console.log(' not gösterildi:', ev("$('sayfa').textContent.includes('🗝️')||KUYRUK.join('').includes('🗝️')"));
  await kapatHepsi();
 }
 // 9 ücretsiz sınır
 ev("localStorage.removeItem('fener-tam'); basla('normal','halil')"); await bekle(300); await kapatHepsi();
 const t=(b,g)=>{ ev(`S.bolum=${b}; S.gun=${g}`); return ev('tamGerekli()'); };
 console.log('sınır: b2g9',t(2,9),'b2g10',t(2,10),'b1g20',t(1,20),'b1g21',t(1,21));
 ev("localStorage.setItem('fener-tam','1')");
 console.log('HATALAR', hata.length, hata.slice(0,6));
 process.exit(0);
})();

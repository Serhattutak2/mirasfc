const pp=require('/tmp/t/node_modules/puppeteer-core'); const fs=require('fs');
const DIL=process.argv[2]||'tr'; const OUT='/tmp/vid/k_'+DIL; fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars'],headless:'new'});
 const p=await b.newPage(); await p.setViewport({width:443,height:960,deviceScaleFactor:2});
 await p.evaluateOnNewDocument(()=>{ localStorage.clear(); localStorage.setItem('fener-giris',JSON.stringify({son:new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-'+new Date().getDate(),seri:1})); localStorage.setItem('fener-tam','1'); });
 await p.goto('file:///tmp/vid/oyun.html'); await new Promise(r=>setTimeout(r,1500));
 const ev=(js)=>p.evaluate(js);
 await ev(`ayarDegis('dil','${DIL}',true); basla('normal','halil'); window.kk=()=>{KUYRUK.length=0; _kapat16();};`);
 for (let i=0;i<4;i++){ await new Promise(r=>setTimeout(r,500)); await ev('kk()'); }
 await ev("S.gun=14; S.dk=(S.gun-1)*1440+21*60+30; S.hava='acik'; S.geceHava='acik'; S.lamba.acik=true; S.lamba.yakit=8; SAHNE_ANAHTAR=''; ciz();");
 await new Promise(r=>setTimeout(r,1500));
 let n=0; const t0=Date.now(); const log=[];
 const cdp=await p.target().createCDPSession(); await cdp.send('Emulation.setVirtualTimePolicy',{policy:'pause'});
 const adim=(ms)=>new Promise(r=>{ cdp.once('Emulation.virtualTimeBudgetExpired',r); cdp.send('Emulation.setVirtualTimePolicy',{policy:'advance',budget:ms}); });
 const FPS=+(process.env.FPS||15);
 const kare=async(sahne)=>{ await adim(1000/FPS); const f=`${OUT}/${String(n).padStart(4,'0')}.jpg`; await p.screenshot({path:f,type:'jpeg',quality:85}); log.push([n,Date.now()-t0,sahne]); n++; };
 const sure=async(ms,sahne,her)=>{ const k=Math.round(ms/1000*FPS); for(let i=0;i<k;i++){ if(her) await ev(her); await kare(sahne); } };
 // 1 gece fener
 await sure(3500,1);
 // 2 kılavuz
 console.log("önce:", await ev("($('sayfa').querySelector('h3')||{}).textContent+' acik='+sayfaAcikMi()")); for (let d=0; d<8; d++) { const ok=await ev("kk(); S.geceHava='firtina'; S.kilavuzGemi=GEMI_ADLARI[2]; kilavuzBaslat(); if(KLV){ const k=KLV; k.zor=2; k.sure=99; k.kaya=k.kaya.filter(r=>!k.bosluk.some(b=>Math.abs(r.x-b.x)<80 && Math.abs(r.y-b.y)<45)); k.gemi.x=k.bosluk[0].x; k.gemi.y=k.bosluk[0].y-70; window._kb=kilavuzBitir; kilavuzBitir=function(ok,v){ if(ok){ kilavuzBitir=window._kb; return _kb(ok,v);} if(KLV){ KLV.gemi.y=Math.max(10,KLV.gemi.y-30); requestAnimationFrame(kilavuzKare);} }; } JSON.stringify({k:!!KLV, W:KLV&&KLV.W, H:KLV&&KLV.H})"); console.log("deneme", ok); await adim(60); if (await ev("!!(typeof KLV!=='undefined' && KLV)")) break; await adim(400); } console.log("sonra:", await ev("!!KLV"));
 console.log("KLV:", await ev("JSON.stringify({k:!!KLV, mini:AYAR.mini, acik:sayfaAcikMi(), c:!!document.getElementById('klvTuval')})")); await ev("if(false){ const k=KLV; k.zor=2; k.sure=99; k.kaya=k.kaya.filter(r=>!k.bosluk.some(b=>Math.abs(r.x-b.x)<80 && Math.abs(r.y-b.y)<45)); k.gemi.x=k.bosluk[0].x; k.gemi.y=k.bosluk[0].y-70; window._kb=kilavuzBitir; kilavuzBitir=function(ok,v){ if(ok){ kilavuzBitir=window._kb; return _kb(ok,v);} if(KLV){ KLV.gemi.y-=30; requestAnimationFrame(kilavuzKare);} }; }");
 const steer="(()=>{ const k=KLV; if(!k) return; window._sg=(window._sg||0)+1; k.t0=k.son-3000-window._sg*20; const g=k.gemi; const b=k.bosluk.find(b=>b.y>g.y-4); k.hedef = b? {x:b.x,y:b.y+40}:{x:k.liman.x,y:k.liman.y+20}; })()";
 await sure(9000,2,steer);
 await ev("if(window._kb) kilavuzBitir=window._kb; if(KLV){KLV.bitti=true; KLV=null;} kk()"); await adim(400);
 // 3 sinyal
 await ev("S.olay='sinyal1'; olayGoster();"); await sure(4000,3);
 await ev("kk()"); await adim(400);
 // 4 sis adası
 await ev("S.sis={asama:3,ada:true,ziyaret:1,gun:1}; sisAdaKaydet(); varisAc('ada:sisadasi',[]);"); await sure(3500,4);
 await ev("kk()"); await adim(400);
 // 5 atölye
 await ev("S.atolye={duduk:3,reflektor:4}; Object.assign(S.canta,{demir:3,civi:2,yag:1}); S.dk=(S.gun-1)*1440+10*60; SAHNE_ANAHTAR=''; ciz(); atolyeAc();"); await sure(3000,5);
 await ev("kk()"); await adim(400);
 // 6 harita
 await ev("S.adalar=['manastir','keci','sisadasi']; Object.assign(S.canta,{konserve:6,tsu:6}); S.yarin='acik'; seferAc();"); await sure(3500,6);
 fs.writeFileSync(OUT+'/log.json',JSON.stringify(log)); console.log('kare',n,'süre',Date.now()-t0);
 await b.close();
})();

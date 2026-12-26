const {w,ev}=require('./ortak')();
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,p)=> (p==='createLinearGradient'||p==='createRadialGradient')?()=>({addColorStop(){}}):()=>{}, set:()=>true})};
w.requestAnimationFrame=()=>0; w.eval("requestAnimationFrame=window.requestAnimationFrame");
ev("localStorage.setItem('fener-tam','1'); AYAR.sinemaGordu=true; basla('normal','halil'); KUYRUK.length=0; _kapat16();");
ev("var SONUC=null; const _db=dlsBitir; dlsBitir=function(n,b){ SONUC=[n,b]; }");
for (const goz of [0,1]) { let top=0, ok=0, toplam=0;
 for (let t=0;t<50;t++){ ev(`S.canta.gozluk=${goz}; SONUC=null; dalisBaslat(); DLS.t0=0; DLS.son=0;`);
  for (let f=1; f<3000; f++){ const done=ev(`(()=>{ const k=DLS; if(!k) return true; const d=k.d; const s=k.sandik.find(s=>!s.al);
    const kalan=k.hava; const yuk=d.y/95; let h = (!s || kalan < yuk+2.5) ? {x:d.x,y:5} : {x:s.x,y:s.y};
    // köpekbalığından kaç
    if (Math.hypot(d.x-k.kop.x,d.y-k.kop.y)<60 && Math.abs(d.y-k.kop.y)<40) h={x:d.x, y:k.kop.y + (d.y<k.kop.y?-60:60)};
    k.hedef=h; dalisKare(${f}*16.7); return !DLS; })()`); if(done) break; }
  const s=ev('JSON.stringify(SONUC)'); const [n,b]=JSON.parse(s||'[0,true]'); if(!b){ok++; toplam+=n;} }
 console.log('gözlük',goz,'başarılı', ok,'/50', 'ort. sandık', (toplam/Math.max(1,ok)).toFixed(1)); }
process.exit(0);

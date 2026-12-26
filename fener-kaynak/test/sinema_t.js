const {w,ev}=require('./ortak')();
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,p)=> (p==='createLinearGradient'||p==='createRadialGradient')?()=>({addColorStop(){}}):()=>{}, set:()=>true})};
let cb=null; w.requestAnimationFrame=f=>{ if(f.name==='kare') cb=f; return 0; }; w.eval("requestAnimationFrame=window.requestAnimationFrame");
ev("localStorage.setItem('fener-tam','1'); AYAR.sinemaGordu=false; basla('normal','halil')");
let now=1000; const log=[];
for (let i=0;i<60*18;i++){ const f=cb; cb=null; if(!f) break; now+=16.7; f(now); if (i%60===0) log.push(`${(i/60)|0}s: ${ev("$('sinemaYazi').textContent").slice(0,40)} ${ev("!!$('sinemaBasla')")?'[düğme]':''}`); }
console.log(log.join('\n'));
process.exit(0);

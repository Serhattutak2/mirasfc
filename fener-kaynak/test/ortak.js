const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
module.exports=function(){
  const html=fs.readFileSync(__dirname+'/../cikti/index.html','utf8');
  const vc=new VirtualConsole(); const hata=[];
  vc.on('jsdomError',e=>{ if(!/WebGL|getContext|navigation|reload|Not implemented/.test(e.message)) hata.push((e.detail&&e.detail.stack||e.message).slice(0,300))});
  vc.on('error',e=>hata.push(String(e).slice(0,200)));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://fener.test/'});
  const w=dom.window; const ev=c=>w.eval(c);
  w.confirm=()=>true; w.alert=()=>{};
  return {w,ev,hata,bekle:ms=>new Promise(r=>setTimeout(r,ms))};
};

// Takes the app pictures for make_price_video.py: Easy view in a hidden phone-size Edge window, with analytics blocked so it is not counted as a user.
// Usage: node marketing-tools/capture_price_video.mjs <out folder> <words to type> <start of the product name as listed> <tidy name to show>
import {spawn} from 'child_process'; import fs from 'fs';
const S=process.argv[2]; const port=+(process.env.PORT||9377);
const p=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+S+'/edgeprof','--no-first-run','about:blank'],{stdio:'ignore'});
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let t; for(let i=0;i<40&&!t;i++){await sl(300);try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let n=0;const w={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(w[m.id]){w[m.id](m.result||m);delete w[m.id]}};
const c=(method,params={})=>new Promise(r=>{w[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
const ev=async x=>(await c('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result?.value;
const shot=async f=>{const r=await c('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${S}/${f}.png`,Buffer.from(r.data,'base64'))};
await c('Page.enable');await c('Network.enable');
await c('Network.setBlockedURLs',{urls:['*google-analytics.com*','*googletagmanager.com*','*analytics.google.com*','*doubleclick.net*','*formspree*']});
await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2.5,mobile:true});
await c('Page.navigate',{url:'https://www.jerseybasket.je/'});await sl(6000);
await c('Page.navigate',{url:'https://www.jerseybasket.je/?easy'});await sl(3500);
await ev(`[...document.querySelectorAll('input')][0].focus()`); await sl(300); await shot('e00');
const [,,,q,NAME,TIDY]=process.argv;
for(let k=1;k<=q.length;k++){ await c('Input.insertText',{text:q[k-1]}); await sl(k==q.length?1500:500); await shot('e'+String(k).padStart(2,'0')); }

// hide the shop names so viewers have to look it up; tidy the doubled size in the name
const res=await ev(`(()=>{
 const T=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode())T.push(w.currentNode);
 const i0=T.findIndex(t=>t.data.startsWith(${JSON.stringify(NAME)}));let done=0;
 T[i0].data=${JSON.stringify(TIDY)};let end=0;
 for(const t of T.slice(i0+1)){ if(/Add to my list/.test(t.data)){end=t.parentElement.getBoundingClientRect().bottom+18;break}
  if(!/Morrisons|Iceland|Alliance|Co-op|Waitrose|M&S/.test(t.data))continue;
  const s=document.createElement('span');s.innerHTML=t.data.replace(/Morrisons|Iceland|Alliance|Co-op|Waitrose|M&S/g,m=>{done++;return '<span style="filter:blur(9px);display:inline-block">'+m+'</span>'});t.replaceWith(s);}
 return JSON.stringify({done,end,first:T.slice(i0-3,i0+14).map(t=>t.data)})})()`); console.log(res); fs.writeFileSync(S+'/cut.txt',String(JSON.parse(res).end+6)); await sl(400); await shot('final');
await c('Browser.close').catch(()=>{}); await Promise.race([sl(500)]); process.exit(0);

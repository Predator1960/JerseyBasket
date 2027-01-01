// App pictures for make_quiz_video.py: the live app in a hidden phone-size Edge window, its clock set to the time of posting, analytics blocked so it is not counted as a user.
// Usage: node marketing-tools/capture_quiz_video.mjs <out folder> <posting time, e.g. 2027-01-03T10:00:00Z>
import {spawn} from 'child_process'; import fs from 'fs';
const S=process.argv[2], AT=Date.parse(process.argv[3]); const port=+(process.env.PORT||9378);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+S+'/edgeprof','--no-first-run','about:blank'],{stdio:'ignore'});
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
await c('Page.addScriptToEvaluateOnNewDocument',{source:`window.__t=${AT};Date.now=()=>window.__t;`});
await c('Page.navigate',{url:'https://www.jerseybasket.je/'});
await sl(5000);await c('Page.navigate',{url:'https://www.jerseybasket.je/?v'});await sl(3500);   // the welcome screen only shows on a first visit
await ev(`[...document.querySelectorAll('button')].find(x=>x.innerText.trim()=='Skip')?.click()`);await sl(1200);
if(await ev(`document.body.innerText.includes('Help Us Help You')`)){console.log('WELCOME SCREEN STILL OPEN');c('Browser.close').catch(()=>{});await sl(500);process.exit(1)}
const Q=`[...document.querySelectorAll('button')].find(x=>/January Quiz/.test(x.innerText))`;
const box=await ev(`(()=>{const b=${Q};window.scrollBy(0,b.getBoundingClientRect().top-300);const r=b.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`);
fs.writeFileSync(S+'/tile.json',box);
const tick=async(k)=>{await ev(`window.__t=${AT}+${k}*1000`);await sl(1150)};
for(let k=0;k<5;k++){await tick(k);await shot('h'+k);if(!k)console.log(box,await ev(Q+'.innerText'))}
await ev(Q+'.click()');await sl(500);
for(let k=0;k<4;k++){await tick(k+4);await shot('m'+k);if(!k)console.log(await ev(`document.querySelector('[role=dialog]').innerText.slice(0,220)`))}
await shot('final');fs.writeFileSync(S+'/cut.txt','0');   // make_price_video.py expects these two
c('Browser.close').catch(()=>{}); await sl(600); process.exit(0);

import {spawn} from 'node:child_process';import fs from 'node:fs';
const [,, page, outDir, ...stops]=process.argv;
const port=9333+Math.floor(Math.random()*500);
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',[`--remote-debugging-port=${port}`,'--user-data-dir=/tmp/atlas-perf-profile-'+port,'--window-size=1440,900','--no-first-run','--no-default-browser-check','--enable-gpu-rasterization','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let list;for(let i=0;i<50;i++){try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();if(list.find(t=>t.type==='page'))break}catch{}await sleep(200)}
const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result?.result?.value;
await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:810,deviceScaleFactor:1,mobile:false});
const t0=Date.now();await send('Page.navigate',{url:page});
await sleep(500);
await ev(`new Promise(r=>{const c=()=>document.readyState==='complete'?r(1):setTimeout(c,100);c()})`);
const loadMs=Date.now()-t0;
await sleep(3000);
const net=await ev(`JSON.stringify({res:performance.getEntriesByType('resource').length,mb:+(performance.getEntriesByType('resource').reduce((a,e)=>a+(e.encodedBodySize||0),0)/1e6).toFixed(1),visible:document.visibilityState})`);
const fpsJs=`new Promise(r=>{const d=[];let l=performance.now(),t=l;function f(n){d.push(n-l);l=n;if(n-t<2500)requestAnimationFrame(f);else{d.shift();d.sort((a,b)=>a-b);const avg=d.reduce((a,b)=>a+b,0)/d.length;r(JSON.stringify({fps:+(1000/avg).toFixed(1),p95ms:+d[Math.floor(d.length*.95)].toFixed(1),maxms:+d[d.length-1].toFixed(1)}))}}requestAnimationFrame(f)})`;
const rows=[];
for(const s of stops){
 await ev(`location.hash='${s}'`);await sleep(3500);
 const m=JSON.parse(await ev(fpsJs));
 const shot=await send('Page.captureScreenshot',{format:'webp',quality:80});
 fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(`${outDir}/${s}.webp`,Buffer.from(shot.result.data,'base64'));
 rows.push({stop:s,...m});
}
console.log(JSON.stringify({page,loadMs,net:JSON.parse(net),rows},null,1));
await send('Browser.close');chrome.kill();process.exit(0)

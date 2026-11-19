// Offline frame verification for the cinematic-motion-studio Canvas contract.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {startAssetServer} from '/Users/Justin/.codex/skills/cinematic-motion-studio/scripts/lib.mjs';
const base=path.dirname(new URL(import.meta.url).pathname);
const require=createRequire(import.meta.url);
const {chromium}=require(path.join(process.env.STUDIO_NODE_MODULES,'playwright'));
const server=await startAssetServer(path.join(base,'scene'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,chromiumSandbox:true,args:['--force-color-profile=srgb']});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(server.origin+'/index.html');
  await page.waitForFunction(()=>window.__ready===true);
  await fs.mkdir(path.join(base,'outputs'),{recursive:true});
  const times=[1.5,7.5,13.5,19.5,25.5,31.5,37.5,43.5];
  for(let i=0;i<times.length;i++){
    await page.evaluate(t=>window.__seek(t),times[i]);
    await page.screenshot({path:path.join(base,`outputs/chapter-${String(i+1).padStart(2,'0')}.png`)});
  }
  const capture=async t=>{await page.evaluate(t=>window.__seek(t),t);return createHash('sha256').update(await page.screenshot()).digest('hex');};
  const a=await capture(4.8);await capture(33.6);await capture(.2);const b=await capture(4.8);
  if(a!==b)throw Error('Non-deterministic seek');
  const performance=await page.evaluate(()=>{const begin=window.performance.now();for(let i=0;i<90;i++)window.__seek(i*48/90);return(window.performance.now()-begin)/90;});
  if(errors.length)throw Error(errors.join('\n'));
  const report={checkedAt:new Date().toISOString(),deterministic:true,referenceTime:4.8,referenceHash:a,meanCanvasCommandSubmissionMs:performance,timingNote:"Command submission only; excludes GPU completion and is not an FPS benchmark.",samples:times,errors};
  await fs.writeFile(path.join(base,'outputs/canvas-check.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally {await browser.close();await server.close();}

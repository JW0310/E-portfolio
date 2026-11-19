import {elapsedSeconds, phaseLabel, phaseSeconds} from './clock.mjs';

const root=document.querySelector('main');
const sceneNode=document.getElementById('scene'), label=document.getElementById('phase');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const low=matchMedia('(pointer:coarse)').matches;
const debug=new URLSearchParams(location.search).get('debug')==='1';
const stop=943/24;
let scene,request=0,clockTick=0,dirty=true,hidden=false,loading=false,failed=false;
let last;
function schedule(){
  if(document.hidden||hidden)return;
  if(scene){
    clearTimeout(clockTick);clockTick=0;
    if(!request)request=requestAnimationFrame(draw);
  }else if(!clockTick)clockTick=setTimeout(()=>{clockTick=0;draw();},180);
}
function draw(){
  request=0;
  const ambient=elapsedSeconds(), phase=phaseSeconds(ambient);
  const next=phaseLabel(ambient)+' · '+Math.floor(phase)+' s';
  if(label.textContent!==next)label.textContent=next;
  if(scene){
    try{
      if(dirty){
        const w=sceneNode.clientWidth,h=sceneNode.clientHeight;
        if(!w||!h)return;
        scene.resize(w,h,Math.min(devicePixelRatio,1.30,Math.sqrt(1_390_000/(w*h))));
        dirty=false;
      }
      scene.renderAt(stop,ambient);
      if(root.dataset.renderer!=='webgl')root.dataset.renderer='webgl';
      last={ambient,phase};
    }catch(error){console.warn('Atlas : aperçu fixe.',error);failed=true;fallback();}
  }
  schedule();
}
function release(){
  if(!scene)return;
  scene.canvas.removeEventListener('webglcontextlost',fallback);
  scene.canvas.remove();scene.dispose();scene=undefined;
}
function fallback(){
  release();root.dataset.renderer='poster';
  document.getElementById('hint').textContent='Vue fixe · l’horloge continue dans la rue.';
}
async function start(){
  if(scene||loading||failed)return;
  if(reduced.matches||low||navigator.connection?.saveData){fallback();return;}
  loading=true;
  try{
    const {createAtlasScene}=await import('../../motion/atlas-vol/scene/motion.mjs');
    const result=await createAtlasScene({live:true});
    if(hidden||reduced.matches){result.dispose();return;}
    scene=result;dirty=true;
    sceneNode.append(scene.canvas);
    scene.canvas.addEventListener('webglcontextlost',fallback,{once:true});
    document.getElementById('hint').textContent='Le cycle continue dans la rue.';
    schedule();
  }catch(error){console.warn('Atlas : aperçu fixe.',error);failed=true;fallback();}
  finally{loading=false;}
}
new ResizeObserver(()=>{dirty=true;schedule();}).observe(root);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(request);request=0;clearTimeout(clockTick);clockTick=0;}
  else schedule();
});
reduced.addEventListener('change',()=>{
  if(reduced.matches){fallback();schedule();}
  else start();
});
addEventListener('pagehide',e=>{
  hidden=true;cancelAnimationFrame(request);request=0;clearTimeout(clockTick);clockTick=0;
  if(!e.persisted)release();
});
addEventListener('pageshow',()=>{hidden=false;schedule();start();});
if(debug)window.__atlasPreview={snapshot:()=>last};
schedule();
start();

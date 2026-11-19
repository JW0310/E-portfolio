import {elapsedSeconds, looks, phaseLabel, phaseSeconds} from '../projets/clock.mjs';
import {clamp} from '../projets/route.mjs';
import {stops, stopIndex, timelinePosition, destinations} from './plan.mjs';

const $=id=>document.getElementById(id);
const walk=$('parcours'), stage=walk.querySelector('.stage'), container=$('scene'), hot=$('hot');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 4/5)');
const low=matchMedia('(max-width: 760px) and (pointer: coarse)').matches;
const debug=new URLSearchParams(location.search).has('debug');
const stopLinks=new Map([...document.querySelectorAll('[data-stop][href]')].map(l=>[l.dataset.stop,l]));
const lightButtons=[...document.querySelectorAll('[data-light]')];
const posters=new Map();
let scene, loading=false, failed=false, hidden=false, resize=true;
let target=0, progress=0, active=-1, initialized=false, frame=0, previous=0;
let jsMs=0, hotMs=0, posterKey='', lightMode='cycle', override, sample;
const links=new Map();

function scrollDistance(){return Math.max(1,walk.offsetHeight-stage.offsetHeight);}
function readScroll(){target=clamp(-walk.getBoundingClientRect().top/scrollDistance());}
function selectStop(step,animate){
  if(!step)return;
  const hash='#'+step.id;
  if(location.hash!==hash)history.replaceState(history.state,'',hash);
  window.scrollTo({top:walk.offsetTop+step.at*scrollDistance(),behavior:animate?'smooth':'instant'});
  readScroll();
  if(!animate)progress=target;
  schedule();
}
const hashStop=()=>stops.find(s=>'#'+s.id===location.hash);
for(const [i,step] of stops.entries()){
  const link=stopLinks.get(step.id);
  link.style.setProperty('--at',100*i/(stops.length-1)+'%');
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    selectStop(step,Boolean(scene&&!reduced.matches));
  });
}
addEventListener('hashchange',()=>selectStop(hashStop(),false));
function restore(){
  readScroll();
  const nav=performance.getEntriesByType('navigation')[0];
  const step=hashStop();
  if(!initialized&&step&&(!nav||nav.type==='navigate'||!target))selectStop(step,false);
  progress=target; initialized=true;
}
function updateStep(index){
  if(index===active)return;
  active=index;
  const step=stops[index];
  walk.dataset.stop=step.id;
  $('place').textContent=step.place;
  $('step-arrow').textContent=index===stops.length-1?'→':'↓';
  $('hint').textContent=step.hint;
  for(const [id,link] of stopLinks){
    if(id===step.id)link.setAttribute('aria-current','step'); else link.removeAttribute('aria-current');
  }
}
function updatePoster(index, look){
  const mobile=portrait.matches;
  const key=(mobile?'mobile-':'')+stops[index].id+'-'+look;
  if(key===posterKey)return;
  posterKey=key;
  if(!posters.has(key)){
    const img=new Image();
    img.src=new URL('./assets/'+key+'.webp',import.meta.url).href;
    posters.set(key,img.decode().then(()=>img.src).catch(()=>null));
  }
  posters.get(key).then(src=>{
    if(!src||key!==posterKey)return;
    if(mobile)$('poster-mobile').srcset=src; else $('poster').src=src;
  });
}
function chooseLight(key){
  lightMode=key;
  for(const b of lightButtons)b.setAttribute('aria-pressed',String(b.dataset.light===key));
  schedule();
}
for(const b of lightButtons)b.addEventListener('click',()=>chooseLight(b.dataset.light));

function release(){
  if(!scene)return;
  scene.canvas.removeEventListener('webglcontextlost',fallback);
  scene.canvas.remove(); scene.dispose(); scene=undefined;
}
function fallback(){
  failed=true; release();
  walk.dataset.renderer='poster';
  $('mode').textContent='Vue fixe. Les destinations restent accessibles.';
  schedule();
}
async function start(){
  if(scene||loading||failed||hidden||reduced.matches)return;
  if(navigator.connection?.saveData){$('mode').textContent='Économie de données. Vues fixes.';return;}
  loading=true;
  try{
    const {createStation}=await import('./scene.mjs');
    const next=await createStation({low});
    if(hidden||reduced.matches){next.dispose();return;}
    scene=next;
    scene.canvas.setAttribute('aria-hidden','true');
    scene.canvas.addEventListener('webglcontextlost',fallback,{once:true});
    container.append(scene.canvas);
    progress=target; resize=true; schedule();
  }catch(error){
    console.warn('Aperçu en vue fixe',error);
    fallback();
  }finally{loading=false;}
}
function hotspot(item){
  let entry=links.get(item.zone+item.id);
  if(!entry){
    const dest=destinations.find(d=>d.id===item.id);
    const a=document.createElement('a');
    a.href=dest.href; a.dataset.zone=item.zone; a.setAttribute('aria-label',dest.label);
    a.tabIndex=-1;
    const tip=document.createElement('span'); tip.textContent=dest.label; a.append(tip);
    hot.append(a); links.set(item.zone+item.id,a); entry=a;
  }
  return entry;
}
function placeHotspots(p){
  const wanted=scene?scene.hotspots(p):[];
  const seen=new Set();
  for(const item of wanted){
    const a=hotspot(item);
    seen.add(a);
    a.hidden=!item.visible;
    a.style.left=(item.center?item.x:item.x)+'px';
    a.style.top=(item.center?item.y:item.y)+'px';
    a.style.width=Math.max(8,item.w)+'px';
    a.style.height=Math.max(8,item.h)+'px';
  }
  for(const a of links.values())if(!seen.has(a))a.hidden=true;
}
function schedule(){if(!frame&&!hidden&&!document.hidden)frame=requestAnimationFrame(draw);}
function draw(now){
  frame=0;
  const dt=previous?Math.min(.062,(now-previous)/1000):0;
  previous=now;
  const diff=target-progress;
  progress=!scene||reduced.matches||Math.abs(diff)<.00035?target:progress+diff*(1-Math.exp(-11*dt));
  const p=override?.progress??progress;
  updateStep(stopIndex(p));
  $('progress').style.transform='scaleX('+Math.max(.026,timelinePosition(p))+')';
  const ambient=override?.ambient??elapsedSeconds();
  const light=override?.light??looks[lightMode]??ambient;
  const look=lightMode==='nuit'?'nuit':'jour';
  if(scene&&!reduced.matches){
    try{
      if(resize){
        const w=container.clientWidth,h=container.clientHeight;
        if(!w||!h)return;
        scene.resize(w,h,Math.min(devicePixelRatio,low?1:1.5,Math.sqrt((low?520_000:1_700_000)/(w*h))));
        resize=false;
      }
      const t0=performance.now();
      scene.renderAt(p,light,ambient);
      const t1=performance.now();
      placeHotspots(p);
      jsMs=t1-t0; hotMs=performance.now()-t1;
      if(walk.dataset.renderer!=='webgl'){walk.dataset.renderer='webgl';$('mode').textContent='';}
      if(debug)sample={progress:p,ambient,phase:phaseSeconds(light),frameMs:dt*1000,jsMs,hotMs,...scene.snapshot()};
    }catch(error){console.warn('Rendu de la gare interrompu',error);fallback();}
  }
  if(!scene||reduced.matches){
    if(walk.dataset.renderer!=='poster')walk.dataset.renderer='poster';
    updatePoster(stopIndex(p),look);
  }
  const label=walk.dataset.renderer==='webgl'
    ? phaseLabel(light)+(lightMode==='cycle'?' · '+Math.floor(phaseSeconds(light))+' s':' · aperçu')
    : (look==='nuit'?'Nuit':'Jour')+' · vue fixe';
  if($('phase').textContent!==label)$('phase').textContent=label;
  if(scene)schedule();
}
function motionChanged(){
  resize=true; readScroll(); progress=target;
  if(reduced.matches){release();$('mode').textContent='Mouvement réduit. Vues fixes.';}
  else start();
  schedule();
}
addEventListener('scroll',()=>{readScroll();schedule();},{passive:true});
new ResizeObserver(()=>{readScroll();resize=true;schedule();}).observe(stage);
reduced.addEventListener('change',motionChanged);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;}
  else{previous=0;readScroll();schedule();}
});
addEventListener('pagehide',event=>{hidden=true;cancelAnimationFrame(frame);frame=0;if(!event.persisted)release();});
addEventListener('pageshow',()=>{hidden=false;restore();previous=0;start();schedule();});
if(debug)window.__accueil={snapshot:()=>sample,freeze(state){override=state;schedule();},resume(){override=undefined;schedule();}};
restore();
motionChanged();

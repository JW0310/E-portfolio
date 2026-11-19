import {elapsedSeconds, looks, phaseLabel, phaseSeconds} from './clock.mjs';
import {clamp, stops, stopAt} from './route.mjs';
import {createDashboard} from './dashboard.mjs';
import {bindProjectPanel} from './project-panel.mjs';

const $ = id => document.getElementById(id);
const walk=$('parcours'), stage=walk.querySelector('.stage');
const container=$('scene'), poster=$('poster'), posterMobile=$('poster-mobile'), mode=$('mode');
const links=[...document.querySelectorAll('[data-stop]')];
const lightButtons=[...document.querySelectorAll('[data-light]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 4/5)');
const low=matchMedia('(max-width: 760px) and (pointer: coarse)').matches;
const dashboardLink=walk.querySelector('[data-dashboard]');
const projectLink=walk.querySelector('[data-projects]');
const query=new URLSearchParams(location.search);
const debug=query.get('debug')==='1';
const captions={
  arrivee:['Paris · Rue fictive','Défiler pour avancer'],
  vitrine:['Atelier des données','Explorer le tableau de bord'],
  sas:['Sas de l’atelier','Défiler jusqu’au meuble'],
  atelier:['Atelier des données','Choisir un tiroir']
};
const dashboard=createDashboard(), panel=$('dashboard');
const filters=$('dashboard-filters'), categories=$('dashboard-categories'), reset=$('dashboard-reset');
const categoryRows=new Map();
const loadedPosters=new Map();
let scene, loading=false, failed=false, hidden=false, needsResize=true;
let frame=0, previousFrame=0, target=0, progress=0, activeStop='', previousPoster='', initialized=false;
let lightMode='cycle', override, lastSample, down;
let drawerTimer=0, openDrawer=null, selectedProject=null;
const projectPanel=bindProjectPanel(id=>{
  selectedProject=id;
  scene?.selectProject(id);
});

function cancelDrawer(){
  if(!drawerTimer)return;
  clearTimeout(drawerTimer);
  drawerTimer=0;
  openDrawer=null;
  scene?.selectProject(selectedProject);
}

function chooseDrawer(id){
  if(activeStop!=='atelier'){
    projectPanel.open(id,projectLink);
    return;
  }
  cancelDrawer();
  openDrawer=id;
  scene?.selectProject(id);
  drawerTimer=setTimeout(()=>{
    drawerTimer=0;
    openDrawer=null;
    projectPanel.open(id,projectLink);
  },460);
}

function markStop(name,progress){
  if(name!==activeStop){
    activeStop=name;
    walk.dataset.stop=name;
    $('place').textContent=captions[name][0];
    const inside=name==='sas'||name==='atelier';
    dashboardLink.hidden=inside;
    projectLink.hidden=!inside;
    if(name!=='atelier')cancelDrawer();
    for(const a of links){
      if(a.dataset.stop===name)a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    }
  }
  const hint=name==='atelier'&&progress<.89?'Avancer jusqu’au meuble':captions[name][1];
  const arrow=name==='atelier'&&progress>=.89?'→':'↓';
  if($('hint').textContent!==hint)$('hint').textContent=hint;
  if($('step-arrow').textContent!==arrow)$('step-arrow').textContent=arrow;
}
dashboard.subscribe(({status,total,count,selected,groups})=>{
  const ready=status==='ready';
  const max=Math.max(1,...groups.map(g=>g.count));
  for(const group of groups){
    let row=categoryRows.get(group.id);
    if(!row){
      const button=document.createElement('button'), label=document.createElement('span');
      const track=document.createElement('i'), fill=document.createElement('b'), number=document.createElement('strong');
      button.type='button';
      button.dataset.filter=group.id;
      label.textContent=group.label;
      track.setAttribute('aria-hidden','true');
      track.append(fill);
      button.append(label,number,track);
      categories.append(button);
      row={button,fill,number};
      categoryRows.set(group.id,row);
    }
    row.button.setAttribute('aria-pressed',String(selected===group.id));
    row.button.dataset.highlighted=String(selected==='all'||selected===group.id);
    row.button.setAttribute('aria-label',group.label+', '+group.count+(group.count===1?' projet':' projets'));
    row.button.disabled=!ready;
    row.fill.style.width=(100*group.count/max)+'%';
    row.number.textContent=String(group.count);
  }
  reset.setAttribute('aria-pressed',String(selected==='all'));
  reset.disabled=!ready;
  categories.hidden=!ready;
  $('dashboard-count').textContent=ready?String(count):'—';
  $('dashboard-status').textContent=ready
    ? (selected==='all'?(count===1?'projet':'projets'):'sur '+total+' projets')
    : (status==='loading'?'Chargement du portfolio…':'Catalogue indisponible');
});
filters.addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]');
  if(button)dashboard.select(button.dataset.filter);
});
function openDashboard(){
  if(!panel.open)panel.showModal();
}
for(const a of document.querySelectorAll('[data-dashboard]')){
  a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof panel.showModal!=='function')return;
    e.preventDefault();openDashboard();
  });
}
panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
for(const a of document.querySelectorAll('[data-projects]')){
  a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof projectPanel.dialog.showModal!=='function')return;
    e.preventDefault();
    cancelDrawer();
    if(panel.open)panel.close();
    projectPanel.open();
  });
}

function scrollDistance(){return Math.max(1,walk.offsetHeight-stage.offsetHeight);}
function readScroll(){target=clamp(-walk.getBoundingClientRect().top/scrollDistance());}
function goToStop(name,animate){
  window.scrollTo({top:walk.offsetTop+stops[name]*scrollDistance(),behavior:animate?'smooth':'instant'});
  readScroll();
  if(!animate)progress=target;
  schedule();
}
const readHash=()=>location.hash==='#sortie'?'atelier':location.hash.slice(1);
for(const a of links){
  a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const name=a.dataset.stop;
    history.replaceState(history.state,'','#'+name);
    goToStop(name,Boolean(scene&&!reduced.matches));
  });
}
addEventListener('hashchange',()=>{
  const name=readHash();
  if(Object.hasOwn(stops,name))goToStop(name,false);
});
function restorePosition(){
  readScroll();
  const nav=performance.getEntriesByType('navigation')[0];
  const name=readHash();
  if(!initialized&&(!nav||nav.type==='navigate')&&Object.hasOwn(stops,name))goToStop(name,false);
  progress=target;
  initialized=true;
}
function updatePoster(name,look){
  const mobile=portrait.matches;
  const key=(mobile?'mobile-':'')+name+'-'+look;
  if(key===previousPoster)return;
  previousPoster=key;
  let cache=loadedPosters.get(key);
  if(!cache){
    const img=new Image();
    img.src=new URL('assets/'+key+'.webp',import.meta.url).href;
    cache={img, ready:img.decode().catch(()=>false)};
    loadedPosters.set(key,cache);
  }
  cache.ready.then(ready=>{
    if(ready===false||key!==previousPoster)return;
    if(mobile)posterMobile.srcset=cache.img.src;
    else poster.src=cache.img.src;
  });
}
function lightLabel(ambient,light){
  const next=scene&&!reduced.matches
    ? (lightMode==='cycle' ? phaseLabel(ambient)+' · '+Math.floor(phaseSeconds(ambient))+' s' :
      phaseLabel(light)+' · aperçu')
    : ((lightMode==='nuit'?'Nuit':'Jour')+' · vue fixe');
  if($('phase').textContent!==next)$('phase').textContent=next;
}
function chooseLight(key){
  lightMode=key;
  for(const b of lightButtons)b.setAttribute('aria-pressed',String(b.dataset.light===key));
  schedule();
}
for(const b of lightButtons)b.addEventListener('click',()=>chooseLight(b.dataset.light));

function syncSize(){
  const width=container.clientWidth,height=container.clientHeight;
  if(!width||!height)return;
  const budget=low?520_000:1_650_000;
  const ratio=Math.min(devicePixelRatio,low?1:1.5,Math.sqrt(budget/(width*height)));
  scene.resize(width,height,ratio);
  needsResize=false;
}
function release(){
  if(!scene)return;
  cancelDrawer();
  scene.canvas.removeEventListener('webglcontextlost', lost);
  scene.canvas.remove();
  scene.dispose();
  scene=undefined;
}
function lost(){
  failed=true;release();
  walk.dataset.renderer='poster';
  mode.textContent='Aperçu en vues fixes. Les six projets restent accessibles.';
  schedule();
}
function bindCanvas(canvas){
  canvas.addEventListener('webglcontextlost',lost,{once:true});
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,e.pointerId];});
  canvas.addEventListener('pointercancel',()=>{down=undefined;});
  canvas.addEventListener('pointermove',e=>{
    const hit=scene?.hitDashboard(e.clientX,e.clientY);
    const project=scene?.hitProject(e.clientX,e.clientY);
    canvas.style.cursor=hit||project?'pointer':'';
    scene?.hoverDashboard(hit&&hit!=='open'?hit:null);
    scene?.hoverProject(project);
  });
  canvas.addEventListener('pointerleave',()=>{
    scene?.hoverDashboard(null);
    scene?.hoverProject(null);
  });
  canvas.addEventListener('pointerup',e=>{
    if(down&&down[2]===e.pointerId&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<7){
      const hit=scene?.hitDashboard(e.clientX,e.clientY);
      const project=scene?.hitProject(e.clientX,e.clientY);
      if(project==='index')projectPanel.open(null,projectLink);
      else if(project)chooseDrawer(project);
      else if(hit==='open')openDashboard();
      else if(hit)dashboard.select(hit);
    }
    down=undefined;
  });
}
async function start(){
  if(scene||loading||failed||reduced.matches)return;
  if(navigator.connection?.saveData){
    mode.textContent='Économiseur de données : aperçu en vues fixes.';
    return;
  }
  loading=true;
  try{
    const {createStreet}=await import('./scene.mjs');
    const result=await createStreet({low,dashboard,initialProgress:target});
    if(reduced.matches||hidden){result.dispose();return;}
    scene=result;
    scene.selectProject(selectedProject);
    scene.canvas.setAttribute('aria-hidden','true');
    container.append(scene.canvas);
    bindCanvas(scene.canvas);
    needsResize=true;
    previousFrame=0;
    progress=target;
    schedule();
  }catch(error){
    console.warn('Scène indisponible : aperçu en vues fixes.',error);
    lost();
  }finally{loading=false;}
}
function schedule(){
  if(!frame&&!hidden&&!document.hidden)frame=requestAnimationFrame(draw);
}
function draw(now){
  frame=0;
  const dt=previousFrame?Math.min(.065,(now-previousFrame)/1000):0;
  previousFrame=now;
  if(!scene||reduced.matches)progress=target;
  else{
    const diff=target-progress;
    progress=Math.abs(diff)<.0004?target:progress+diff*(1-Math.exp(-13*dt));
  }
  const p=override?.progress??progress, name=stopAt(p);
  if(p<.89&&openDrawer)cancelDrawer();
  markStop(name,p);
  $('progress').style.transform='scaleX('+p+')';
  const ambient=override?.ambient??elapsedSeconds();
  const lighting=override?.light??looks[lightMode]??ambient;
  lightLabel(ambient,lighting);
  if(scene&&!reduced.matches){
    try{
      if(needsResize)syncSize();
      scene.renderAt(p,lighting,ambient,lightMode);
      if(walk.dataset.renderer!=='webgl')walk.dataset.renderer='webgl';
      if(debug)lastSample={progress:p,goal:target,ambient,phase:phaseSeconds(lighting),frameMs:dt*1000,
        ...scene.snapshot()};
    }catch(error){
      console.warn('Rendu de la rue interrompu.',error);
      lost();
    }
  }
  if(!scene||reduced.matches){
    walk.dataset.renderer='poster';
    updatePoster(name,lightMode==='nuit'?'nuit':'jour');
  }
  if(scene)schedule();
}
function onMotion(){
  needsResize=true;
  readScroll();progress=target;
  if(reduced.matches){
    release();
    mode.textContent='Mouvement réduit. Chaque étape est accessible en vue fixe.';
  }else start();
  schedule();
}
addEventListener('scroll',()=>{
  readScroll();
  if(target<.89)cancelDrawer();
  schedule();
},{passive:true});
new ResizeObserver(()=>{readScroll();needsResize=true;schedule();}).observe(stage);
reduced.addEventListener('change',onMotion);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;}
  else {previousFrame=0;readScroll();schedule();}
});
addEventListener('pagehide',e=>{
  hidden=true;cancelAnimationFrame(frame);frame=0;
  cancelDrawer();
  if(!e.persisted)release();
});
addEventListener('pageshow',()=>{
  hidden=false;restorePosition();previousFrame=0;
  if(!scene)start();
  schedule();
});
if(debug)window.__street={
  snapshot:()=>lastSample,
  dashboard:dashboard.snapshot,
  screenPoint:(u,v)=>scene?.screenPoint(u,v),
  projectPoint:(id)=>scene?.projectPoint(id),
  selectProject:(id)=>scene?.selectProject(id),
  freeze:(state)=>{override=state;schedule();},
  resume:()=>{override=undefined;schedule();}
};
restorePosition();
onMotion();

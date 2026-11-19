import {elapsedSeconds, looks, phaseLabel, phaseSeconds} from '../projets/clock.mjs';
import {clamp} from '../projets/route.mjs';
import {stages, stops as route, stopIndex, timelinePosition, phase, streetProgress, storyAt, diveAt, inkAt, peelAt, divePose} from './plan.mjs';
import {createCalqueChapter} from './calque.mjs';
import {source, prepared, groups, total, format} from '../accueil/example.mjs';

const $ = id => document.getElementById(id);
const walk=$('parcours'), stage=walk.querySelector('.stage'), container=$('scene'), cityBox=$('city'), sheet=$('sheet');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio: 4/5)');
const low=matchMedia('(max-width: 760px) and (pointer: coarse)').matches;
const debug=new URLSearchParams(location.search).has('debug');
const stopLinks=new Map([...document.querySelectorAll('[data-stop][href]')].map(link=>[link.dataset.stop,link]));
const lightButtons=[...document.querySelectorAll('[data-light]')];
const dialog=$('lecture');
const posters=new Map();
let scene, atlas, loading=false, failed=false, hidden=false, resize=true, atlasFailed=false, intro=8.5, diveStop=[0,0,0];
let target=0, progress=0, active=-1, initialized=false, frame=0, previous=0;
let posterKey='', lightMode='cycle', override, sample;
let returnFocus, reading=-1;

function create(tag, value) {
  const el=document.createElement(tag);
  if(value!==undefined)el.textContent=value;
  return el;
}

function table(caption, fields, rows, totalRow) {
  const sheet=create('table');
  sheet.append(create('caption',caption));
  const head=sheet.createTHead().insertRow();
  for(const title of fields){
    const field=create('th',title);
    field.scope='col';
    head.append(field);
  }
  const body=sheet.createTBody();
  for(const [key,...values] of rows){
    const row=body.insertRow();
    const label=create('th',key);
    label.scope='row';
    if(key==='D-001')row.dataset.observation='';
    row.append(label);
    for(const value of values)row.append(create('td',value));
  }
  if(totalRow){
    const row=sheet.createTFoot().insertRow();
    for(const value of totalRow)row.append(create('td',value));
  }
  return sheet;
}

function readingData(index) {
  const fields=['Identifiant','Date','Catégorie','Valeur'];
  if(index===0)return table('Extrait de l’export brut',fields,source.slice(0,4).map(row=>
    row.map((value,i)=>i===2?'« '+value+' »':value||'Vide')));
  if(index===1)return table('Sept observations après préparation',fields,prepared.map(({id,date,category,value})=>
    [id,date,category,value===null?'Manquante':format(value)]));
  if(index===2){
    const list=create('dl');
    const {id, date, category, value}=prepared[0];
    const day=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
    for(const [label,entry] of [['Observation',id],['Calendrier',day],['Catégorie',category],['Valeur',format(value)]]){
      list.append(create('dt',label),create('dd',entry));
    }
    return list;
  }
  return table('Somme des valeurs renseignées',['Catégorie','Somme'],groups.map(([label,value])=>
    [label,format(value)]),['Total',format(total)]);
}

const readingButtons=stages.map(({label},index)=>{
  const button=create('button',label);
  button.type='button';
  button.addEventListener('click',()=>{
    selectStop(stages[index],false);
    showReading(index);
  });
  $('detail-stages').append(button);
  return button;
});
function showReading(index){
  if(index===reading)return;
  reading=index;
  const step=stages[index];
  $('detail-title').textContent=step.title;
  $('detail-copy').textContent=step.detail;
  $('detail-data').replaceChildren(readingData(index));
  dialog.querySelector('.detail-next').hidden=index!==stages.length-1;
  for(const [i,button] of readingButtons.entries()){
    if(i===index)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  }
}
for(const link of document.querySelectorAll('[data-read]')){
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||typeof dialog.showModal!=='function')return;
    event.preventDefault();
    returnFocus=link;
    showReading(Math.max(0,stages.findIndex(step=>step.id===route[active].id)));
    dialog.showModal();
    $('detail-title').focus({preventScroll:true});
  });
}
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>returnFocus?.focus({preventScroll:true}));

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
const hashStop=()=>route.find(step=>'#'+step.id===location.hash);
for(const [i,step] of route.entries()){
  const link=stopLinks.get(step.id);
  link.style.setProperty('--at',100*i/(route.length-1)+'%');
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
  progress=target;
  initialized=true;
}

function updateStep(index){
  if(index===active)return;
  active=index;
  const step=route[index];
  walk.dataset.stop=step.id;
  const places={ville:'La Défense · Paris',plongee:'La Défense · Paris',rue:'Rue des Calques · Paris fictif',calques:'Rue des Calques · Paris fictif',entree:'Atelier du Trait'};
  $('place').textContent=places[step.id]??'Atelier du Trait · '+step.label;
  $('read-label').textContent=index<5?'Lire la démarche':'Lire l’étape';
  $('step-arrow').textContent=index===route.length-1?'→':'↓';
  $('hint').textContent=step.hint;
  for(const [id,link] of stopLinks){
    if(id===step.id)link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  }
}

const posterFiles={ville:'../../assets/atlas/frame-0.webp',plongee:'../../assets/atlas/frame-4.webp'};
const own=new Set(['calques']);
function posterUrl(key,id){
  if(posterFiles[id])return new URL(posterFiles[id],import.meta.url).href;
  const base=own.has(id)?'./assets/':'../accueil/assets/';
  return new URL(base+key+'.webp',import.meta.url).href;
}
function updatePoster(index, look){
  const mobile=portrait.matches;
  const id=route[index].id;
  const key=(mobile?'mobile-':'')+id+'-'+look;
  if(key===posterKey)return;
  posterKey=key;
  if(!posters.has(key)){
    const img=new Image();
    img.src=posterUrl(key,id);
    posters.set(key,img.decode().then(()=>img.src).catch(()=>null));
  }
  posters.get(key).then(src=>{
    if(!src||key!==posterKey)return;
    if(mobile)$('poster-mobile').srcset=src;
    else $('poster').src=src;
  });
}

function chooseLight(key){
  lightMode=key;
  for(const button of lightButtons)button.setAttribute('aria-pressed',String(button.dataset.light===key));
  schedule();
}
for(const button of lightButtons)button.addEventListener('click',()=>chooseLight(button.dataset.light));

function release(){
  if(atlas){
    atlas.canvas.removeEventListener('webglcontextlost',atlasLost);
    atlas.canvas.remove();
    atlas.dispose();
    atlas=undefined;
  }
  if(!scene)return;
  scene.canvas.removeEventListener('webglcontextlost',fallback);
  scene.canvas.remove();
  scene.dispose();
  scene=undefined;
}
function atlasLost(){
  atlasFailed=true;
  atlas?.canvas.remove();
  try{atlas?.dispose();}catch{}
  atlas=undefined;
  walk.dataset.atlas='poster';
  schedule();
}
function fallback(){
  failed=true;
  release();
  walk.dataset.renderer='poster';
  $('mode').textContent='Vue fixe. Les quatre étapes restent accessibles.';
  schedule();
}
async function start(){
  if(scene||loading||failed||hidden||reduced.matches)return;
  if(navigator.connection?.saveData){
    $('mode').textContent='Économie de données. Les quatre étapes sont disponibles en vue fixe.';
    return;
  }
  loading=true;
  try{
    const [{createStreet},{createAtlasScene}]=await Promise.all([
      import('../projets/scene.mjs'),
      low?Promise.resolve({}):import('../../motion/atlas-vol/scene/motion.mjs')
    ]);
    if(createAtlasScene&&!atlasFailed){
      try{
        const city=await createAtlasScene({live:true});
        if(hidden||reduced.matches){city.dispose();return;}
        atlas=city;
        intro=city.info.introSeconds;
        diveStop=city.info.stops[0];
        atlas.canvas.setAttribute('aria-hidden','true');
        atlas.canvas.addEventListener('webglcontextlost',atlasLost,{once:true});
        cityBox.append(atlas.canvas);
        walk.dataset.atlas='webgl';
        resize=true;
        schedule();
      }catch(error){
        console.warn('Plongée en vue fixe',error);
        atlasFailed=true;
        walk.dataset.atlas='poster';
      }
    }
    const next=await createStreet({low,chapter:createCalqueChapter()});
    if(hidden||reduced.matches){next.dispose();return;}
    scene=next;
    scene.canvas.setAttribute('aria-hidden','true');
    scene.canvas.addEventListener('webglcontextlost',fallback,{once:true});
    container.append(scene.canvas);
    progress=target;
    resize=true;
    schedule();
  }catch(error){
    console.warn('Aperçu en vue fixe',error);
    fallback();
  }finally{
    loading=false;
  }
}

function schedule(){
  if(!frame&&!hidden&&!document.hidden)frame=requestAnimationFrame(draw);
}
function draw(now){
  frame=0;
  const dt=previous?Math.min(.062,(now-previous)/1000):0;
  previous=now;
  const diff=target-progress;
  progress=!scene||reduced.matches||Math.abs(diff)<.00045?target:progress+diff*(1-Math.exp(-13*dt));
  const S=override?.progress??progress;
  const p=streetProgress(S);
  const current=stopIndex(S);
  updateStep(current);
  $('progress').style.transform='scaleX('+Math.max(.026,timelinePosition(S))+')';
  const ambient=override?.ambient??elapsedSeconds();
  const light=override?.light??looks[lightMode]??ambient;
  const look=lightMode==='nuit'?'nuit':'jour';
  const ink=inkAt(S), peel=peelAt(S), cityOn=S<phase.peelEnd+.004;
  sheet.style.setProperty('--ink',ink.toFixed(3));
  sheet.style.setProperty('--peel',peel.toFixed(3));
  sheet.hidden=!atlas||!cityOn||peel>=1;
  if(atlas&&cityOn&&!reduced.matches){
    try{
      if(resize){
        const width=cityBox.clientWidth,height=cityBox.clientHeight;
        if(width&&height)atlas.resize(width,height,Math.min(devicePixelRatio,1.5,Math.sqrt(2_100_000/(width*height))));
      }
      const dive=diveAt(S);
      atlas.renderAt(storyAt(S,intro),light,dive>0?divePose(dive,diveStop):undefined);
    }catch(error){
      console.warn('Rendu de la ville interrompu',error);
      atlasLost();
    }
  }
  if(scene&&!reduced.matches){
    try{
      if(resize){
        const width=container.clientWidth,height=container.clientHeight;
        if(!width||!height)return;
        scene.resize(width,height,Math.min(devicePixelRatio,low?1:1.5,Math.sqrt((low?520_000:1_650_000)/(width*height))));
        resize=false;
      }
      scene.renderAt(p,light,ambient,lightMode);
      if(walk.dataset.renderer!=='webgl'){
        walk.dataset.renderer='webgl';
        $('mode').textContent='';
      }
      if(debug)sample={progress:p,goal:target,ambient,phase:phaseSeconds(light),frameMs:dt*1000,...scene.snapshot()};
    }catch(error){
      console.warn('Rendu de l’Accueil interrompu',error);
      fallback();
    }
  }
  if(!scene||reduced.matches||(S<phase.peelEnd&&!atlas)){
    updatePoster(current,look);
  }
  if(!scene||reduced.matches){
    if(walk.dataset.renderer!=='poster')walk.dataset.renderer='poster';
  }
  walk.dataset.view=S<phase.peelEnd?'city':'street';
  const label=walk.dataset.renderer==='webgl'
    ? phaseLabel(light)+(lightMode==='cycle'?' · '+Math.floor(phaseSeconds(light))+' s':' · aperçu')
    : (look==='nuit'?'Nuit':'Jour')+' · vue fixe';
  if($('phase').textContent!==label)$('phase').textContent=label;
  if(scene||atlas)schedule();
}

function motionChanged(){
  resize=true;
  readScroll();
  progress=target;
  if(reduced.matches){
    release();
    $('mode').textContent='Mouvement réduit. Les quatre étapes sont disponibles en vue fixe.';
  }else start();
  schedule();
}

addEventListener('scroll',()=>{readScroll();schedule();},{passive:true});
new ResizeObserver(()=>{readScroll();resize=true;schedule();}).observe(stage);
reduced.addEventListener('change',motionChanged);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;}
  else {previous=0;readScroll();schedule();}
});
addEventListener('pagehide',event=>{
  hidden=true;cancelAnimationFrame(frame);frame=0;
  if(!event.persisted)release();
});
addEventListener('pageshow',()=>{
  hidden=false;restore();previous=0;start();schedule();
});
if(debug)window.__accueil={
  snapshot:()=>sample,
  freeze(state){override=state;schedule();},
  resume(){override=undefined;schedule();}
};
restore();
motionChanged();

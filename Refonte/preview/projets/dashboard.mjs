import {loadPortfolio} from './projects.mjs';

const primary = Object.freeze([
  {id:'data', label:'Data & BI'},
  {id:'web', label:'Web'},
  {id:'communication', label:'Communication'}
]);

export function createDashboard(){
  let status='loading', total=0, selected='all', groups=primary.map(group=>({...group,count:0}));
  const listeners=new Set();
  function snapshot(){
    const count=selected==='all'?total:groups.find(group=>group.id===selected)?.count??0;
    return {status, total, selected, count, groups};
  }
  function publish(){
    const state=snapshot();
    for(const update of listeners)update(state);
  }
  async function load(){
    try {
      const {cards}=await loadPortfolio();
      const counts=new Map();
      for(const card of cards){
        const key=card.dataset.category?.trim()||'other';
        counts.set(key,(counts.get(key)||0)+1);
      }
      groups=primary.map(group=>({...group,count:counts.get(group.id)||0}));
      const other=cards.length-groups.reduce((sum,group)=>sum+group.count,0);
      if(other>0)groups.push({id:'other',label:'Autres',count:other});
      total=cards.length;
      status='ready';
    } catch {status='unavailable';}
    publish();
  }
  void load();
  return {
    snapshot,
    select(id){
      if(status!=='ready'||id===selected||(id!=='all'&&!groups.some(group=>group.id===id)))return;
      selected=id;
      publish();
    },
    subscribe(update){
      listeners.add(update);
      update(snapshot());
      return ()=>listeners.delete(update);
    }
  };
}

export const dashboardSize = Object.freeze({width:1280, height:736});
const {width, height}=dashboardSize;
const paper='#f3e8d6', ink='#2f2024', wine='#662e3c', muted='#644c50';
const rule='#d7c0b5', selectedPaper='#e8d6ca';
const reset={id:'all', x:56, y:590, w:327, h:83};

function categoryRegions(groups){
  const space=12;
  const rowHeight=(483-(groups.length-1)*space)/groups.length;
  return groups.map((group,index)=>({
    ...group, x:451, y:190+index*(rowHeight+space), w:773, h:rowHeight
  }));
}

function drawScreen(ctx,state,hovered){
  const {status,total,count,groups,selected}=state;
  const text=(value,x,y,size,weight,color=ink,font='DisplayManrope, sans-serif')=>{
    ctx.fillStyle=color;
    ctx.font=weight+' '+size+'px '+font;
    ctx.fillText(value,x,y);
  };
  const box=({x,y,w,h},fill,stroke)=>{
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,6);
    ctx.fillStyle=fill;
    ctx.fill();
    if(stroke){
      ctx.strokeStyle=stroke;
      ctx.lineWidth=3;
      ctx.stroke();
    }
  };

  ctx.fillStyle=paper;
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle=wine;
  ctx.fillRect(0,0,width,13);
  text('Projets du portfolio',54,102,61,500,wine,'Georgia, serif');
  ctx.fillStyle=rule;
  ctx.fillRect(55,136,1169,3);
  ctx.fillRect(414,190,3,483);

  const ready=status==='ready';
  text(ready?String(count):'—',50,448,267,790,wine);
  const summary=ready
    ? (selected==='all'?(total===1?'projet':'projets'):'sur '+total+' projets')
    : (status==='loading'?'Chargement…':'Données indisponibles');
  text(summary,62,510,35,680,muted);
  if(!ready)return;

  box(reset,selected==='all'||hovered==='all'?selectedPaper:paper,selected==='all'?wine:rule);
  text('Tous les projets',82,643,34,800,wine);
  const max=Math.max(1,...groups.map(group=>group.count));
  for(const row of categoryRegions(groups)){
    const active=row.id===selected;
    const highlighted=active||hovered===row.id;
    box(row,highlighted?selectedPaper:paper,active?wine:rule);
    const baseline=row.y+row.h*.48;
    text(row.label,row.x+32,baseline,43,780);
    ctx.textAlign='right';
    text(String(row.count),row.x+row.w-32,baseline,45,820,wine);
    ctx.textAlign='left';
    const trackWidth=row.w-64;
    const trackY=row.y+row.h*.71;
    ctx.fillStyle='#dfcbc0';
    ctx.fillRect(row.x+32,trackY,trackWidth,11);
    ctx.fillStyle=selected==='all'||active?wine:'#a58d84';
    ctx.fillRect(row.x+32,trackY,trackWidth*row.count/max,11);
  }
}

export function dashboardSurface(m, dashboard){
  let hovered=null;
  const map=m.panel(width,height,ctx=>drawScreen(ctx,dashboard.snapshot(),hovered));
  const surface=m.basic({map,color:0xffffff,toneMapped:false,vertexColors:false},true);
  const ctx=map.image.getContext('2d');
  const dispose=dashboard.subscribe(state=>{
    drawScreen(ctx,state,hovered);
    map.needsUpdate=true;
  });
  return {
    surface,
    dispose,
    hover(id){
      if(id===hovered)return;
      hovered=id;
      drawScreen(ctx,dashboard.snapshot(),hovered);
      map.needsUpdate=true;
    }
  };
}

export function dashboardAction(uv,dashboard){
  if(!uv)return null;
  const x=uv.x*width,y=(1-uv.y)*height;
  const {status,groups}=dashboard.snapshot();
  if(status!=='ready')return 'open';
  const region=[reset,...categoryRegions(groups)].find(box=>x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h);
  return region?.id??'open';
}

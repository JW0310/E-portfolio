import {source, prepared, duplicates, missing, groups, total, format} from './example.mjs';

const blue = '#21384a';
const muted = '#526572';
const red = '#ad4939';
const frame = '#586b7480';
const mono = 'ui-monospace, Menlo, Consolas, monospace';
const sans = 'DisplayManrope, sans-serif';
export const sheetSize = {width:1280,height:730};

function line(ctx, points, color=frame, width=2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
}

function text(ctx, value, x, y, size, {color=blue, font=mono, weight=600, max}={}) {
  ctx.fillStyle = color;
  ctx.font = weight+' '+size+'px '+font;
  if (max) ctx.fillText(value,x,y,max);
  else ctx.fillText(value,x,y);
}

function heading(ctx, title, hint) {
  text(ctx, title, 75, 113, 56, {font:'Georgia, serif'});
  text(ctx, hint, 77, 163, 28, {color:muted,font:sans});
}

function paper(ctx, w, h, vellum) {
  ctx.drawImage(vellum,0,0,w,h);
  ctx.fillStyle='#f5ecce34';
  ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#596c745e';
  ctx.lineWidth=2;
  ctx.strokeRect(32,31,w-64,h-62);
  ctx.strokeRect(41,40,w-82,h-80);
  for(const x of [55,w-55]) for(const y of [55,h-55]){
    line(ctx,[[x-10,y],[x+10,y]]);
    line(ctx,[[x,y-10],[x,y+10]]);
  }
}

function raw(ctx) {
  heading(ctx,'Export CSV','Deux formats pour la même observation');
  const y=282;
  text(ctx,'id ; date ; catégorie ; valeur',77,225,31);
  ctx.fillStyle='#e7816460';
  ctx.fillRect(63,y-31,695,47);
  const excerpt=source.slice(0,4);
  excerpt.forEach((row,i)=>text(ctx,row.join(';'),77,y+i*62,29,{color:i<2?red:blue,max:700}));
  line(ctx,[[816,200],[816,555]]);
  ctx.save();
  ctx.translate(860,270);
  ctx.rotate(-.044);
  text(ctx,'Note manuscrite',0,0,32,{font:'Georgia, serif'});
  const [id,,,value]=source[0];
  text(ctx,id,0,78,43,{color:red,font:'Georgia, serif',weight:500});
  text(ctx,'17 juin / a / '+value,0,133,30,{font:'Georgia, serif'});
  ctx.restore();
}

function clean(ctx) {
  heading(ctx,'Données préparées','Une ligne par observation');
  const columns=[77,292,628,922];
  ['ID','DATE','CATÉGORIE','VALEUR'].forEach((label,i)=>text(ctx,label,columns[i],218,25,{color:muted}));
  line(ctx,[[70,240],[1195,240]]);
  for(const [i,{id,date,category,value}] of prepared.entries()){
    const y=285+i*52;
    if(!i){
      ctx.fillStyle='#e7816454';
      ctx.fillRect(68,y-35,1126,47);
    }
    [id,date,category,format(value)].forEach((value,j)=>{
      text(ctx,value,columns[j],y,30,{color:!i||value==='—'?red:blue});
    });
    line(ctx,[[70,y+14],[1195,y+14]]);
  }
  text(ctx,duplicates+' doublon retiré  ·  '+missing+' valeur manquante signalée',77,667,25,{color:muted,font:sans});
}

function model(ctx) {
  heading(ctx,'Relier les observations','Le calendrier et les catégories donnent du contexte aux valeurs');
  const columns=[{x:395,y:234,w:340,h:110,title:'Calendrier',detail:'17 juin 2026'},
    {x:813,y:234,w:323,h:110,title:'Catégories',detail:'A'},
    {x:624,y:455,w:424,h:126,title:'Observations',detail:'id · date · catégorie · valeur'}];
  ctx.strokeStyle='#7a888d40';
  ctx.lineWidth=1;
  for(let x=369;x<1191;x+=23)ctx.strokeRect(x,214,1,405);
  for(let y=216;y<620;y+=23)ctx.strokeRect(366,y,812,1);
  line(ctx,[[565,344],[565,399],[733,399],[733,455]],blue,3);
  line(ctx,[[970,344],[970,403],[944,403],[944,455]],blue,3);
  for (const {x,y,w,h,title,detail} of columns){
    ctx.fillStyle='#e8dfc5';
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=blue;
    ctx.lineWidth=3;
    ctx.strokeRect(x,y,w,h);
    text(ctx,title,x+21,y+46,38);
    text(ctx,detail,x+21,y+82,23,{color:muted,font:sans,max:w-42});
  }
  prepared.slice(0,5).forEach(({id},i)=>{
    if(!i){
      ctx.fillStyle='#e7816454';
      ctx.fillRect(70,387,161,50);
      ctx.strokeStyle=red;ctx.strokeRect(70,387,161,50);
    }
    text(ctx,id,91,422+i*46,32,{color:i?muted:red});
  });
  text(ctx,'Mesure · somme des valeurs renseignées',75,667,25,{color:muted,font:sans});
}

function chart(ctx) {
  heading(ctx,'Somme par catégorie','Les six valeurs renseignées de l’exemple');
  const max=Math.ceil(Math.max(...groups.map(([,value])=>value))/20)*20;
  const width=815;
  for(let tick=0;tick<=max;tick+=20){
    const x=155+tick/max*width;
    line(ctx,[[x,219],[x,595]]);
    text(ctx,String(tick),x-12,630,20,{color:muted});
  }
  groups.forEach(([label,value],i)=>{
    const y=253+i*123, bar=width*value/max;
    ctx.fillStyle=i===0?'#b95746':'#38586a';
    ctx.fillRect(155,y,bar,61);
    text(ctx,label,91,y+44,35,{color:i===0?red:blue});
    text(ctx,format(value),171+bar,y+44,33);
  });
  text(ctx,'Total   '+format(total),77,684,26,{font:sans,weight:750});
}

export function sheetMaps(materials, vellum){
  return [raw,clean,model,chart].map(draw=>materials.panel(sheetSize.width,sheetSize.height,(ctx,w,h)=>{
    paper(ctx,w,h,vellum);
    draw(ctx);
  }));
}

export function traceMap(materials){
  return materials.panel(sheetSize.width,sheetSize.height,ctx=>{
    line(ctx,[[231,413],[357,413],[465,515],[624,515]],red,5);
    ctx.fillStyle=red;ctx.beginPath();ctx.arc(624,515,7,0,Math.PI*2);ctx.fill();
  });
}

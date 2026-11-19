const canvas = document.querySelector('canvas');
const width = 1920, height = 1080;
canvas.width = innerWidth * devicePixelRatio;
canvas.height = innerHeight * devicePixelRatio;
const ctx = canvas.getContext('2d', {alpha:false});
const ink = '#0a1627', white = '#edf3ff', frost = '#a9c7ef', red = '#ff6256';
const duration = 26;
const load = async path => {
  const asset = new Image();
  asset.src = path;
  await asset.decode();
  return asset;
};
const [logo, portrait] = await Promise.all([
  load('jstn.svg'), load('portrait.png'),
  document.fonts.load('400 130px Anton'), document.fonts.load('800 32px Manrope')
]);

const clamp = n => Math.max(0,Math.min(1,n));
const mix = (a,b,p) => a+(b-a)*p;
const ease = (t,a,b) => {const p=clamp((t-a)/(b-a));return p*p*(3-2*p);};
const out = p => 1-(1-clamp(p))**3;
const phase = (t,a,b) => clamp((t-a)/(b-a));
const rnd = n => {
  const v=Math.sin(n*197.883+71.93)*43758.5453;
  return v-Math.floor(v);
};
function alpha(opacity, draw) {
  if(opacity<=.001)return;
  ctx.save();
  ctx.globalAlpha*=clamp(opacity);
  draw();
  ctx.restore();
}
function pose(x,y,scale,rotation,draw) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(rotation);
  ctx.scale(scale,scale);
  draw();
  ctx.restore();
}
function fill(color,x,y,w,h) {
  ctx.fillStyle=color; ctx.fillRect(x,y,w,h);
}
function shape(points,color,lineColor,lineWidth=1) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  if(color){ctx.fillStyle=color;ctx.fill();}
  if(lineColor){ctx.strokeStyle=lineColor;ctx.lineWidth=lineWidth;ctx.stroke();}
}
function poly(points,color,width=1) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function boxLine(x,y,w,h,color,lineWidth=1) {
  ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.strokeRect(x,y,w,h);
}
function label(text,x,y,color=frost,size=23,weight=750) {
  ctx.font=weight+' '+size+'px Manrope';
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function heading(text,x,y,size,color=white,stroke=null) {
  ctx.font='400 '+size+'px Anton';
  if(color){ctx.fillStyle=color;ctx.fillText(text,x,y);}
  if(stroke){ctx.lineWidth=1.1;ctx.strokeStyle=stroke;ctx.strokeText(text,x,y);}
}
function arc(x,y,r,a,b,color,w=1) {
  if(b<=a)return;
  ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
}
function disc(x,y,r,color) {
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
}
function cropPoly(points,draw) {
  ctx.save();
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.clip();
  draw();
  ctx.restore();
}
function trace(points,progress,color,w=2) {
  const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
  let distance=clamp(progress)*lengths.reduce((a,b)=>a+b,0);
  const part=[points[0]];
  for(let i=0;i<lengths.length && distance>0;i++){
    const p=Math.min(1,distance/lengths[i]);
    part.push([mix(points[i][0],points[i+1][0],p),mix(points[i][1],points[i+1][1],p)]);
    distance-=lengths[i];
  }
  poly(part,color,w);
  return part.at(-1);
}
function cover(img,x,y,w,h) {
  const s=Math.max(w/img.width,h/img.height);
  ctx.drawImage(img,x+(w-img.width*s)/2,y+(h-img.height*s)/2,img.width*s,img.height*s);
}

const grainCanvas=document.createElement('canvas');
grainCanvas.width=720;
grainCanvas.height=405;
const grainCtx=grainCanvas.getContext('2d');
const pixels=grainCtx.createImageData(grainCanvas.width,grainCanvas.height);
for(let i=0;i<pixels.data.length;i+=4){
  const n=rnd(i*.13);
  const c=n<.53?0:255;
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=c;
  pixels.data[i+3]=Math.round(13+37*rnd(i*.29));
}
grainCtx.putImageData(pixels,0,0);

const dotCanvas=document.createElement('canvas');
dotCanvas.width=dotCanvas.height=15;
const dotContext=dotCanvas.getContext('2d');
dotContext.fillStyle='#afc8ee';
dotContext.beginPath();
dotContext.arc(7.5,7.5,1.4,0,Math.PI*2);
dotContext.fill();
const dots=ctx.createPattern(dotCanvas,'repeat');
function halftone(x,y,w,h,opacity=.22) {
  alpha(opacity,()=>fill(dots,x,y,w,h));
}

const grains=Array.from({length:125},(_,i)=>({
  x:420+rnd(i*3.1)*1610,y:70+rnd(i*7.5)*970,r:.5+rnd(i*19)*1.1,a:.11+rnd(i*24)*.43
}));
function background(t) {
  fill(ink,0,0,width,height);
  const glow=ctx.createRadialGradient(1305+87*Math.sin(t*.13),505,60,1240,520,1010);
  glow.addColorStop(0,'#24415b');
  glow.addColorStop(.43,'#142c45');
  glow.addColorStop(1,'#091423');
  fill(glow,0,0,width,height);

  pose(1210,545,1,-.195,()=>{
    const shift=(t*10)%72;
    for(let x=-1450;x<1500;x+=72) poly([[x+shift,-840],[x+shift,840]],'#6c9bc021',1);
    for(let y=-740;y<840;y+=72) poly([[-1550,y],[1550,y]],'#6c9bc01b',1);
    for(let y=-610;y<=610;y+=244){
      poly([[-1390,y],[1250,y]],'#91adca25',1);
    }
  });
  for(const g of grains) alpha(g.a,()=>disc(g.x+(t*1.5)%52,g.y,g.r,frost));
  const fade=ctx.createLinearGradient(0,0,915,0);
  fade.addColorStop(0,'#091423fa');
  fade.addColorStop(.55,'#0a1628b5');
  fade.addColorStop(1,'#0a162800');
  fill(fade,0,0,960,height);
}
function register(t) {
  poly([[120,104],[120,149]],'#7195b24c');
  poly([[97,126],[143,126]],'#7195b24c');
  poly([[1803,954],[1803,996]],'#83a3bd65');
  poly([[1782,975],[1825,975]],'#83a3bd65');
  for(let i=0;i<27;i++){
    const x=1360+i*16.5;
    poly([[x,91],[x,91+(i%5===0?17:6)]],i%5===0?'#8eaecd9c':'#6286ad6a');
  }
  fill(red,1360+438*phase(t,0,duration)-2,85,4,24);
  poly([[560,1009],[1400,1009]],'#6286ad45');
  poly([[1465,1009],[1703,1009]],'#6286ad45');
  alpha(.18,()=>ctx.drawImage(grainCanvas,0,0,width,height));
}

function frameAngle(t) {
  return -.09+.018*Math.sin(t*.72);
}
function rotary(t, cx,cy, radius,opacity=.78) {
  alpha(opacity,()=>{
    const r=t*.116;
    arc(cx,cy,radius,-.48+r,5.27+r,'#8aa7cb80',1.5);
    arc(cx,cy,radius-18,1.02-r*.71,5.63-r*.71,'#7b9abc6d',1.1);
    arc(cx,cy,radius+12,4.59+r,5.39+r,red,2.5);
    for(let i=0;i<62;i++){
      const a=i/62*Math.PI*2+r;
      const c=Math.cos(a),s=Math.sin(a);
      const gap=i%6===0?13:5;
      poly([[cx+c*(radius+21),cy+s*(radius+21)],[cx+c*(radius+21+gap),cy+s*(radius+21+gap)]],
        i%6===0?'#b4ccf2a0':'#90b2cf67');
    }
  });
}
function stamp(text,x,y,size,t,appear,color=white) {
  const p=out(phase(t,appear,appear+.52));
  alpha(p,()=>{
    pose(x,y+(1-p)*55,1,-.055,()=>{
      heading(text,3,4,size,'#070d18a6');
      heading(text,0,0,size,color);
    });
  });
}
function accentTape(x,y,length,t,color=red) {
  if(length<36)return;
  const w=length;
  shape([[x,y],[x+w,y-9],[x+w-26,y+14],[x-9,y+22]],color);
  alpha(.32,()=>{
    for(let k=0;k<32;k++){
      const px=x+6+rnd(k*3.3)*Math.max(1,w-14);
      const py=y-7+rnd(k*19)*23;
      if(rnd(k+t*.001)> .29) fill('#f2f1e8',px,py,1+rnd(k*18)*4,1);
    }
  });
}
function intro(t) {
  const entry=out(phase(t,0,.68));
  const twist=ease(t,2.4,4.65);
  const r=323+twist*43;
  rotary(t,1268,520,r);
  pose(1274+(1-entry)*76-twist*65,496+(1-entry)*28,1.04+twist*.12,frameAngle(t),()=>{
    const face=[[-339,-240],[389,-240],[449,183],[-392,235]];
    shape(face,'#122943','#6686aa',1.3);
    cropPoly(face,()=>{
      halftone(-410,-251,880,500,.33);
      shape([[167,-245],[432,-246],[450,-119],[321,236],[55,236]],'#1e3a558f');
      for(let i=0;i<22;i++) poly([[115+i*12,-300],[15+i*12,280]],'#86a2bd30');
    });
    const travel=(1-entry)*185;
    poly([[-373,258],[406,212]],'#87a7c97a',1.2);
    pose(-10,0,1,0,()=>{
      stamp('ENTRE',-303,-106,82,t,-.19,frost);
      stamp('TECHNIQUE',-311,39,148,t,.33);
      stamp('ET MÉTIER',-303,180,133,t,.58);
      accentTape(-312-travel,218,536*ease(t,.2,1.27),t);
    });
  });
  alpha(ease(t,.28,1.4),()=>{
    pose(939,227,1,-.10,()=>{label('ATLAS  /  02',0,0,white,25);fill(red,-20,-21,7,8);});
    pose(1636,775,1,-.05,()=>{
      boxLine(0,0,68,66,'#7496b9',1);
      ctx.drawImage(logo,16,15,37,37);
    });
  });
}

function listen(t) {
  const a=out(phase(t,0,.78));
  const ripple=ease(t,.31,2.26);
  const sweep=ease(t,3.55,5.25);
  rotary(t+4,1296,519,328,.63);
  pose(1269+83*(1-a)-59*sweep,505+20*(1-a),1+.16*sweep,-.12+.04*a+.038*sweep,()=>{
    const plate=[[-415,-235],[315,-260],[443,191],[-371,245]];
    shape(plate,'#102942','#6284a7',1.2);
    cropPoly(plate,()=>{
      halftone(-423,-272,880,535,.31);
      for(let i=0;i<23;i++){
        const y=-238+i*20;
        poly([[-423,y],[467,y]],'#83a4c526');
      }
      const v=out(phase(t,.05,1.13));
      for(let j=0;j<19;j++){
        const offset=(j-9)*16;
        const wave=[];
        for(let i=0;i<=85;i++){
          const p=i/85;
          const swell=Math.sin(p*Math.PI)**1.45;
          const y=offset*(.63+.34*swell)+Math.sin(p*12.7-t*1.5+j*.055)*
            (29+58*ripple)*swell+Math.sin(p*24+t*.51)*8*swell;
          wave.push([mix(-397,417,p),y]);
        }
        trace(wave,v,j===9?red:j%3===0?'#a6c5e7b0':'#789ebd7d',j===9?3.6:1.35);
      }
      alpha(.6*ripple,()=>{
        for(let n=0;n<3;n++){
          const p=ease(t,.36+n*.17,1.23+n*.29);
          arc(74,-8,100+30*n,-1.45+t*.19,-1.45+t*.19+p*1.13,'#e4f1fe98',1.4);
          arc(74,-8,100+30*n,1.50+t*.19,1.50+t*.19+p*1.13,'#95b7d9c0',1.4);
        }
      });
    });
    const p=ease(t,.3,1.43);
    const speechA=[[-277,-99],[-94,-99],[-54,-54],[-54,28],[-125,28],[-156,62],[-164,28],[-277,28]];
    const speechB=[[68,-16],[262,-16],[294,18],[294,105],[215,105],[183,138],[177,105],[68,105]];
    alpha(.93*p,()=>{
      pose(-20*(1-p),-38*(1-p),1,0,()=>shape(speechA,'#162b43','#acc8e9',2));
      pose(62*(1-p),33*(1-p),1,0,()=>shape(speechB,'#2d2b44','#e4877d',2));
      for(let i=0;i<3;i++){
        disc(-229+i*32,-34,4.5,frost);
        disc(121+i*36,50,5,i===2?red:'#c194a7');
      }
    });
    poly([[-335,-187],[-202,-187],[-170,-153]],'#89abc9',1.4);
    poly([[345,167],[231,167],[197,194]],'#9ba9bc',1.4);
    stamp('ÉCOUTER',-370,297,123,t,.41);
    accentTape(-365,324,281*ease(t,.48,1.25),t);
    alpha(a,()=>label('COMPRENDRE LE BESOIN',-362,-162,frost,19));
  });
}
function node(x,y,w,h,name,color,op) {
  alpha(op,()=>{
    shape([[x-w/2,y-h/2],[x+w/2-15,y-h/2],[x+w/2,y-h/2+15],[x+w/2,y+h/2],[x-w/2,y+h/2]],
      '#12283f',color,1.6);
    fill(color,x-w/2,y-h/2,4,h);
    label(name,x-w/2+16,y+6,white,19);
  });
}
const mapLinks=[
  [[-119,-147],[-75,-147],[-25,-53],[41,-53]],
  [[-144,101],[-83,101],[-33,32],[41,32]],
  [[177,-12],[227,-12],[256,-102],[300,-102]],
  [[177,8],[233,8],[268,94],[316,94]]
];
function connect(t) {
  const expose=out(phase(t,.04,1.24));
  const rotate=.06+Math.sin(t*.67)*.071;
  rotary(t+9,1275,493,349,.75);
  pose(1260-38*ease(t,2.5,5.95),477,1.03+ease(t,3.5,5.95)*.14,rotate,()=>{
    const assembly=[
      {points:[[-377,-179],[347,-225],[424,144],[-351,216]],color:'#233b5c',border:'#557899'},
      {points:[[-386,-204],[334,-238],[421,149],[-344,218]],color:'#192f4b',border:'#587497'},
      {points:[[-416,-224],[349,-247],[442,157],[-363,222]],color:'#142c46',border:'#7a99bb'}
    ];
    assembly.forEach(({points,color,border},i)=>{
      const p=out(phase(t,.04+i*.15,1.32+i*.17));
      pose((i-1)*(1-p)*183,(i-1)*(1-p)*107,1,(-1+i)*(1-p)*.31,()=>{
        shape(points,color,border,1.4);
        cropPoly(points,()=>halftone(-455,-270,930,515,.27+i*.07));
      });
    });
    alpha(expose,()=>{
      const p=ease(t,.43,2.65);
      mapLinks.forEach((route,i)=>{
        trace(route,1,'#5f7e9e5e',2);
        const q=ease(t,.65+i*.27,2.44+i*.38);
        const tip=trace(route,q,i<2?frost:red,i<2?2.5:2.85);
        if(q>.02 && q<.995) disc(tip[0],tip[1],4.2,i<2?frost:red);
      });
      node(-193,-147,148,50,'SOURCES','#7898c0',p);
      node(-216,101,144,50,'OUTILS','#7898c0',p);
      node(109,-11,136,103,'MODÈLE',frost,p);
      node(365,-102,130,49,'USAGES','#f18076',p);
      node(380,94,128,49,'ÉQUIPES','#f18076',p);
      for(let i=0;i<7;i++){
        fill('#a7c5e58f',-376+i*11,-186,4,4);
        fill('#a7c5e56d',-302+i*7,164,3,3);
      }
      poly([[-307,164],[-225,164],[-196,139]],'#a4b9d690',1);
    });
    stamp('RELIER',-378,287,129,t,.31);
    accentTape(-374,314,354*ease(t,.55,1.29),t);
  });
}
const readings=[
  {x:-257,h:107},{x:-186,h:160},{x:-115,h:123},{x:-44,h:198},{x:27,h:172},{x:98,h:241},{x:169,h:287}
];
function clarify(t) {
  const p=ease(t,.02,1.85);
  const grow=ease(t,.72,3.18);
  const sweep=ease(t,3.69,5.81);
  rotary(t+15,1292,531,347-sweep*34,.79);
  pose(1243-54*sweep,491+29*sweep,1.04+.17*sweep,-.083+.046*sweep,()=>{
    const mat=[[-419,-231],[333,-270],[439,151],[-382,227]];
    shape(mat,'#142e49','#7799bc',1.4);
    cropPoly(mat,()=>{
      halftone(-450,-270,920,490,.35);
      for(let i=0;i<16;i++) poly([[-406+i*56,-247],[-406+i*56,218]],'#8ba7c531',1);
      for(let j=0;j<7;j++) poly([[-432,-207+j*65],[449,-207+j*65]],'#8ba7c528',1);
      const swash=-411+grow*834;
      shape([[swash-104,-268],[swash+81,-268],[swash-91,240],[swash-219,240]],'#86a1ca20');
      readings.forEach(({x,h},i)=>{
        const y=94-h;
        const q=out(phase(t,.40+i*.095,2.26+i*.129));
        const drop=(1-q)*(49+28*Math.sin(i*1.5));
        const top=mix(92,y,q);
        const front=i===6?'#ff6256':'#91b4df';
        shape([[x+drop,top],[x+drop+49,top],[x+drop+49,95],[x+drop,95]],front);
        shape([[x+drop,top],[x+drop+16,top-11],[x+drop+65,top-11],[x+drop+49,top]],i===6?'#ff9b89':'#bfd6ef');
        shape([[x+drop+49,top],[x+drop+65,top-11],[x+drop+65,84],[x+drop+49,95]],i===6?'#b04642':'#4d6b8d');
      });
      const curve=[[-264,-7],[-208,-56],[-144,-35],[-71,-95],[-20,-78],[42,-140],[101,-122],[192,-206]];
      const point=trace(curve,ease(t,1.32,3.29),'#ecf4ff',3.5);
      if(grow>.16){
        disc(point[0],point[1],7,red);
        disc(point[0],point[1],2.7,white);
      }
      poly([[-284,96],[223,96]],'#8caac8',1);
    });
    alpha(p,()=>{
      pose(276,-76,1,.045,()=>{
        arc(0,0,82,-2.1,.62,'#a8c5e7',1.2);
        arc(0,0,68,.08,5.92,'#a8c5e78f',1.2);
        arc(0,0,82,-1.5,-1.5+3.91*grow,red,4.2);
        poly([[-101,0],[101,0]],'#819fbc73');
        poly([[0,-100],[0,100]],'#819fbc73');
        shape([[-7,7],[30,-34],[14,18]],red);
        disc(0,0,3.8,white);
      });
    });
    stamp('ÉCLAIRER',-375,293,127,t,.42);
    accentTape(-366,319,420*ease(t,.57,1.45),t);
  });
}

function ending(t) {
  const p=out(phase(t,0,1.18));
  const focus=ease(t,1.14,5.60);
  rotary(18+t,1280,511,347,.72);
  pose(1262-35*focus,506,1.03+focus*.075,-.058+focus*.016,()=>{
    const card=[[-385,-217],[408,-243],[452,161],[-361,223]];
    shape(card,'#12283f','#7694b7',1.4);
    cropPoly(card,()=>{
      shape([[143,-246],[432,-246],[468,207],[292,219],[87,-72]],'#203a55');
      halftone(-398,-250,875,500,.40);
    });
    alpha(p,()=>{
      const y=(1-p)*71;
      pose(0,y,1,0,()=>{
        label('ATLAS  /  PROFIL',-331,-116,frost,23);
        heading('JUSTIN WALME',-338,19,118);
        accentTape(-332,45,471*ease(t,.39,1.53),t);
        label('BUSINESS INTELLIGENCE  ·  SYSTÈMES D’INFORMATION',-327,118,white,21);
        label('MASTER MSID À L’EMLV  /  ALTERNANCE CHEZ ITME',-326,157,frost,18);
      });
    });
    const pPhoto=ease(t,3.24,3.80);
    alpha(pPhoto,()=>{
      const x=236+(1-pPhoto)*49;
      const y=-378;
      const h=198,w=165;
      shape([[x-9,y-9],[x+w+9,y-9],[x+w+9,y+h+9],[x-9,y+h+9]],'#122b42','#9ebef1',1.2);
      cropPoly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],()=>cover(portrait,x,y,w,h));
      fill(red,x-9,y+h+3,69,6);
    });
  });
}
const acts=[
  {start:0,draw:intro},
  {start:4.15,draw:listen},
  {start:9.3,draw:connect},
  {start:14.72,draw:clarify},
  {start:20.25,draw:ending}
];
function page(t,act,index) {
  const elapsed=t-act.start;
  if(index===0){
    act.draw(elapsed);
    return;
  }
  const p=ease(elapsed,0,1.10);
  if(p>=1){act.draw(elapsed);return;}
  const x=mix(2380,325,p);
  const diagonal=310;
  cropPoly([[x+diagonal,-5],[1930,-5],[1930,1085],[x,1085]],()=>{
    background(t);
    pose((1-p)*158,(1-p)*-32,1+(1-p)*.075,.019*(1-p),()=>act.draw(elapsed));
  });
  alpha(Math.sin(p*Math.PI)*.9,()=>{
    shape([[x+diagonal-33,-10],[x+diagonal+14,-10],[x+14,1090],[x-33,1090]],'#152b45');
    poly([[x+diagonal+14,-10],[x+14,1090]],red,3.3);
    poly([[x+diagonal-37,-10],[x-37,1090]],'#9ebee7ab',1.3);
  });
}
function draw(seconds) {
  const t=Math.min(duration,Math.max(0,Number(seconds)||0));
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  background(t);
  let index=acts.length-1;
  while(index>0 && acts[index].start>t)index--;
  const act=acts[index];
  if(index>0 && t-act.start<1.10){
    const previous=acts[index-1];
    const p=ease(t-act.start,0,1.10);
    pose(-p*88,p*22,1+p*.04,-.022*p,()=>previous.draw(t-previous.start));
  }
  page(t,act,index);
  register(t);
}
window.__seek=draw;
draw(0);
window.__ready=true;

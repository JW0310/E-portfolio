import {continents, details, graticule, horizonPolygon, projection, unit} from './geographie.mjs';

const canvas = document.querySelector('canvas');
const W = 1920, H = 1080, END = 25;
canvas.width = Math.round(innerWidth * devicePixelRatio);
canvas.height = Math.round(innerHeight * devicePixelRatio);
const ctx = canvas.getContext('2d', {alpha:false});
const ink = '#081423', ivory = '#edf2eb', red = '#ff624e', ice = '#9fbfdb';
const photoNames = ['londres','tour','split','falaise','plage','kayak'];
const load = async name => {
  const photo = new Image();
  photo.src = 'photos/' + name + '.jpg';
  await photo.decode();
  const source = document.createElement('canvas');
  const scale = Math.min(1, 1152 / Math.max(photo.naturalWidth, photo.naturalHeight));
  source.width = Math.round(photo.naturalWidth * scale);
  source.height = Math.round(photo.naturalHeight * scale);
  const raster = source.getContext('2d', {alpha:false});
  raster.imageSmoothingQuality = 'high';
  raster.drawImage(photo, 0, 0, source.width, source.height);
  return source;
};
const [photos] = await Promise.all([Promise.all(photoNames.map(load)),document.fonts.load('400 160px Anton')]);

const clamp = x => Math.min(1,Math.max(0,x));
const mix = (a,b,x) => a+(b-a)*x;
const p = (t,a,b) => clamp((t-a)/(b-a));
const ease = (t,a,b) => {const x=p(t,a,b);return x*x*(3-2*x);};
const glide = (t,a,b) => {const x=p(t,a,b);return x*x*x*(10+x*(-15+6*x));};
const pop = (t,a,b) => 1-(1-p(t,a,b))**3;
const rnd = seed => {
  const x=Math.sin(seed*184.39+32.7)*43758.5453;
  return x-Math.floor(x);
};
const P = s => new Path2D(s);
function shape(points, closed) {
  const path=new Path2D();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
  if(closed)path.closePath();
  return path;
}
function paint(path,fill,stroke,w=1) {
  if(fill){ctx.fillStyle=fill;ctx.fill(path);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(path);}
}
const poly = (points,fill,stroke,w=1) => paint(shape(points,true),fill,stroke,w);
const line = (points,color,w=1) => paint(shape(points,false),null,color,w);
function circle(x,y,r,fill,stroke,w=1) {
  const path=new Path2D();path.arc(x,y,r,0,Math.PI*2);paint(path,fill,stroke,w);
}
function ellipse(x,y,rx,ry,fill,stroke,w=1) {
  const path=new Path2D();path.ellipse(x,y,rx,ry,0,0,Math.PI*2);paint(path,fill,stroke,w);
}
function arc(x,y,r,a,b,color,w=1) {
  const path=new Path2D();path.arc(x,y,r,a,b);paint(path,null,color,w);
}
function box(x,y,w,h,color) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function grad(x,y,xx,yy,stops) {
  const g=ctx.createLinearGradient(x,y,xx,yy);
  stops.forEach(([offset,color])=>g.addColorStop(offset,color));return g;
}
function glow(x,y,r,stops) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  stops.forEach(([offset,color])=>g.addColorStop(offset,color));return g;
}
function alpha(op,run) {
  if(op<=.001)return;
  ctx.save();ctx.globalAlpha*=clamp(op);run();ctx.restore();
}
function pose(x,y,angle,sx,sy,run) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);run();ctx.restore();
}
function clip(path,run) {
  ctx.save();ctx.clip(path);run();ctx.restore();
}
function type(text,x,y,size,fill=ivory,outline=null) {
  ctx.font='400 '+size+'px Anton';
  if(fill){ctx.fillStyle=fill;ctx.fillText(text,x,y);}
  if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1.65;ctx.strokeText(text,x,y);}
}
function mono(text,x,y,size=17,fill=ice) {
  ctx.font='600 '+size+'px monospace';
  ctx.fillStyle=fill;ctx.fillText(text,x,y);
}
const raster=document.createElement('canvas');
raster.width=raster.height=14;
const screen=raster.getContext('2d');
screen.beginPath();screen.arc(7,7,1.3,0,Math.PI*2);screen.fillStyle='#a9cce3';screen.fill();
const dots=ctx.createPattern(raster,'repeat');
const palettes = [
  ['#29496d','#152944'],
  ['#2c4d4b','#142b36'],
  ['#303d57','#142739'],
  ['#294358','#182e43']
];
function field(t,stage) {
  box(0,0,W,H,ink);
  const [bright,mid]=palettes[stage];
  box(0,0,W,H,glow(1315+64*Math.sin(t*.21),505,1110,[[0,bright],[.48,mid],[1,ink]]));
  pose(1240,520,-.14+t*.009,1,1,()=>{
    for(let x=-1400;x<1500;x+=101)line([[x+(t*25)%101,-770],[x+(t*25)%101,770]],'#94b9dc20');
    for(let y=-780;y<830;y+=101)line([[-1450,y],[1460,y]],'#94b9dc20');
  });
  alpha(.23,()=>box(776,123,986,822,dots));
}
function ticks(t) {
  line([[108,117],[108,151]],'#8ba9c66b');
  line([[108,117],[142,117]],'#8ba9c66b');
  mono('ATLAS / 03',127,149,15,'#afc7e07e');
  line([[1796,920],[1827,920],[1827,889]],'#8ba9c698');
  for(let i=0;i<30;i++){
    const x=1254+i*16;
    line([[x,981],[x,981+(i%5===0?13:5)]],i%5===0?'#c1d3e390':'#8faccc64');
  }
  box(1254+464*clamp(t/END),977,3,23,red);
  const soft=grad(0,0,950,0,[[0,'#071321df'],[.42,'#081523ba'],[1,'#09152400']]);
  box(0,0,950,H,soft);
}
function slashes(x,y,n,t,color=red) {
  for(let i=0;i<n;i++){
    const j=i*20;
    poly([[x+j,y],[x+j+10,y],[x+j-15,y+38],[x+j-25,y+38]],i%4===0?'#b0c6df':color);
  }
}
function frameType(label,x,y,size,opacity=1) {
  alpha(opacity,()=>{
    type(label,x+3,y+4,size,'#040a16a0');
    type(label,x,y,size,ivory);
  });
}

const side = P('M-378 26 Q-405 -17 -397 -103 L-385 -196 Q-380 -230 -340 -243 L-277 -263 Q-247 -274 -229 -235 L-184 -153 L-85 -185 L-56 -207 Q-37 -219 -11 -195 L123 -78 Q160 -50 254 -51 L312 -50 Q376 -42 402 -7 Q421 15 407 48 Q396 73 341 85 L125 105 L-268 102 Q-353 101 -378 26Z');
const collar = P('M-390 -185 Q-395 -234 -348 -250 L-278 -277 Q-242 -288 -224 -248 L-182 -172 L-214 -158 L-266 -218 Q-279 -231 -303 -221 L-363 -199Z');
const bottom = P('M-397 39 Q-350 78 -269 77 L160 78 Q333 67 405 37 L415 74 Q416 109 375 126 Q305 149 161 152 L-259 153 Q-356 149 -401 113 Q-422 94 -421 66Z');
const tread = P('M-420 87 Q-365 124 -276 128 L173 127 Q328 123 413 89 L408 115 Q392 145 364 153 Q308 168 173 177 L-266 181 Q-381 174 -421 132Z');
const heel = P('M-390 -180 Q-354 -198 -303 -191 L-278 -135 L-308 -99 L-295 77 Q-360 77 -392 39 Q-405 -23 -390 -180Z');
const weave = P('M-294 -149 L-244 -198 L-190 -126 L-88 -164 L-15 -169 L150 -58 L111 68 L-216 70 Q-267 47 -294 -4Z');
const cap = P('M149 -52 Q193 -64 296 -55 Q377 -46 401 -5 Q412 7 403 29 L361 55 L136 80 L109 67Z');
const stripe = P('M-296 12 Q-225 -89 -129 -102 L-80 -110 L-1 -80 L-86 -65 Q-188 -59 -237 24 L-271 55 L-307 43Z');
const lacePlate = P('M-103 -161 L-54 -191 Q-28 -206 -8 -185 L119 -77 L161 -58 L130 -23 L79 -44 L-61 -101Z');
const lugs = Array.from({length:25},(_,i)=>[-419+i*35,6+rnd(i*14)*11]);
const fibres=Array.from({length:630},(_,i)=>[rnd(i*8.3)*520-308,rnd(i*9.7)*282-207,rnd(i*31.4)]);
const laces=Array.from({length:6},(_,i)=>[-73+i*31,-157+i*21,-36+i*31,-178+i*23]);
const stitches=[
  P('M-374 -170L-315 -189L-281 -126L-322 -80L-305 63'),
  P('M-264 -177L-193 -117L-98 -149'),
  P('M-274 24Q-231 -40 -180 -61L-70 -91'),
  P('M-264 48Q-199 -48 -96 -55L-5 -72'),
  P('M149 -38Q250 -61 339 -25Q376 -10 386 12'),
  P('M-373 41Q-321 75 -253 75L176 75Q323 65 386 45')
];
function sneaker(t) {
  const assembly=1-ease(t,.25,2.65);
  const kick=glide(t,5.0,6.85);
  const angle=-.19+.09*Math.sin(t*.8)+.32*kick;
  const x=1272+80*Math.sin(t*.52)+280*kick;
  const y=579-140*Math.sin(t*.47)-195*kick;
  pose(x,y,angle,1.18+.14*kick,1.18+.14*kick,()=>{
    alpha(.61,()=>pose(-12,156,0,1,.25,()=>{
      box(-510,-360,1020,700,glow(0,0,490,[[0,'#020811c9'],[1,'#02081100']]));
    }));
    pose(26*assembly,84*assembly,.045*assembly,1,1,()=>{
      paint(tread,'#192b45','#6b85a7',2);
      clip(tread,()=>{
        for(const [x,w] of lugs)poly([[x,87],[x+w,88],[x+w+19,177],[x+12,183]],'#9db0ca');
      });
    });
    pose(4*assembly,45*assembly,.013*assembly,1,1,()=>{
      paint(bottom,grad(0,44,0,154,[[0,'#e7efee'],[.45,'#cbd5dc'],[1,'#7a92a8']]),'#e2ebed',2);
      clip(bottom,()=>{
        const air=P('M52 95Q109 98 180 93L302 80L319 93L302 113L159 127L49 129Q31 119 31 104Z');
        paint(air,'#203e59','#a7cbdf',2);
        for(let i=0;i<9;i++)line([[65+i*27,103],[58+i*27,120]],'#80adbe99',4);
        line([[53,125],[176,124],[303,111]],'#79a7c2',1.3);
      });
      paint(P('M-379 76Q-293 112 -191 105L12 107'),null,'#9db6cd',3.1);
    });
    paint(side,grad(-223,-263,177,101,[[0,'#d6dbd6'],[.34,'#96afbe'],[.75,'#4a6a89'],[1,'#38506f']]),'#b6ccdb',2.1);
    paint(weave,'#345477','#708eaa',1.5);
    clip(weave,()=>{
      for(const [x,y,n] of fibres)line([[x,y],[x+3+n*3,y+1.4]],n>.49?'#a9c6d784':'#182e4c9c',1.1);
    });
    paint(heel,grad(-386,-191,-286,80,[[0,'#e0e1d0'],[1,'#809aaa']]),'#cbd6d4',1.6);
    paint(collar,'#132a48','#b5cbd5',2);
    paint(cap,grad(125,-63,212,82,[[0,'#d8dcd1'],[1,'#8ea3b5']]),'#d0dadd',1.5);
    clip(cap,()=>{
      for(let i=0;i<95;i++)circle(131+rnd(i*14.3)*274,-52+rnd(i*10.9)*91,1.3,'#395674a6');
    });
    paint(stripe,'#bfdfd0','#d6eadf',2);
    paint(P('M-289 26Q-239 -59 -148 -81L-97 -89'),null,'#4f927e',4);
    paint(lacePlate,grad(-98,-159,157,-39,[[0,'#bac9c9'],[1,'#7294af']]),'#c5d4dc',2);
    ctx.save();ctx.setLineDash([3,5]);
    stitches.forEach(s=>paint(s,null,'#e3eae8b0',1.15));
    ctx.restore();
    laces.forEach(([x,y,xx,yy],i)=>{
      circle(x,y,6,'#273e58','#a5beca',1.4);circle(xx,yy,6,'#273e58','#a5beca',1.4);
      const cord=P('M'+x+' '+y+'Q'+(x+13)+' '+(yy-8)+' '+xx+' '+yy);
      alpha(pop(t,.43+i*.15,1.35+i*.19),()=>{
        paint(cord,null,'#352438',8.2);paint(cord,null,red,5.5);
      });
    });
    poly([[-371,-183],[-349,-191],[-338,-159],[-362,-151]],'#e46859');
    line([[-366,-178],[-347,-184]],'#ffa38a',2);
  });
}
function fashion(t) {
  const slice=glide(t,2.10,3.12);
  const exit=glide(t,5.12,6.65);
  pose(1292,501,-.13,.98,.98,()=>{
    poly([[-576,-314],[564,-294],[476,299],[-547,300]],'#304964a1','#95b3d176',1.2);
    for(let i=0;i<8;i++){
      const x=-551+i*138;
      poly([[x,-297],[x+48,-297],[x-142,316],[x-181,316]],i%3===0?'#9ab5d34d':'#192d494f');
    }
    slashes(300,-261,8,t,'#e47563');
  });
  type('SNEAKERS',785,372,208,null,'#afc8e490');
  sneaker(t);
  const slide=pop(t,.1,.83);
  pose(820+95*(1-slide)-94*exit,823+39*(1-slide),-.08,1,1,()=>{
    frameType('LE DÉTAIL',0,0,95,slide);
    mono('01 / DESIGN & CULTURE',7,43,21,'#b6cde8');
    box(5,62,244,5,red);
  });
  if(slice>0 && t<4.72){
    const close=(1-glide(t,3.97,4.72))*slice;
    const x=mix(1870,1572,close);
    const aperture=shape([[x-165,214],[x+224,160],[x+184,679],[x-208,731]],true);
    alpha(.97,()=>clip(aperture,()=>{
      box(x-230,138,492,627,'#182f4c');
      pose(-522,-378,.018,1.54,1.54,()=>sneaker(1.96));
      box(x-215,658,481,90,'#0b1626bd');
      mono('DÉTAIL / 01',x-153,686,19,ivory);
    }));
    paint(aperture,null,'#d8dccc',1.5);
  }
}

const courtRally=[
  [0,130,345,75],[.81,-145,160,0],[1.81,150,-245,0],[2.72,214,-399,75],
  [3.72,-148,263,0],[4.39,-218,383,62],[5.14,125,-186,174]
];
function trajectory(t) {
  const v=clamp(t/5.14)*5.14;
  let i=courtRally.findIndex(a=>a[0]>v)-1;
  if(i<0)i=courtRally.length-2;
  const [ta,x,y,z]=courtRally[i], [tb,xx,yy,zz]=courtRally[i+1];
  const u=(v-ta)/(tb-ta);
  return [mix(x,xx,u),mix(y,yy,u),mix(z,zz,u)+Math.sin(u*Math.PI)*[99,202,95,231,74,224][i]];
}
function tennisBall(x,y,r,a) {
  pose(x,y,a,1,1,()=>{
    circle(0,0,r,glow(-r*.27,-r*.34,1.63*r,[[0,'#f8ffd3'],[.42,'#dfec94'],[1,'#7b913d']]),'#f0f6c4',1.4);
    const seam=P('M'+(-r*.9)+' '+(r*.35)+'Q'+(-r*.48)+' '+(-r*.66)+' 0 0T'+(r*.91)+' '+(-r*.35));
    paint(seam,null,'#eef1b6',Math.max(1.2,r*.097));
  });
}
function court(t) {
  const near=glide(t,.08,1.36), tilt=glide(t,2.32,4.82);
  const a=mix(-.34,.22,tilt), s=mix(1.31,1.12,tilt), f=mix(.55,.75,near);
  const cx=1305-71*tilt,cy=512+25*near;
  const c=Math.cos(a),k=Math.sin(a);
  const loc=(x,y,z=0)=>[cx+s*(c*x-k*y*f),cy+s*(k*x+c*y*f-z)];
  const slab=(w,h,z=0)=>[loc(-w,-h,z),loc(w,-h,z),loc(w,h,z),loc(-w,h,z)];
  poly(slab(321,491,-15),'#192434','#829386',1.8);
  poly(slab(321,491),'#a85c4c','#e49372',1.45);
  poly(slab(274,453),grad(1050,202,1560,857,[[0,'#577e6d'],[.51,'#416a60'],[1,'#2a4e50']]),'#cba28f',1.3);
  clip(shape(slab(274,453),true),()=>{
    for(let i=0;i<31;i++){
      const y=-449+i*29;
      line([loc(-276,y),loc(276,y)],i%4===0?'#96ac905b':'#8da48c33',1);
    }
    for(let i=0;i<160;i++){
      const x=rnd(i*6.4)*539-270,y=rnd(i*12.7)*899-450;
      line([loc(x,y),loc(x+3+rnd(i*19.2)*11,y+2)],'#cfdbc23d',.9);
    }
  });
  poly(slab(229,410),null,'#eaf2dc',3.0);
  for(const x of [-174,174])line([loc(x,-410),loc(x,410)],'#eaf2dc',2.75);
  for(const y of [-208,208])line([loc(-174,y),loc(174,y)],'#eaf2dc',2.65);
  line([loc(0,-208),loc(0,208)],'#eaf2dc',2.65);
  const [bx,by,bz]=trajectory(t);
  const ground=loc(bx,by), ball=loc(bx,by,bz*.65);
  ellipse(...ground,10+bz*.033,5+bz*.017,'#11293174');
  for(let i=1;i<34;i++){
    const back=Math.max(0,t-(34-i)*.039);
    const prev=trajectory(Math.max(0,back-.039));
    const curr=trajectory(back);
    alpha((i/34)**1.4,()=>line([loc(prev[0],prev[1],prev[2]*.65),loc(curr[0],curr[1],curr[2]*.65)],
      i>21?'#ffbe7d':'#f77b5c',.7+i*.1));
  }
  const netTop=[loc(-259,0,41),loc(259,0,41)];
  const netBase=[loc(-259,0),loc(259,0)];
  poly([...netTop,...netBase.slice().reverse()],'#1b3340c8','#b8d1be8c',1);
  for(let i=-242;i<260;i+=15)line([loc(i,0,1),loc(i,0,41)],'#d0e7d669');
  for(let i=8;i<41;i+=8)line([loc(-259,0,i),loc(259,0,i)],'#d0e7d669');
  line(netTop,'#e1ebd7',3);
  const arms=[
    {x:173*Math.cos(t*1.13+.23),y:368,flip:1,shirt:'#d6e4cc'},
    {x:-164*Math.cos(t*1.08-.84),y:-366,flip:-1,shirt:'#f19273'}
  ];
  for(const {x,y,flip,shirt} of arms){
    const [dx,dy]=loc(x,y,15);
    pose(dx,dy,-.36+flip*Math.sin(t*2.5)*.67,.87,.87,()=>{
      ellipse(14,14,30,16,'#111e2c69');
      line([[-4,9],[-17,25]],'#1b2639',10);line([[5,9],[17,25]],'#23334a',10);
      ellipse(0,1,17,21,shirt,'#182e42',1.6);
      line([[8,-2],[33,-22]],'#dbad8b',6.5);
      line([[30,-21],[42,-35]],'#bdc7b8',4);
      ellipse(49,-44,13,18,'#123b454d','#e2e6d2',2);
      line([[42,-51],[55,-51]],'#c3d5b9');line([[41,-44],[56,-44]],'#c3d5b9');line([[49,-60],[49,-29]],'#c3d5b9');
      circle(0,-14,9,'#d1a88d','#273641',1.6);
    });
  }
  const strike=ease(t,4.12,5.18);
  tennisBall(...ball,15+bz*.033+strike*27,t*8.2);
  for(const hit of courtRally.filter(node=>node[3]===0)){
    const [at,x,y]=hit;
    if(t>=at && t<at+.57){
      const life=p(t,at,at+.57);
      alpha(1-life,()=>ellipse(...loc(x,y),11+life*32,4+life*15,null,'#f1eac5',1.8));
    }
  }
  pose(812-47*tilt,845,.05,1,1,()=>{
    frameType('LE RYTHME',0,0,101,pop(t,.03,.77));
    mono('02 / TENNIS',4,45,21,'#cee0d2');
    box(5,64,216,5,'#e99b70');
  });
}
function weightPlate(x,y,s,a,tone) {
  pose(x,y,a,s*.67,s,()=>{
    circle(-10,5,167,'#101727','#657385',2.7);
    circle(0,0,166,glow(-50,-65,266,[[0,tone],[.57,'#263d56'],[1,'#142137']]),'#a4b2c1',2.5);
    circle(0,0,150,null,'#a1b2c2',1.4);
    circle(0,0,118,null,'#8ba1b5',2);
    circle(0,0,104,null,'#23354b',2);
    for(let i=0;i<32;i++){
      const angle=i*Math.PI*2/32;
      const c=Math.cos(angle),s=Math.sin(angle);
      line([[132*c,132*s],[145*c,145*s]],i%8===0?'#e6ede7':'#7691a9',i%8===0?3:1.5);
    }
    circle(0,0,28,'#0c1728','#b6c3ca',6);
    circle(0,0,17,'#64778b','#253d58',2);
    arc(0,0,156,-2.48,-1.06,red,5.5);
  });
}
function training(t) {
  const engage=glide(t,0,1.48);
  const roll=glide(t,1.49,3.04);
  pose(1291-29*roll,487+65*roll,-.21+.22*roll,1.09+.12*roll,1.09+.12*roll,()=>{
    box(-476,-14,952,37,grad(0,-13,0,24,[[0,'#e4e9e8'],[.35,'#a7bdc8'],[.62,'#52677e'],[1,'#25394f']]));
    for(let i=-423;i<430;i+=12)line([[i,1],[i+6,11]],'#15293d75',1.45);
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const offset=(1-pop(t,.06+i*.17,.75+i*.24))*(140+i*32);
        const x=side*(282+i*30+offset);
        weightPlate(x,4,1-i*.067,side*.10+roll*.2,i===0?'#7b90a5':'#687c9b');
      }
    }
    const move=1-engage;
    const a=t*.86;
    arc(32,0,225,-.5+a,3.15+a,'#9cc0db5e',1.7);
    arc(32,0,246,1.9-a,3.55-a,'#e888708c',2.2);
    for(let i=0;i<8;i++){
      const x=-178+i*49+move*73;
      box(x,-268,23,2,'#afc4dc6d');
    }
  });
  pose(819,809,-.055,1,1,()=>{
    frameType('LA FORCE',0,0,104,pop(t,.10,.77));
    mono('02 / ENTRAÎNEMENT',7,45,20,'#c1d3e4');
    box(7,61,222,5,red);
  });
}

function cover(photo,x,y,w,h,zoom=1,ax=.5,ay=.5) {
  const scale=Math.max(w/photo.width,h/photo.height)*zoom;
  const sw=photo.width*scale,sh=photo.height*scale;
  ctx.drawImage(photo,x+(w-sw)*ax,y+(h-sh)*ay,sw,sh);
}
function photoFrame(photo,x,y,w,h,angle,zoom,ax=.5,ay=.5,opacity=1) {
  alpha(opacity,()=>pose(x,y,angle,1,1,()=>{
    const border=14;
    box(-w/2-border+15,-h/2-border+18,w+border*2,h+border*2,'#030a15a8');
    box(-w/2-border,-h/2-border,w+border*2,h+border*2,'#d8e3e4');
    const mat=new Path2D();mat.rect(-w/2,-h/2,w,h);
    clip(mat,()=>cover(photo,-w/2,-h/2,w,h,zoom,ax,ay));
  }));
}
const stops = [
  {at:2.15, index:1, large:0, small:1, w:358, h:477, w2:208, h2:280, ax:.42, ay:.46, bx:.55, by:.55},
  {at:5.10, index:2, large:2, small:3, w:427, h:344, w2:210, h2:290, ax:.49, ay:.5, bx:.52, by:.44},
  {at:8.01, index:3, large:5, small:4, w:430, h:336, w2:208, h2:279, ax:.56, ay:.93, bx:.49, by:.43}
];
const trajectoryNodes = [
  [0,-61,37],[2.15,-8,53],[5.10,18,44],[8.01,-5,30],[12.29,-55,18]
];
const contactTime = 10.25;
const plane = P('M55 0Q52 -6 38 -8L10 -8L-23 -44L-31 -44L-16 -8L-39 -6L-52 -19L-59 -19L-53 -3L-61 0L-53 3L-59 19L-52 19L-39 6L-16 8L-31 44L-23 44L10 8L38 8Q52 6 55 0Z');

function travelCoordinate(t) {
  const i=Math.min(trajectoryNodes.length-2,Math.max(0,trajectoryNodes.findLastIndex(node=>node[0]<=t)));
  const [start,lon,lat]=trajectoryNodes[i];
  const [end,nextLon,nextLat]=trajectoryNodes[i+1];
  const prev=trajectoryNodes[Math.max(i-1,0)];
  const after=trajectoryNodes[Math.min(i+2,trajectoryNodes.length-1)];
  const v=p(t,start,end), v2=v*v, v3=v2*v;
  const axis=(x,y,column)=>{
    const incoming=(y-prev[column])*(end-start)/(end-prev[0]);
    const outgoing=(after[column]-x)*(end-start)/(after[0]-start);
    return (2*v3-3*v2+1)*x+(v3-2*v2+v)*incoming+(-2*v3+3*v2)*y+(v3-v2)*outgoing;
  };
  return unit(axis(lon,nextLon,1),axis(lat,nextLat,2));
}
const navigationSamples=Array.from({length:175},(_,i)=>travelCoordinate(12.29*i/174));

function drawPlane(x,y,size,bearing) {
  pose(x,y,bearing,size,size,()=>{
    pose(-6,10,0,1,1,()=>paint(plane,'#041324a0'));
    paint(plane,'#e7f1f7','#adc6dc',1.3);
    poly([[-16,-8],[-29,-43],[-23,-43],[6,-8]],'#abc2d7');
    poly([[-16,8],[-29,43],[-23,43],[6,8]],'#a6c0d6');
    line([[-47,0],[44,0]],'#9cb4c9',2);
    line([[39,-2.8],[44,0],[39,2.8]],'#345a7e',2.6);
    circle(-26,-37,2.65,red);
    circle(-26,37,2.5,'#95d5bb');
  });
}
function surfaceLine(samples,project,color,width=1) {
  let segment=[];
  for(const point of samples){
    const [x,y,z]=project(point);
    if(z>=0)segment.push([x,y]);
    else if(segment.length){
      if(segment.length>1)line(segment,color,width);
      segment=[];
    }
  }
  if(segment.length>1)line(segment,color,width);
}
function globe(t) {
  const pull=glide(t,8.89,11.8);
  const departure=glide(t,0,2.3);
  const x=1055+118*(1-departure)-46*pull;
  const y=520-22*departure+16*pull;
  const r=303+57*(1-departure)-25*pull;
  const map=projection(-19+11*departure-13*pull,30+9*departure,-.11+.18*departure-.13*pull);
  const project=(point,radius=r)=>{
    const [px,py,depth]=map(point);
    return [x+radius*px,y+radius*py,depth];
  };

  const disc=new Path2D();
  disc.arc(x,y,r,0,Math.PI*2);
  circle(x,y,r+19,glow(x,y,r+19,[[.83,'#26446500'],[.94,'#87acd658'],[1,'#547da600']]));
  paint(disc,glow(x-r*.34,y-r*.52,r*1.7,[[0,'#54728c'],[.5,'#2a4e67'],[.82,'#173651'],[1,'#0c1e34']]),'#adc9df',1.75);
  clip(disc,()=>{
    for(const coast of continents){
      const land=horizonPolygon(coast.map(map));
      if(land.length>2)poly(land.map(([a,b])=>[x+r*a,y+r*b]),'#9bb4b6','#d1e0dc',1.15);
    }
    for(const strip of graticule)surfaceLine(strip,project,'#bfdbef61',.9);
    for(const strip of details)surfaceLine(strip,project,'#3657708c',1.1);
    box(x-r,y-r,r*2,r*2,grad(x-r,y-r,x+r,y+r,[[0,'#122e4e00'],[.53,'#132f4a12'],[1,'#09192cde']]));
    box(x-r,y-r,r*2,r*2,glow(x-r*.27,y-r*.24,r*1.58,[[0,'#213d5700'],[.68,'#172e4606'],[1,'#0b192e7b']]));
  });
  arc(x,y,r+13,-2.47+t*.058,1.96+t*.058,'#84abc96e',1.3);
  arc(x,y,r+26,.82-t*.076,4.37-t*.076,'#7c9fc24d');
  arc(x,y,r+26,4.61+t*.052,5.19+t*.052,red,2.9);
  for(let i=0;i<52;i++){
    const a=i*Math.PI*2/52+.25+t*.012;
    const a0=r+31,a1=a0+(i%5===0?12:4);
    const c=Math.cos(a),s=Math.sin(a);
    line([[x+c*a0,y+s*a0],[x+c*a1,y+s*a1]],i%5===0?'#adcee19d':'#a3c1d867');
  }

  ctx.save();
  ctx.setLineDash([4,7]);
  surfaceLine(navigationSamples,point=>project(point,r+21),'#e9c2b48a',1.5);
  ctx.restore();
  const traveled=Math.floor(clamp(t/12.29)*174);
  const active=project(travelCoordinate(t),r+21);
  const after=project(travelCoordinate(Math.min(12.29,t+.027)),r+21);
  const before=project(travelCoordinate(Math.max(0,t-.027)),r+21);
  const completed=navigationSamples.slice(0,traveled+1);
  completed.push(travelCoordinate(t));
  surfaceLine(completed,point=>project(point,r+21),'#5d283a',7.5);
  surfaceLine(completed,point=>project(point,r+21),red,3.7);

  const pins=stops.map(stop=>{
    const [a,b]=project(travelCoordinate(stop.at),r+21);
    const life=p(t,stop.at,stop.at+.82);
    circle(a,b,7.5,'#132a43','#d7e3e7',1.4);
    if(t>=stop.at){
      circle(a,b,4,red);
      alpha(1-life,()=>circle(a,b,9+26*life,null,'#ff9b7a',2));
    }
    mono('0'+stop.index,a+11,b+20,13,'#edf2eb');
    return [a,b];
  });
  drawPlane(active[0],active[1],.72+.07*Math.sin(t*.69),Math.atan2(after[1]-before[1],after[0]-before[0]));
  return pins;
}

function perforation(x,y,count) {
  for(let i=0;i<count;i++){
    const xx=x+i*26;
    poly([[xx,y],[xx+14,y],[xx+12,y+8],[xx-2,y+8]],'#a6bec879');
  }
}
function postcard(t,stop,pin,nextAt) {
  const enter=glide(t,stop.at,stop.at+.72);
  const leave=glide(t,nextAt,nextAt+.67);
  const visibility=enter*(1-leave);
  if(visibility<=.001)return;
  const shift=p(t,stop.at,nextAt);
  const xx=1451+(1-enter)*125-77*leave-12*shift;
  const yy=487-(1-enter)*32+14*leave;
  const left=xx-stop.w/2-17;
  alpha(visibility,()=>{
    ctx.save();
    ctx.setLineDash([4,6]);
    line([pin,[pin[0]+70,pin[1]],[left-43,yy-53],[left,yy-53]],'#e0b9ad',1.45);
    ctx.restore();
    circle(left,yy-53,4,red);
    pose(xx+37,yy+24,-.063,1,1,()=>{
      box(-239,-300,527,603,'#132538e3');
      line([[-239,-300],[288,-300],[288,303],[-239,303],[-239,-300]],'#8cabc080',1.2);
      perforation(-221,-280,19);
      perforation(-221,275,19);
      box(-217,-242,44,25,red);
      mono('0'+stop.index,-209,-223,15,'#08182b');
    });
    photoFrame(photos[stop.large],xx,yy-10,stop.w,stop.h,-.096+.027*shift,1+.045*shift,stop.ax,stop.ay);
    photoFrame(photos[stop.small],1731+(1-enter)*100-60*leave,632-32*shift,
      stop.w2,stop.h2,.115-.063*shift,1.03+.027*shift,stop.bx,stop.by);
  });
}
function contactSheet(t) {
  const arrive=glide(t,contactTime,contactTime+.96);
  const order=[0,2,4,1,3,5];
  alpha(arrive,()=>pose(1539+93*(1-arrive),526,-.062,1,1,()=>{
    poly([[-294,-260],[306,-269],[313,252],[-291,269]],'#15283e','#8aacc9',1.5);
    perforation(-268,-239,21);
    perforation(-265,232,21);
    order.forEach((photo,i)=>{
      const x=-190+(i%3)*190;
      const y=-111+Math.floor(i/3)*210;
      photoFrame(photos[photo],x,y,158,167,(i%3-1)*.025,1.04,.51,photo===5?.94:.43);
    });
  }));
}
function voyage(t) {
  const pins=globe(t);
  stops.forEach((stop,index)=>postcard(t,stop,pins[index],stops[index+1]?.at ?? contactTime));
  contactSheet(t);
  const endTitle=glide(t,10.53,11.10);
  pose(820,884,-.052,1,1,()=>{
    frameType('LE REGARD',0,0,89,pop(t,.27,1.03)*(1-endTitle));
    frameType('CHANGER D’ANGLE',0,0,73,endTitle);
    mono('03 / CARNET DE VOYAGE',6,38,18,'#d4e0ed');
    box(7,52,218,4,red);
  });
}

const chapters=[
  {at:0,stage:0,draw:fashion},
  {at:5.62,stage:1,draw:court,window:.97},
  {at:10.25,stage:2,draw:training,window:.79},
  {at:12.71,stage:3,draw:voyage,window:1.13}
];
function swipe(progress,draw,index) {
  const x=mix(2340,-530,progress);
  const lean=[0,341,400,-424][index];
  const region=shape([[x+lean,-20],[2520,-20],[2520,1100],[x,1100]],true);
  clip(region,draw);
  alpha(Math.sin(progress*Math.PI)*.83,()=>{
    poly([[x+lean-33,-20],[x+lean,-20],[x,1100],[x-33,1100]],'#172c43');
    line([[x+lean,-20],[x,1100]],red,5);
    line([[x+lean-31,-20],[x-31,1100]],'#b3c7d6b0',1.6);
    const y=900;
    const xx=x+lean*(1-y/1100);
    slashes(xx-100,y,4,progress,'#ff9378');
  });
}
function reel(t) {
  t=Math.max(0,Math.min(END,Number(t)||0));
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.globalAlpha=1;ctx.lineJoin='round';ctx.lineCap='round';
  let index=chapters.length-1;
  while(index>0&&t<chapters[index].at)index--;
  const scene=chapters[index];
  const elapsed=t-scene.at;
  if(index>0&&elapsed<scene.window){
    const previous=chapters[index-1];
    const trans=glide(elapsed,0,scene.window);
    field(t,previous.stage);
    pose(-145*trans,32*trans,-.035*trans,1+.08*trans,1+.08*trans,()=>previous.draw(t-previous.at));
    swipe(trans,()=>{
      field(t,scene.stage);
      pose(155*(1-trans),-41*(1-trans),.055*(1-trans),1,1,()=>scene.draw(elapsed));
    },index);
  }else{
    field(t,scene.stage);
    scene.draw(elapsed);
  }
  ticks(t);
}
window.__seek=reel;
reel(0);
window.__ready=true;

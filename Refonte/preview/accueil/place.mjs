import {T, Batch, randomSource} from '../projets/geometry.mjs';
import {buildBuilding} from '../projets/architecture.mjs';
import {storefront} from './route.mjs';

const floor = .112;
const stone = 0xddd1b8;
const sage = 0x6a7461;
const getAsset = name => new URL('./assets/'+name, import.meta.url).href;

async function photoMaterial(m, file, properties, low) {
  const map=await new T.TextureLoader().loadAsync(getAsset(file));
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=low?3:8;
  m.add(map);
  return m.surface({map,...properties,...(low?{}:{bumpMap:map})});
}

function alongWall(parent,x,z,yaw) {
  const part=new T.Group();
  part.position.set(x,0,z);
  part.rotation.y=yaw;
  parent.add(part);
  return part;
}

function filledWindow(b,m,x,y,z,w,h,{frame=sage,lit=false,shutters=false,arched=false}={}) {
  b.box(x,y,z-.031,w+.012,h+.02,.031,m.black);
  const glass=lit?m.litCurtain:m.windowGlass;
  b.face(x-w*.232,y,z-.007,w*.44,h-.067,glass);
  b.face(x+w*.232,y,z-.007,w*.44,h-.067,m.windowGlass);
  for(const side of [-1,1]){
    b.box(x+side*w/2,y,z+.027,.051,h,.077,m.frame,frame);
    b.box(x,y+side*h/2,z+.029,w+.049,.066,.079,m.frame,frame);
    if(shutters){
      const sx=x+side*(w*.73+.052);
      b.box(sx,y,z+.048,w*.41,h,.048,m.wood,frame,0,side*.095);
      for(let yy=y-h*.44;yy<y+h*.43;yy+=.067)b.box(sx,yy,z+.079,w*.33,.018,.030,m.wood,0x777e6b);
    }
  }
  b.box(x,y,z+.031,.048,h,.069,m.frame,frame);
  b.box(x,y+h*.17,z+.027,w-.027,.038,.053,m.frame,frame);
  b.box(x,y-h/2-.054,z+.030,w+.23,.104,.249,m.trim,stone,1.4);
  if(arched){
    const radius=w*.51, rise=.21;
    b.box(x,y+h/2+.091,z-.002,w+.10,.191,.044,m.black);
    b.face(x,y+h/2+.081,z+.031,w,.115,glass);
    let prev;
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/12;
      const p=[x+radius*Math.cos(a),y+h/2+rise*Math.sin(a),z+.060];
      if(prev)b.line(prev,p,.044,m.trim,stone);
      prev=p;
    }
  }
}

function door(b,m,x,w,color) {
  const center=1.38;
  b.box(x,center,-.118,w+.01,2.46,.12,m.black);
  b.box(x,center-.037,-.04,w-.135,2.31,.083,m.wood,color);
  for(const side of [-1,1]){
    b.box(x+side*w/2,center,.04,.128,2.49,.239,m.trim,stone,1.35);
    b.box(x+side*(w/4-.009),.645,.021,w*.37,.72,.057,m.wood,color);
    b.box(x+side*(w/4-.009),1.69,.015,w*.36,1.13,.046,m.wood,color);
    for(const y of [.687,1.73])b.box(x+side*(w/4-.009),y,.054,w*.30,y>1?.94:.57,.022,m.wood,color);
  }
  b.box(x,center,.057,.046,2.28,.032,m.wood,color);
  b.box(x,2.649,.047,w+.23,.174,.236,m.trim,stone,1.34);
  b.box(x,2.77,.062,w+.29,.053,.278,m.trim,stone,1.38);
  b.box(x,.132,.049,w+.22,.082,.434,m.curb,0xb4a98e,1.3);
  b.box(x+.12,1.182,.070,.065,.115,.013,m.bronze);
  b.post(x+.12,1.176,.105,.020,.044,m.bronze);
}

function shortBuilding(parent,m,brick,config) {
  const {x,z,yaw,width,storeys=2,wall='plaster',frame=sage,roof='zinc',seed=0}=config;
  const group=alongWall(parent,x,z,yaw);
  const b=new Batch(group);
  const rng=randomSource(seed);
  const brickWall=wall==='brick';
  const material=brickWall?brick:m.stone;
  const tile=brickWall?.68:2.0;
  const tint=brickWall?0xc6ada4:wall==='ochre'?0xd8bb8f:0xe3dac6;
  const ground=3.18, story=2.61, h=ground+story*storeys;
  const bayCount=Math.max(2,Math.round(width/2.78));
  const bays=Array.from({length:bayCount},(_,i)=>(i-(bayCount-1)/2)*width/bayCount);
  const entry=bays[Math.floor(bayCount/2)];
  const aperture=(cx,cy,w,h)=>({cx,cy,w,h});

  b.box(0,h/2,-2.05,width-.023,h,3.91,material,tint,tile);
  b.box(-width/2+.031,h/2,-1.997,.09,h,4.21,material,tint,tile);
  b.box(width/2-.031,h/2,-1.997,.09,h,4.21,material,tint,tile);

  function face(y,height,holes) {
    let left=-width/2;
    for(const {cx,cy,w,h} of holes){
      const start=cx-w/2;
      const span=start-left;
      if(span>.008)b.box(left+span/2,y,-.065,span,height,.167,material,tint,tile);
      const top=cy+h/2, bottom=cy-h/2;
      const lower=bottom-(y-height/2),upper=(y+height/2)-top;
      if(lower>.009)b.box(cx,bottom-lower/2,-.065,w,lower,.167,material,tint,tile);
      if(upper>.009)b.box(cx,top+upper/2,-.065,w,upper,.167,material,tint,tile);
      left=cx+w/2;
    }
    const right=width/2-left;
    if(right>.009)b.box(left+right/2,y,-.065,right,height,.167,material,tint,tile);
  }

  const groundWindows=bays.filter(u=>u!==entry);
  face(ground/2,ground,bays.map(u=>u===entry?aperture(u,1.39,1.23,2.45):aperture(u,1.57,1.07,1.47)));
  b.box((entry-.69-width/2)/2,.309,.051,entry-.69+width/2,.322,.245,m.foundation,0xb8a48b,1.55);
  b.box((entry+.69+width/2)/2,.309,.051,width/2-entry-.69,.322,.245,m.foundation,0xb8a48b,1.55);
  door(b,m,entry,1.24,frame);
  for(const u of groundWindows)filledWindow(b,m,u,1.57,-.072,1.07,1.47,{frame,lit:rng()>.61,arched:brickWall});
  for(let level=0;level<storeys;level++){
    const y=ground+story*(level+.49);
    const opening=1.66;
    face(ground+story*(level+.5),story,bays.map(u=>aperture(u,y,1.03,opening)));
    for(const u of bays)filledWindow(b,m,u,y,-.073,1.03,opening,
      {frame,lit:rng()>.68,shutters:!brickWall,arched:brickWall});
    b.box(0,ground+story*level+.037,.055,width+.066,.107,.232,m.trim,stone,1.75);
    if(brickWall)b.box(0,y-.93,.035,width+.02,.062,.183,m.trim,stone,1.55);
  }
  for(const u of [-width/2+.16,width/2-.16]){
    b.box(u,h/2,.038,.264,h-.17,.177,m.trim,stone,1.95);
    if(brickWall)for(let y=.78;y<h-.45;y+=.565)b.box(u,y,.087,.355,.152,.156,m.trim,stone,1.5);
  }
  b.box(0,h,.061,width+.25,.181,.318,m.trim,stone,1.83);
  b.box(0,h+.105,.051,width+.27,.069,.351,m.trim,stone,1.83);

  const roofing=roof==='tiles'?m.surface({color:0x805d4e,map:m.slate.map,roughness:.92}):m.slate;
  const lean=.39;
  const roofPlate=new T.PlaneGeometry(width+.22,2.18);
  roofPlate.rotateX(-Math.PI/2+lean);
  b.place(roofPlate,roofing,0,h+.53,-.973,1,1,1,0,roof==='tiles'?0x9b6e56:0x89969d,1.6);
  roofPlate.dispose();
  b.box(0,h+.61,-2.95,width+.02,.975,2.35,roofing,0x8a8e8d,1.7);
  for(let u=-width/2+.2;u<width/2-.13;u+=roof==='tiles'?.35:.65){
    b.line([u,h+.125,.055],[u,h+.96,-1.982],.013,roofing,roof==='tiles'?0xb08065:0x859298);
  }
  b.line([-width/2-.10,h+.132,.09],[width/2+.10,h+.132,.09],.043,m.zinc);
  const pipe=width/2-.32;
  b.line([pipe,.45,.154],[pipe,h+.11,.154],.038,m.zinc);
  for(let y=.8;y<h-1;y+=2.2)b.box(pipe,y,.132,.094,.032,.099,m.iron);
  for(const u of [-width*.28,width*.30]){
    const top=h+1.40+rng()*.46;
    b.box(u,top-.52,-1.89,.43,1.04,.54,brick,0xba9e89,.68);
    b.box(u,top,-1.89,.56,.108,.67,m.trim,stone,1.1);
    b.post(u,top+.178,-1.89,.089,.32,m.pot,0x9d7363);
  }
  b.finish();
}

function placement(a,b) {
  const dx=b[0]-a[0],dz=b[1]-a[1];
  return {x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,width:Math.hypot(dx,dz)};
}

function polygon(b,material,outline,y,tint,tile) {
  const points=outline.map(([x,z])=>new T.Vector2(x,-z));
  const shape=new T.Shape(points);
  const geometry=new T.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI/2);
  b.place(geometry,material,0,y,0,1,1,1,0,tint,tile);
  geometry.dispose();
}

function paving(b,m,granite) {
  const east=[[-.17,22],[.05,13],[.71,3.0],[1.35,-2.1],[1.79,-5.65],[1.32,-10.45],
    [.63,-14.6],[-.35,-18.7],[-1.67,-25],[-2.4,-42]];
  const west=[[-3.97,22],[-3.81,13],[-3.10,3.0],[-2.48,-2.1],[-2.06,-5.65],[-2.54,-10.45],
    [-3.24,-14.6],[-4.27,-18.7],[-5.5,-25],[-6.17,-42]];
  b.flat(.2,.074,-8,33,68,granite,0xaaa9a6,1.31);
  polygon(b,granite,[...east,...west.slice().reverse()],.081,0xc6c5c1,1.43);
  const laneEdge=m.surface({color:0xb6aa99,map:m.curb.map,roughness:.85},true);
  for(const side of [east,west]){
    for(let i=1;i<side.length;i++){
      const [ax,az]=side[i-1], [bx,bz]=side[i];
      const length=Math.hypot(ax-bx,az-bz);
      const n=Math.ceil(length/.66);
      const heading=Math.atan2(bx-ax,bz-az);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        b.box(ax+(bx-ax)*t,.086,az+(bz-az)*t,.158,.057,length/n-.009,laneEdge,0xf5efe5,1.8,heading);
      }
    }
  }
  polygon(b,granite,[[1.83,-4.4],[5.05,-4.4],[6.72,-6.28],[6.72,-17.44],
    [4.96,-17.44],[2.94,-15.78],[1.37,-10.45]],.113,0xefe1c8,1.43);
  b.flat(4.87,.119,-12.05,3.68,7.89,m.paving,0xdfd8cb,2.15);
  const joints=m.surface({color:0x7a7368,roughness:1},true);
  for(let z=-15.97;z<-8.19;z+=.49){
    b.flat(4.86,.120,z,3.70,.012,joints);
    for(let i=0;i<6;i++){
      const x=3.08+i*.619+(Math.floor((z+16)/.49)%2)*.21;
      if(x<6.69)b.flat(x,.121,z+.244,.011,.49,joints);
    }
  }
  for(const [x,z] of [[2.45,-5.7],[2.37,-11.61],[1.61,-15.31],[.44,4.66],[-2.90,3.9]]){
    b.post(x,.136,z,.077,.072,m.iron);
    b.post(x,.424,z,.043,.55,m.iron);
    b.post(x,.72,z,.067,.088,m.iron);
  }
  b.box(1.09,.099,2.76,.73,.035,.272,m.iron);
  for(let j=0;j<7;j++)b.box(.79+j*.10,.119,2.76,.043,.012,.242,m.zinc);
}

function lantern(parent,m,lamps,x,z,yaw,y,powered) {
  const group=alongWall(parent,x,z,yaw);
  const b=new Batch(group);
  b.box(0,y+.21,.052,.175,.315,.09,m.iron);
  let last;
  for(let i=0;i<=10;i++){
    const p=[0,y+.20+.14*Math.sin(i*Math.PI/10),.092+i*.041];
    if(last)b.line(last,p,.024,m.iron);
    last=p;
  }
  b.post(0,y+.156,.50,.153,.060,m.iron);
  b.post(0,y-.203,.50,.104,.052,m.iron);
  b.post(0,y-.030,.50,.094,.337,m.lamp,0xdfc5a2);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4;
    b.line([.098*Math.cos(a),y-.195,.50+.098*Math.sin(a)],
      [.143*Math.cos(a),y+.143,.50+.143*Math.sin(a)],.012,m.iron);
  }
  if(powered){
    const light=new T.PointLight(0xffc292,0,8.8,2);
    light.position.set(0,y-.159,.64);
    group.add(light);
    lamps.push(light);
  }
  b.finish();
}

function bench(parent,m,x,z,yaw) {
  const group=alongWall(parent,x,z,yaw);
  const b=new Batch(group);
  const wood=0x677361;
  for(const u of [-.75,.75]){
    for(const zz of [-.18,.165]){
      b.line([u,floor+.012,zz],[u,floor+.425,zz*.9],.032,m.iron);
      b.box(u,floor+.035,zz,.139,.034,.149,m.iron);
    }
    b.line([u,floor+.375,-.175],[u,floor+.92,-.249],.027,m.iron);
  }
  for(let i=0;i<5;i++){
    b.box(0,floor+.44,-.16+i*.079,1.91,.037,.068,m.wood,wood);
    if(i<4)b.box(0,floor+.59+i*.088,-.216-i*.011,1.91,.073,.034,m.wood,wood);
  }
  b.flat(0,floor+.005,.01,2.08,.75,m.shade);
  b.finish();
}

function planter(parent,m,treesModel,x,z,seed,{small=false,scale=1}={}) {
  const group=alongWall(parent,x,z,0);
  const b=new Batch(group);
  const rng=randomSource(seed);
  const w=small?.62:1.27,d=small?.53:1.24,h=small?.33:.28;
  const earth=floor+h;
  b.box(0,floor+h/2,0,w,h,d,m.foundation,0x8a826b,1.2);
  b.flat(0,earth+.005,0,w-.14,d-.14,m.dust,0x7c6550);
  for(const side of [-1,1]){
    b.box(side*(w/2-.037),earth,0,.091,.046,d+.034,m.trim,stone,1.2);
    b.box(0,earth,side*(d/2-.037),w-.11,.046,.091,m.trim,stone,1.2);
  }
  if(small){
    const leaf=new T.IcosahedronGeometry(1,1);
    for(let i=0;i<31;i++){
      const a=rng()*Math.PI*2, r=Math.sqrt(rng())*.235;
      const y=earth+.06+(1-r/.37)*(.15+rng()*.32);
      const px=Math.cos(a)*r,pz=Math.sin(a)*r*.77;
      b.line([px*.43,earth,pz*.43],[px,y,pz],.005,m.bark,0x6b6941);
      b.place(leaf,m.leaf,px,y,pz,.09+rng()*.062,.060+rng()*.054,.075+rng()*.066,rng()*3,
        [0x59613b,0x708150,0x495f3b,0x6e7851][i%4]);
    }
    leaf.dispose();
  }else treesModel?.place(parent,{x,y:earth,z,scale,seed,quality:1,wallReach:2.4});
  b.flat(0,floor+.006,0,w*1.9,d*1.9,m.shade);
  b.finish();
}

export async function buildPlace(parent,m,low,treesModel,featuredShop) {
  const brick=await photoMaterial(m,'brique.webp',{color:0xdecdc6,roughness:.88,bumpScale:.018},low);
  brick.userData.tile=.68;
  const granite=await photoMaterial(m,'paves.webp',{color:0xe3e0da,roughness:.84,bumpScale:.035},low);
  const shops={},lamps=[];
  const ground=new T.Group();
  const b=new Batch(ground);
  paving(b,m,granite);
  parent.add(ground);
  b.finish();

  const east=[
    [[4.75,20],[4.53,8.8],{wall:'ochre',storeys:2,frame:0x676e60}],
    [[4.53,8.8],[4.98,-.30],{wall:'brick',storeys:2,frame:0x525750}],
    [[4.98,-.30],[6.72,-5.7],{wall:'plaster',storeys:1,frame:0x666c55}],
    [[6.72,-18.70],[5.42,-28.15],{wall:'ochre',storeys:2,frame:0x57594c,roof:'tiles'}],
    [[5.42,-28.15],[4.79,-39.23],{wall:'brick',storeys:2,frame:0x414f52}]
  ];
  const west=[
    [[-5.52,20],[-5.38,8.1],{wall:'brick',storeys:2,frame:0x445453}],
    [[-5.38,8.1],[-4.69,-3.52],{wall:'plaster',storeys:2,frame:0x697165}],
    [[-4.69,-3.52],[-5.12,-13.08],{wall:'brick',storeys:1,frame:0x6b5851,roof:'tiles'}],
    [[-5.12,-13.08],[-6.10,-23.78],{wall:'ochre',storeys:2,frame:0x686b50}],
    [[-6.10,-23.78],[-7.66,-37.4],{wall:'plaster',storeys:2,frame:0x526067}]
  ];
  for(const [side,list] of [[1,east],[-1,west]]){
    for(const [index,[a,b,finish]] of list.entries()){
      const segment=placement(a,b);
      shortBuilding(parent,m,brick,{...segment,...finish,seed:334+side*87+index*73,
        yaw:-side*Math.PI/2+Math.atan2(b[0]-a[0],a[1]-b[1])});
    }
  }
  shortBuilding(parent,m,brick,{x:-7.6,z:-40.11,yaw:.15,width:11.7,storeys:2,wall:'brick',frame:0x5c6868,seed:291});
  shortBuilding(parent,m,brick,{x:4.10,z:-41.20,yaw:.06,width:11.8,storeys:3,wall:'plaster',frame:0x626951,seed:953});

  buildBuilding(parent,m,1,-18.7,-5.7,{
    kind:2,floors:2,storefront:'atelier',accent:2,seed:2187,wall:brick,balconies:false,
    position:[storefront.x,0,storefront.z],streetSign:'RUE DES CALQUES'
  },shops,low,undefined,featuredShop);

  for(const [x,z,yaw,y] of [[4.76,1.22,-1.58,3.22],[6.53,-6.1,-Math.PI/2,3.18],
    [-4.90,-5.3,1.62,3.03],[-5.67,-18.9,1.57,3.14],[5.22,-28.82,-1.54,3.08]]){
    lantern(parent,m,lamps,x,z,yaw,y,!low||z>-10);
  }
  planter(parent,m,treesModel,2.64,-7.02,317,{scale:.68});
  planter(parent,m,treesModel,-3.97,-18.01,417,{scale:.79});
  planter(parent,m,treesModel,1.65,5.39,613,{scale:.54});
  planter(parent,m,treesModel,5.13,-16.82,633,{small:true});
  planter(parent,m,treesModel,5.41,-5.05,943,{small:true});
  bench(parent,m,3.17,-9.52,-.36);
  bench(parent,m,-3.92,-17.1,1.36);
  await shops.prepare();
  return {shops,lamps};
}

import {T, Batch, randomSource} from '../projets/geometry.mjs';
import {roundel} from './textures.mjs';
import {levels} from './plan.mjs';

const {hall:HALL, platform:PLAT} = levels;
export const HALL_CEIL=-.5, PLAT_CEIL=-9.8;

export function surfaces(m, tex, own) {
  const std=props=>own(new T.MeshStandardMaterial(props));
  const S={
    concrete:m.surface({map:tex.concrete,color:0xffffff,roughness:.93}),
    ceil:m.surface({map:tex.concreteDark,color:0xd8d6d2,roughness:.95}),
    white:m.surface({color:0xe2dfd8,roughness:.82,map:tex.concrete}),
    floorDark:m.surface({map:tex.floorDark,color:0xffffff,roughness:.28,metalness:.08,envMapIntensity:.5}),
    floorLight:m.surface({map:tex.floorLight,color:0xffffff,roughness:.5,envMapIntensity:.35}),
    tile:m.surface({map:tex.tileWhite,color:0xcfcdc6,roughness:.4,envMapIntensity:.3}),
    terracotta:m.surface({map:tex.terracotta,color:0xffffff,roughness:.7}),
    tactile:m.surface({map:tex.tactile,color:0xffffff,roughness:.8}),
    steel:m.surface({color:0xc3c6ca,roughness:.3,metalness:.9,envMapIntensity:1.1}),
    brass:m.surface({color:0xcaa966,roughness:.26,metalness:.88,envMapIntensity:1.1}),
    rubber:m.surface({color:0x16181a,roughness:.7}),
    fluted:m.surface({map:tex.fluting,color:0xffffff,roughness:.36,metalness:.85,envMapIntensity:1.2}),
    black:m.black, iron:m.iron,
    granite:m.surface({color:0x9a9791,roughness:.38,metalness:.05,map:tex.floorLight}),
    turq:m.surface({color:0x0c2523,roughness:.4,emissive:0x27f0e0,emissiveIntensity:1.9}),
    tube:m.surface({color:0xffffff,roughness:.5,emissive:0xf4f7ff,emissiveIntensity:2.6}),
    warm:m.surface({color:0x2a2018,roughness:.5,emissive:0xffcf92,emissiveIntensity:1.7}),
    screen:m.surface({color:0x08121f,roughness:.5,emissive:0x2c78ff,emissiveIntensity:1.5}),
    ballast:m.surface({map:tex.concreteDark,color:0x6b6a66,roughness:1}),
    rail:m.surface({color:0x8f9296,roughness:.4,metalness:.8}),
    sleeper:m.surface({color:0x55524d,roughness:.9}),
    glassPane:std({color:0x9fb6c4,roughness:.06,metalness:.1,transparent:true,opacity:.2,depthWrite:false,envMapIntensity:1.6}),
    signBlue:m.surface({color:0x18305e,roughness:.5,emissive:0x1b4fb8,emissiveIntensity:.6})
  };
  S.std=std; S.surface=m.surface;
  return S;
}

function sign(tex, text, w, h, {bg='#1c2d63', fg='#fff', pictos=true}={}) {
  return tex.sign(1024,Math.round(1024*h/w),(ctx,cw,ch)=>{
    ctx.fillStyle=bg; ctx.fillRect(0,0,cw,ch);
    ctx.fillStyle=fg;
    ctx.font='800 '+Math.floor(ch*.36)+'px "DisplayManrope", system-ui, sans-serif';
    ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.fillText(text,cw*.05,ch*.52);
    if(pictos){
      const r=ch*.2, x0=cw*.62;
      roundel(ctx,x0,ch*.5,r,'#e2231a','A');
      roundel(ctx,x0+r*2.4,ch*.5,r,'#ffcd00','1','#222');
      roundel(ctx,x0+r*4.8,ch*.5,r,'#0064b0','T2');
      roundel(ctx,x0+r*7.2,ch*.5,r,'#e2e2e2','L','#1a3a7a');
    }
  });
}
function textSign(tex, lines, w, h, bg='#1b2a55'){
  return tex.sign(1024,Math.round(1024*h/w),(ctx,cw,ch)=>{
    ctx.fillStyle=bg; ctx.fillRect(0,0,cw,ch);
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.textBaseline='middle';
    lines.forEach((line,i)=>{
      ctx.font=(i?'600 ':'800 ')+Math.floor(ch*(i?.2:.34))+'px "DisplayManrope", system-ui, sans-serif';
      ctx.fillText(line,cw*.06,ch*(lines.length===1?.5:i?.74:.34));
    });
  });
}
function panel(parent, map, x,y,z, w,h, {emissive=1,yaw=0,own,toneMapped=false}={}) {
  const mat=own(new T.MeshBasicMaterial({map,toneMapped}));
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  mesh.position.set(x,y,z); mesh.rotation.y=yaw;
  parent.add(mesh);
  return mesh;
}
function lit(parent, tex, x,y,z, w,h, yaw, S, map, intensity, own){
  const mat=own(new T.MeshStandardMaterial({color:0x101010,emissive:0xffffff,emissiveMap:map,emissiveIntensity:intensity,roughness:.4}));
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  mesh.position.set(x,y,z); mesh.rotation.y=yaw;
  parent.add(mesh);
  return {mesh,mat};
}

// Sloped escalator: local -z is the travel direction, so it can be placed by its two ends.
export function escalator(parent, S, own, x, from, to, stepsMap) {
  const g=new T.Group();
  const dz=to.z-from.z, dy=to.y-from.y;
  const length=Math.hypot(dy,dz);
  g.position.set(x,from.y,from.z);
  g.rotation.x=Math.atan2(dy,-dz);
  const stepTex=stepsMap;
  const stepMat=own(new T.MeshStandardMaterial({map:stepTex,color:0xffffff,roughness:.42,metalness:.55}));
  const deck=new T.Mesh(new T.PlaneGeometry(1.05,length),stepMat);
  deck.rotation.x=-Math.PI/2; deck.position.set(0,0,-length/2);
  g.add(deck);
  const box=(w,h,d,mat,px,py,pz)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(px,py,pz);mesh.castShadow=true;g.add(mesh);return mesh;};
  const bright=own(new T.MeshStandardMaterial({color:0xcaa966,roughness:.26,metalness:.88,envMapIntensity:1.2}));
  const rub=own(new T.MeshStandardMaterial({color:0x15171a,roughness:.7}));
  for(const side of [-1,1]){
    box(.1,.92,length,bright,side*.64,.46,-length/2);
    box(.07,.06,length,rub,side*.64,.95,-length/2);
  }
  box(1.5,.5,length,own(new T.MeshStandardMaterial({color:0x2a2c2e,roughness:.7})),0,-.28,-length/2);
  parent.add(g);
  return {group:g,stepMat,length};
}

export function buildCity(parent, S, tex, own, low) {
  const b=new Batch(parent);
  const rng=randomSource(7);
  const extras={updates:[],lit:[],lamps:[]};

  // ── Parvis ─────────────────────────────────────────────────────────────
  b.flat(0,0,12,200,96,S.granite,0xffffff,2.6);
  for(const z of [-6,10,28])b.box(0,.004,z,200,.01,.2,S.black);
  for(const x of [-12,12,30,-30])b.box(x,.004,12,.2,.01,96,S.black);
  // roof of everything below the parvis
  b.box(0,-.25,-100,200,.5,130,S.ceil,0xffffff,5);
  // stair well walls
  for(const side of [-1,1]){
    b.box(side*3.75,-4.5,-39.5,.3,9,19,S.granite,0xffffff,2);
    b.box(side*3.75,-4.5,-39.5,.12,9,19,S.steel);
  }
  // ── Calder-Miró canopy: steel frame and glass sloping towards the parvis ──
  const roofZ0=-22, roofZ1=-36, postH=3.1;
  for(const x of [-6.6,-3.7,3.7,6.6])for(const z of [roofZ0,roofZ1]){
    b.post(x,postH/2,z,.09,postH+(z===roofZ1?.5:0),S.steel);
  }
  for(const x of [-6.6,6.6])b.box(x,3.16,(roofZ0+roofZ1)/2,.14,.14,roofZ0-roofZ1,S.steel);
  for(const x of [-3.7,3.7])b.box(x,3.16,(roofZ0+roofZ1)/2,.12,.12,roofZ0-roofZ1,S.steel);
  for(let i=0;i<=6;i++){
    const x=-6.6+i*2.2;
    b.box(x,3.46,(roofZ0+roofZ1)/2,.07,.07,roofZ0-roofZ1,S.steel);
    if(i<6)b.line([x,3.3,roofZ0],[x+2.2,3.5,roofZ1],.025,S.steel);
  }
  for(const z of [roofZ0,roofZ1])b.box(0,3.5,z,13.4,.1,.1,S.steel);
  for(let i=0;i<6;i++){
    const x=-6.6+i*2.2+1.1;
    const pane=new T.Mesh(new T.PlaneGeometry(2.1,roofZ0-roofZ1),S.glassPane);
    pane.rotation.x=-Math.PI/2+.0143;
    pane.position.set(x,3.4,(roofZ0+roofZ1)/2);
    parent.add(pane);
  }
  // side screens: glass left, metal grille right
  b.box(-6.65,1.3,(roofZ0+roofZ1)/2,.06,2.6,roofZ0-roofZ1,S.glassPane);
  for(let z=roofZ0-.2;z>roofZ1;z-=.28)b.box(6.65,1.3,z,.03,2.6,.03,S.iron);
  b.box(6.65,2.6,(roofZ0+roofZ1)/2,.05,.06,roofZ0-roofZ1,S.iron);
  b.box(6.65,.04,(roofZ0+roofZ1)/2,.05,.06,roofZ0-roofZ1,S.iron);
  // pale sign blade over the entrance
  const blade=sign(tex,'La Défense',9,1.1,{bg:'#3a2a74'});
  panel(parent,blade,0,3.0,roofZ0+.01,9,1.1,{own});
  b.box(0,3.0,roofZ0-.045,9.1,1.2,.05,S.steel);
  // railings around the well on the parvis
  for(const x of [-4.1,4.1])b.box(x,.5,-16,.05,1,12,S.steel);
  // lamp posts
  for(const [x,z] of [[-12,6],[12,6],[-13,-12],[13,-12]]){
    b.post(x,3.2,z,.07,6.4,S.iron);
    b.box(x,6.45,z,.5,.1,.5,S.tube);
    extras.lamps.push([x,6.2,z]);
  }
  // benches and planters
  for(const [x,z] of [[-9,-8],[9,-8],[-9,0],[9,0]]){
    b.box(x,.45,z,2,.08,.5,S.iron); b.box(x,.75,z-.27,2,.5,.06,S.iron);
    b.box(x-.8,.22,z,.08,.44,.45,S.iron); b.box(x+.8,.22,z,.08,.44,.45,S.iron);
  }

  // ── Towers and the Arch as a backdrop ───────────────────────────────
  const towerMat=m=>0;
  const towers=[
    [-46,-24,22,110,24],[-58,-70,26,150,26],[-40,-96,20,92,22],[46,-30,24,120,22],[58,-84,28,160,28],[42,-110,22,96,22],
    [-70,10,20,70,22],[70,6,20,64,22],[-18,-190,40,70,30],[22,-200,46,120,34],[0,-250,60,140,40]
  ];
  const tower=S.surface({map:tex.windowTower,color:0xffffff,roughness:.28,metalness:.35,
    emissiveMap:tex.windowGlow,emissive:0xffdca0,emissiveIntensity:0,envMapIntensity:1.1});
  tower.userData.noCast=false;
  extras.towerMat=tower;
  for(const [x,z,w,h,d] of towers)b.box(x,h/2,z,w,h,d,tower,0xffffff,24);
  // the Arch: four slabs around the opening
  const stone=S.surface({color:0xe9e7e1,roughness:.62});
  const ax=-95, az=-150, aw=106, ah=112, ad=108, th=21;
  b.box(ax,ah-th/2,az,aw,th,ad,stone);
  b.box(ax,th/2,az,aw,th,ad,stone);
  b.box(ax-aw/2+th/2,ah/2,az,th,ah,ad,stone);
  b.box(ax+aw/2-th/2,ah/2,az,th,ah,ad,stone);
  b.box(ax,ah/2,az-ad/2+.6,aw-2*th+.2,ah-2*th+.2,.3,tower,0xaab4bd,18);

  // ── Hall Cœur Transport ─────────────────────────────────────────────
  const hx=20, z0=-49, z1=-114;
  const zc=(z0+z1)/2, hl=z0-z1;
  // escalators from the canopy down to the hall (two flights and a landing)
  b.flat(0,-4.5,-39.5,3.6,3.2,S.granite,0xffffff,1.8);
  b.box(0,-4.55,-39.5,3.6,.1,3.2,S.concrete);
  // floor
  const zS=-106, shaft=1.9;
  b.flat(0,HALL,(z0+zS)/2,2*hx,z0-zS,S.floorLight,0xffffff,3.2);
  b.flat(0,HALL+.006,(z0+zS)/2,19,z0-zS,S.floorDark,0xffffff,3.2);
  b.flat(0,HALL+.011,(z0+zS)/2,.5,z0-zS,S.floorLight,0xffffff,1);
  for(const sx of [-1,1]){
    const wx=(hx+shaft)/2*sx, ww=hx-shaft, dx=(9.5+shaft)/2*sx, dw=9.5-shaft;
    b.flat(wx,HALL,(zS+z1)/2,ww,zS-z1,S.floorLight,0xffffff,3.2);
    b.flat(dx,HALL+.006,(zS+z1)/2,dw,zS-z1,S.floorDark,0xffffff,3.2);
    b.box(sx*(shaft+.1),HALL-2.5,(zS+z1)/2,.2,5,zS-z1,S.granite,0xffffff,2);
    b.box(sx*(shaft+.2),HALL+.5,(zS+z1)/2,.04,1,zS-z1,S.steel);
  }
  // opening for the stair down to the platforms
  // ceiling grid of concrete ribs
  b.box(0,HALL_CEIL-.1,zc,2*hx,.2,hl,S.ceil,0xffffff,5);
  for(let z=z0-1.5;z>z1;z-=3)b.box(0,HALL_CEIL-.6,z,2*hx,.7,.5,S.concrete,0xffffff,3);
  for(let z=z0-6;z>z1;z-=12)b.box(0,HALL_CEIL-1.45,z,2*hx,1.5,1.0,S.white,0xffffff,3);
  for(const x of [-10,10])b.box(x,HALL_CEIL-1.3,zc,1.0,1.4,hl,S.white,0xffffff,3);
  for(const x of [-5,5])b.box(x,HALL_CEIL-1.75,zc,.22,.07,hl-4,S.tube);
  for(let z=z0-6;z>z1;z-=12)b.box(0,HALL_CEIL-2.25,z+.55,36,.07,.12,S.tube);
  // columns
  for(const x of [-10,10])for(let z=z0-6;z>z1;z-=12){
    b.box(x,(HALL+HALL_CEIL-1.9)/2,z,.95,HALL_CEIL-1.9-HALL,.95,S.white);
    b.box(x,HALL+.15,z,1.1,.3,1.1,S.granite,0xffffff,1);
  }
  // side walls, terracotta bands and lit advertising panels
  for(const side of [-1,1]){
    b.box(side*(hx+.2),(HALL+HALL_CEIL)/2,zc,.4,HALL_CEIL-HALL,hl,S.concrete,0xffffff,4);
    b.box(side*(hx-1.0),HALL+2.9,zc,.2,5.8,hl,S.terracotta,0xffffff,2.6);
    b.box(side*(hx-.8),HALL+.15,zc,.5,.3,hl,S.black);
  }
  const adHues=[210,285,150,350,30,190];
  let k=0;
  for(const side of [-1,1])for(let z=z0-6;z>z1+4;z-=12){
    const map=tex.ad(100+k,adHues[k%adHues.length]);
    const {mat}=lit(parent,tex,side*(hx-1.18),HALL+5.4,z,4.4,2.6,-side*Math.PI/2,S,map,1.3,own);
    extras.lit.push(mat);
    // warm shop window between the pilasters
    b.box(side*(hx-1.15),HALL+2.0,z,.08,3.0,5.2,S.warm);
    b.box(side*(hx-1.18),HALL+.7,z,.1,.9,5.4,S.steel);
    k++;
  }
  // far wall behind the stairs
  b.box(0,(HALL+HALL_CEIL)/2,z1-.2,2*hx,HALL_CEIL-HALL,.4,S.concrete,0xffffff,4);
  // round ticket kiosks with turquoise bands and a railed deck
  for(const x of [-6.5,6.5]){
    const z=-74;
    b.post(x,HALL+.25,z,3.55,.5,S.black);
    b.post(x,HALL+1.75,z,3.4,2.5,S.white);
    b.post(x,HALL+2.55,z,3.48,.5,S.turq);
    b.post(x,HALL+3.15,z,3.55,.14,S.steel);
    for(let i=0;i<22;i++){
      const a=i/22*Math.PI*2;
      b.post(x+Math.cos(a)*3.4,HALL+3.75,z+Math.sin(a)*3.4,.025,1.2,S.steel);
    }
    for(let i=0;i<22;i++){
      const a=i/22*Math.PI*2, c=(i+1)/22*Math.PI*2;
      b.line([x+Math.cos(a)*3.4,HALL+4.35,z+Math.sin(a)*3.4],[x+Math.cos(c)*3.4,HALL+4.35,z+Math.sin(c)*3.4],.03,S.steel);
    }
    for(let i=0;i<8;i++){
      const a=Math.PI*.12+i*Math.PI*.2;
      const px=x+Math.cos(a+Math.PI*(x<0?0:1))*3.45, pz=z+Math.sin(a+Math.PI*(x<0?0:1))*3.45;
      b.box(px,HALL+1.35,pz,.08,.9,.55,S.screen);
    }
  }
  // blue signage hung over the gate line
  const access=textSign(tex,['Accès aux trains','Quais Transilien · niveau -1'],7,1.2,'#19306a');
  panel(parent,access,-9.2,HALL+3.7,-99.6,6,1.03,{own});
  panel(parent,sign(tex,'RER A · Métro 1',7,1,{bg:'#1b2a55'}),6.8,HALL+5.5,-60,7,1,{own});
  // gate line
  for(const sx of [-1,1])for(let i=0;i<6;i++){
    const x=sx*(.62+i*1.18);
    b.box(x,HALL+.6,-100,.26,1.2,1.5,S.steel);
    b.box(x,HALL+1.22,-100,.2,.05,1.2,S.rubber);
    b.box(x,HALL+1.0,-99.2,.14,.14,.04,S.tube);
  }
  b.box(0,HALL+.01,-100,.1,.01,2,S.tube);
  // hall stairs shaft: floor opening, side walls, ceiling above the platform stair
  return {b,extras,escalatorSpecs:{}};
}

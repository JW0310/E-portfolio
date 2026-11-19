import * as T from './vendor/three.module.min.js';
await Promise.all([
  document.fonts.load('400 94px Anton','CADRER IA PROTOTYPER RESTITUER'),
  document.fonts.load('800 36px Manrope','Sources et critères à vérifier')
]);

const duration=33;
const scene=new T.Scene();
scene.fog=new T.FogExp2('#18283b',.017);
const camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.13,225);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.19;
renderer.debug.onShaderError=(gl,program)=>{throw Error(gl.getProgramInfoLog(program));};
document.body.append(renderer.domElement);

const V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=T.MathUtils.lerp;
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const random=i=>{const n=Math.sin(i*193.71+82.5)*43758.5453;return n-Math.floor(n);};
const cobalt='#8bbdff', lime='#dff58c', amber='#ffb98e', lilac='#b6a2fb', pale='#edf5ff';
const cube=new T.BoxGeometry(1,1,1);
const standard=(color,metalness=.38,roughness=.43,emissive='#081f32',strength=.35)=>
  new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:strength});
const enamel=standard('#2a4262');
const edgeMetal=standard('#547896',.53,.36);
const graphite=standard('#132739',.24,.64);
const rose=standard('#8b654b',.47,.38,'#311f22',.55);
const glass=new T.MeshPhysicalMaterial({color:'#7eafff',opacity:.26,transparent:true,side:T.DoubleSide,
  clearcoat:1,metalness:.39,roughness:.21,depthWrite:false});
const whiteGlass=new T.MeshPhysicalMaterial({color:'#bca4ee',opacity:.28,transparent:true,side:T.DoubleSide,
  clearcoat:1,metalness:.35,roughness:.23,depthWrite:false});
const bright=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,toneMapped:false,transparent:opacity<1,depthWrite:opacity>=1});
function add(parent,object,x=0,y=0,z=0){object.position.set(x,y,z);parent.add(object);return object;}
function group(parent=scene,x=0,y=0,z=0){return add(parent,new T.Group(),x,y,z);}
function box(parent,material,x,y,z,w,h,d){
  const mesh=add(parent,new T.Mesh(cube,material),x,y,z);
  mesh.scale.set(w,h,d);return mesh;
}
function contour(parent,geometry,material,color,x=0,y=0,z=0,opacity=.7){
  const model=add(parent,new T.Mesh(geometry,material),x,y,z);
  model.add(new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({
    color,opacity,transparent:true,toneMapped:false,depthWrite:false
  })));
  return model;
}
function wire(parent,points,color,opacity=.65){
  const geometry=new T.BufferGeometry().setFromPoints(points);
  return add(parent,new T.Line(geometry,new T.LineBasicMaterial({
    color,opacity,transparent:true,depthWrite:false,toneMapped:false
  })));
}
function wireTube(parent,points,color,radius=.03,segments=82,opacity=.7){
  const curve=new T.CatmullRomCurve3(points);
  const mesh=add(parent,new T.Mesh(new T.TubeGeometry(curve,segments,radius,6,false),bright(color,opacity)));
  return {curve,mesh,segments};
}
function openTube(tube,amount){tube.mesh.geometry.setDrawRange(0,Math.floor(tube.segments*clamp(amount))*36);}
function ring(parent,radius,height,color,opacity=.67,sweep=2*Math.PI,start=0){
  const points=Array.from({length:112},(_,i)=>{
    const a=start+sweep*i/111;return V(radius*Math.cos(a),height,radius*Math.sin(a));
  });
  return wire(parent,points,color,opacity);
}
function cyl(parent,material,x,y,z,top,bottom,h,segments=40){
  return add(parent,new T.Mesh(new T.CylinderGeometry(top,bottom,h,segments),material),x,y,z);
}

const key=new T.DirectionalLight('#d0e8ff',2.6);
key.position.set(-14,21,14);
const secondary=new T.DirectionalLight('#a8a9fc',2.45);
secondary.position.set(13,8,-19);
const accent=new T.DirectionalLight('#ffbb9a',1.1);
accent.position.set(1,-2,11);
scene.add(key,secondary,accent,new T.HemisphereLight('#aac8ff','#42304e',1.45));
const haze= new T.Mesh(new T.SphereGeometry(170,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;
  void main(){
    vec3 ray=normalize(d);
    float horizon=exp(-abs(ray.y-.015)*7.);
    float bloom=pow(max(0.,dot(ray,normalize(vec3(.44,.02,-.9)))),10.);
    vec3 ink=mix(vec3(.006,.011,.024),vec3(.023,.050,.090),horizon);
    gl_FragColor=vec4(ink+vec3(.028,.017,.054)*bloom*horizon,1.);
    #include <colorspace_fragment>
  }`
}));
haze.renderOrder=-30;
scene.add(haze);

const lightCanvas=document.createElement('canvas');
lightCanvas.width=lightCanvas.height=128;
const lightContext=lightCanvas.getContext('2d');
const grad=lightContext.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#ffffffd7');
grad.addColorStop(.14,'#ffffff7a');
grad.addColorStop(.46,'#ffffff20');
grad.addColorStop(1,'#ffffff00');
lightContext.fillStyle=grad;
lightContext.fillRect(0,0,128,128);
const glowMap=new T.CanvasTexture(lightCanvas);
function light(parent,x,y,z,color,size,opacity=.7){
  const item=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity,blending:T.AdditiveBlending,
    depthWrite:false,toneMapped:false}));
  item.scale.set(size,size,1);return add(parent,item,x,y,z);
}
function print(parent,w,h,x,y,z,label,headline,note,color){
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=350;
  const ctx=canvas.getContext('2d',{alpha:false});
  const fill=ctx.createLinearGradient(0,0,1200,350);
  fill.addColorStop(0,'#112740');fill.addColorStop(1,'#1c324b');
  ctx.fillStyle=fill;ctx.fillRect(0,0,1200,350);
  ctx.strokeStyle='#819fba';ctx.lineWidth=2.8;ctx.strokeRect(2,2,1196,346);
  ctx.fillStyle=color;ctx.fillRect(0,0,9,350);ctx.fillRect(52,56,35,4);
  ctx.font='800 30px Manrope';ctx.fillText(label,108,72,1018);
  ctx.font='400 102px Anton';ctx.fillStyle=pale;ctx.fillText(headline,52,199,1088);
  ctx.font='650 30px Manrope';ctx.fillStyle='#b9cde3';ctx.fillText(note,55,285,1057);
  for(let i=0;i<7;i++){
    const x=1022+i*18;
    ctx.fillStyle=i%3===0?color:'#5c82a1';ctx.fillRect(x,58,10,3);
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  box(parent,enamel,x,y,z-.10,w+.065,h+.065,.16);
  return add(parent,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,toneMapped:false})),x,y,z);
}
function plinth(parent,w,d,color){
  box(parent,graphite,0,.06,0,w+.85,.30,d+.82);
  box(parent,enamel,0,.35,0,w,.43,d);
  for(const side of [-1,1]){
    box(parent,edgeMetal,side*(w*.5-.08),.59,0,.15,.13,d);
    box(parent,edgeMetal,0,.59,side*(d*.5-.08),w,.13,.15);
  }
  box(parent,bright(color,.72),0,.64,d*.5+.022,w*.86,.035,.035);
}
// Facades, rooflines and window rhythms follow the city in Parcours.
const city=group();
const asphalt=standard('#101b2a',.19,.83,'#081724',.10);
const slate=standard('#213950',.40,.66,'#0b1f33',.20);
const steel=standard('#426481',.51,.45,'#0b1f33',.20);
box(city,asphalt,0,-.75,-81,420,1.4,380);

const gridVertices=[];
for(let x=-60;x<=60;x+=4)gridVertices.push(x,-.045,33,x,-.045,-177);
for(let z=-175;z<=33;z+=4)gridVertices.push(-60,-.045,z,60,-.045,z);
const grid=new T.BufferGeometry();
grid.setAttribute('position',new T.Float32BufferAttribute(gridVertices,3));
city.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:'#344d65',transparent:true,opacity:.42})));

const buildings=[];
const windows=[];
const roofs=[];
const pavements=[];
const streetMarks=[];
for(let row=0;row<26;row++){
  for(let column=-8;column<=8;column++){
    const seed=row*31+column+10;
    if((Math.abs(column)<2&&row<17)||random(seed)<.16)continue;
    const avenue=Math.abs(column)===2;
    const x=Math.sign(column)*(Math.abs(column)*6.1+(avenue?1.5:0))+(random(seed+.1)-.5)*1.8;
    const z=21-row*8+(random(seed+.2)-.5)*2.6;
    const w=2+2.6*random(seed+.3);
    const d=2.1+3.5*random(seed+.4);
    const heightRoll=random(seed+.5);
    const h=1.5+(avenue&&x<0?6.2:11)*heightRoll**1.65;
    pavements.push([x,-.045,z,w+.78,.073,d+.91,.55+random(seed+.9)*.41]);
    buildings.push([x,h/2,z,w,h,d,.55+random(seed+.6)*.42]);
    roofs.push([x,h+.07,z,w*.75,.13,d*.76,.7+random(seed+.7)*.27]);
    roofs.push([x+w*.13,h+.26,z-d*.14,w*.28,.25,d*.29,.71]);
    if(h>5){
      roofs.push([x-w*.23,h+.56,z-d*.21,.055,.98,.056,.87]);
      for(let y=1.2;y<h-.5;y+=2.68)roofs.push([x,y,z,w+.048,.05,d+.048,.45]);
    }
    for(let y=.63;y<h-.2;y+=.67){
      for(let bay=-1;bay<=1;bay++){
        const front=random(seed+y*23.7+bay*1.49);
        const side=random(seed+y*23.7+bay*1.49+.7);
        if(front>.57)windows.push([x+bay*w*.23,y,z+d/2+.018,w*.15,.115,.029,front]);
        if(side>.57)windows.push([x+(x>0?-1:1)*(w/2+.018),y,z+bay*d*.23,.029,.115,d*.15,side]);
      }
    }
  }
  for(const x of [-9.95,10.97]){
    for(let dash=0;dash<4;dash++)streetMarks.push([x,-.031,23-row*8-dash*2,.064,.019,.72,.45+.2*(dash===0)]);
  }
}

function cityInstances(rows,material,tint){
  const mesh=new T.InstancedMesh(cube,material,rows.length);
  const block=new T.Object3D();
  for(const [i,[x,y,z,w,h,d,value]] of rows.entries()){
    block.position.set(x,y,z);
    block.scale.set(w,h,d);
    block.updateMatrix();
    mesh.setMatrixAt(i,block.matrix);
    mesh.setColorAt(i,tint(value));
  }
  city.add(mesh);
}
cityInstances(buildings,slate,value=>new T.Color(value*.56,value*.71,value));
cityInstances(roofs,steel,value=>new T.Color(value*.75,value*.84,value));
cityInstances(pavements,slate,value=>new T.Color(value*.64,value*.71,value));
cityInstances(windows,bright('#ffffff'),value=>new T.Color(value>.95?'#d4a58d':'#748fae').multiplyScalar(value*.82));
cityInstances(streetMarks,bright('#ffffff'),value=>new T.Color('#7890ad').multiplyScalar(value));

const traceRail=wireTube(scene,[V(-4,.14,15),V(-3.8,.14,-5),V(-6.2,.14,-14),V(-5.1,.14,-26),
  V(-7.2,.14,-43),V(-6.2,.14,-57),V(-7,.14,-74),V(-5.1,.14,-90),V(-4.2,.14,-106)],
  '#b4ccec',.038,148,.55);
const ballast=new T.Mesh(new T.TubeGeometry(traceRail.curve,148,.079,4,false),slate);
ballast.position.y=-.072;
city.add(ballast);
for(let i=1;i<101;i++){
  const p=traceRail.curve.getPointAt(i/101);
  const tangent=traceRail.curve.getTangentAt(i/101);
  const tie=box(city,i%5===0?steel:slate,p.x,.035,p.z,.44,.045,.13);
  tie.rotation.y=Math.atan2(tangent.x,tangent.z);
}
const traceBead=light(scene,0,0,0,'#f6ce99',2.8,.8);

function tile(parent,x,y,z,w,d,color){
  const platform=group(parent,x,y,z);
  box(platform,graphite,0,-.12,0,w+.13,.24,d+.13);
  box(platform,enamel,0,.02,0,w,.12,d);
  box(platform,bright(color,.64),-w*.38,.09,0,.045,.035,d*.83);
  for(let i=0;i<4;i++){
    const line=(i===0?.75:.43+random(i*11.2+x)*.29)*w;
    box(platform,bright(i===0?color:cobalt,i===0?.83:.48),line*.5-w*.31,.091,-d*.28+i*d*.18,line,.021,.032);
  }
  return platform;
}
const planning=group(scene,2.6,0,-4.6);
plinth(planning,12.3,10.5,cobalt);
const taskTracks=[
  {z:1.7,color:amber,nodes:[-3.6,-1.27,1.43,3.68]},
  {z:0.0,color:cobalt,nodes:[-3.7,-.9,1.44,3.78]},
  {z:-1.7,color:lime,nodes:[-3.7,-1.39,1.44,3.78]}
];
const tasks=[];
for(const [row,{z,color,nodes}] of taskTracks.entries()){
  wire(planning,[V(-4.75,.78,z),V(4.7,.78,z)],'#759abc',.52);
  nodes.forEach((x,i)=>{
    const tileModel=tile(planning,x,.92,z,1.64,1.06,color);
    tasks.push({tileModel,x,z,row,i});
  });
}
for(const [x,z] of [[-4.9,-3.55],[-3.9,-3.52],[-2.9,-3.52]]){
  cyl(planning,edgeMetal,x,.89,z,.25,.32,.46);
  cyl(planning,bright(cobalt,.80),x,1.13,z,.17,.17,.035,16);
}
print(planning,7.8,2.25,0,2.03,4.68,'ATLAS / 05  ·  SITUATION ILLUSTRATIVE','CADRER',
  'OBJECTIF  ·  CRITÈRES  ·  ÉTAPES',cobalt);
const planTrack=wireTube(planning,[V(-4.7,.83,-2.9),V(-2.8,.83,-2.9),V(-.32,.83,-.43),V(2.15,.83,-.44),V(4.45,.83,2.4)],
  cobalt,.041,76,.79);
const planLight=light(planning,0,0,0,'#93c9ff',1.4,.83);

const lab=group(scene,2.6,0,-33);
plinth(lab,14.3,13.3,lilac);
cyl(lab,enamel,.5,.84,-.44,3.04,3.19,.46,64);
cyl(lab,graphite,.5,1.14,-.44,2.63,2.84,.20,64);
const lattice=group(lab,.5,3.04,-.44);
const hub=contour(lattice,new T.IcosahedronGeometry(1.81,1),whiteGlass,lilac,0,0,0,.87);
const hubShell=contour(lattice,new T.IcosahedronGeometry(2.26,0),glass,cobalt,0,0,0,.42);
const hubKernel=add(lattice,new T.Mesh(new T.IcosahedronGeometry(.58,1),standard('#cbb9ff',.16,.24,'#ae8fff',1.7)));
const hubLight=light(lattice,0,0,.34,'#ac97ff',7.9,.6);
const innerLights=[];
for(let i=0;i<23;i++){
  const a=random(i*17.16)*Math.PI*2;
  const h=random(i*29.4)*1.63-.81;
  const r=Math.sqrt(1-h*h)*(1.7+random(i*31.1)*.62);
  const point=V(r*Math.cos(a),h*1.86,r*Math.sin(a));
  const bead=add(lattice,new T.Mesh(new T.OctahedronGeometry(i%5===0?.122:.075),bright(i%5===0?amber:lilac)),point.x,point.y,point.z);
  innerLights.push({bead,point});
  if(i>0&&i%2===0)wire(lattice,[innerLights[i-1].point,point],i%4===0?cobalt:lilac,.45);
}
const orbits=Array.from({length:4},(_,i)=>{
  const frame=group(lattice);
  ring(frame,2.48+i*.34,0,i%2?cobalt:lilac,.63,Math.PI*1.71,.37+i*.71);
  return frame;
});
const inputs=[
  tile(lab,-4.79,.88,2.57,2.35,1.44,cobalt),
  tile(lab,-4.67,.88,-1.15,2.35,1.44,lime)
];
const candidates=[
  tile(lab,3.77,.89,3.05,2.44,1.48,lilac),
  tile(lab,4.48,.89,.18,2.44,1.48,lilac),
  tile(lab,4.84,.89,-2.69,2.44,1.48,lilac)
];
const bursts=Array.from({length:3},(_,i)=>{
  const frame=group(lab,.5,1.15+i*.04,-.44);
  const band=ring(frame,1.0,0,i===2?lime:lilac,.56);
  return {frame,band};
});
const answerHighlight=box(lab,bright(lime,.68),4.48,1.04,.18,2.53,.037,1.58);
const inRoutes=[
  wireTube(lab,[V(-4.7,1.11,2.65),V(-3.13,1.14,2.1),V(-1.86,1.35,.88),V(.4,2.7,-.44)],cobalt,.048,78,.89),
  wireTube(lab,[V(-4.6,1.08,-1.14),V(-3.0,1.22,-1.6),V(-1.74,1.59,-1.36),V(.4,2.62,-.44)],lime,.044,78,.76)
];
const outRoutes=candidates.map((object,i)=>wireTube(lab,[
  V(.55,2.65,-.44),V(2.15,1.91,-.43),V(3.07,1.23,(object.position.z-.25)*.55),
  V(object.position.x,1.08,object.position.z)
],i===1?lime:lilac,.042,83,.72));
const validationRoute=wireTube(lab,[V(-4.54,1.08,-1.15),V(-2.8,1.04,-3.67),V(1.75,1.11,-4.26),V(3.58,1.11,-2.01),V(4.48,1.12,.18)],
  lime,.026,107,.71);
const routeLights=[...inRoutes,...outRoutes,validationRoute].map((_,i)=>light(lab,0,0,0,
  i===1||i===3||i===5?'#e8f8a1':'#b9a2ff',1.64,.79));
print(lab,8.35,2.03,.15,1.69,5.9,'EXPLORER AVEC L’IA','IA GÉNÉRATIVE',
  'UNE DEMANDE  ·  DES SOURCES  ·  UNE PISTE VÉRIFIÉE',lilac);
print(lab,2.25,.69,-4.61,1.7,3.04,'ENTRÉE','DEMANDE','',cobalt);
print(lab,2.25,.69,-4.65,1.7,-.65,'CONTRÔLE','SOURCES','',lime);
const thoughtPanels=candidates.map((object,i)=>{
  const frame=group(lab,object.position.x,2.86,object.position.z);
  const primary=print(frame,2.6,1.02,0,0,0,'PROPOSITION','0'+(i+1),'',lilac);
  const validated=i===1?print(frame,2.6,1.02,0,0,.012,'CONTRÔLÉE','RETENUE','',lime):null;
  const halo=light(frame,0,-.25,-.08,'#aa94ff',2.9,.57);
  frame.rotation.y=-.35;
  return {frame,primary,validated,halo};
});

function layoutTexture(kind,alt=false){
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=590;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#102841';ctx.fillRect(0,0,1000,590);
  ctx.strokeStyle='#91b7d4';ctx.lineWidth=3;ctx.strokeRect(2,2,996,586);
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const stroke=(points,color,width)=>{
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  };
  if(kind==='product'){
    rect(0,0,1000,590,'#e9edda');
    rect(0,0,1000,52,'#26334a');
    for(let i=0;i<3;i++)rect(25+i*20,23,8,8,i===0?lime:'#6d8294');
    rect(65,101,870,290,'#1d2c42');
    ctx.fillStyle=lime;
    ctx.beginPath();ctx.ellipse(752,251,117,117,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#1d2c42';ctx.lineWidth=3;
    for(let i=0;i<8;i++){
      ctx.beginPath();ctx.ellipse(752,251,112,111-i*12.5,-.62,0,Math.PI*2);ctx.stroke();
    }
    ctx.fillStyle=lime;
    ctx.font='800 20px Manrope';ctx.fillText('PROTOTYPE / 01',104,161);
    ctx.fillStyle=pale;
    ctx.font='400 73px Anton';ctx.fillText('VERSION TEST',102,261,470);
    rect(104,302,165,40,lime);
    for(let i=0;i<3;i++){
      const x=65+303*i;
      rect(x,420,267,115,'#d2dac2');
      rect(x+21,450,80+20*i,8,'#3d5360');
      rect(x+21,477,188-9*i,6,'#829393');
      rect(x+21,497,159-7*i,6,'#829393');
    }
  }else if(kind==='mobile'){
    rect(0,0,1000,590,'#e9edda');
    rect(54,35,892,249,'#1d2c42');
    ctx.fillStyle=lime;
    ctx.beginPath();ctx.ellipse(713,157,153,94,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=pale;ctx.font='400 88px Anton';ctx.fillText('VERSION',112,145,380);ctx.fillText('TEST',112,233);
    for(let i=0;i<3;i++){
      rect(54,309+i*79,892,58,'#cdd9bd');
      rect(96,329+i*79,470-70*i,8,'#496876');
    }
  }else if(kind==='dev'){
    rect(19,28,205,533,'#142036');rect(236,28,743,533,'#182f4d');
    for(let i=0;i<14;i++){
      const y=79+i*29;
      rect(44,y,13,4,'#5478a0');
      rect(69,y,60+random(i*4.7)*61,5,i%3===0?lilac:'#5d8bb4');
      const indent= i%4===0?0:i%4===1?43:72;
      rect(279+indent,y,38+random(i*15.1)*89,5,i%4===0?amber:cobalt);
      rect(425+indent,y,65+random(i*9.1)*205,5,i%2?lilac:'#77a6c7');
    }
  }else{
    rect(35,40,930,53,'#1d3d58');
    for(let i=0;i<5;i++)rect(56+i*83,59,53,7,i===0?(alt?lime:amber):'#577a9b');
    rect(31,112,318,198,'#1e4563');
    rect(372,112,590,198,'#142c46');
    rect(31,335,931,220,'#162f49');
    for(let n=0;n<8;n++)stroke([[64,371+n*22],[933,371+n*22]],'#5b82a342',1.6);
    if(kind==='report'){
      [86,123,103,146,123,181,166,195].forEach((h,i)=>rect(78+i*107,531-h,50,h,i%4===2?amber:cobalt));
      const points=[[403,266],[469,241],[540,253],[619,203],[694,210],[767,175],[852,181],[929,150]];
      stroke(points,lime,4.4);
      for(let i=0;i<5;i++)rect(56,145+i*27,85+24*i,8,i===1?lime:'#8aabc4');
    }else{
      const rows=[[76,107,148,181,204],[68,131,151,165,192],[98,111,143,184,220]];
      rows.forEach((row,i)=>row.forEach((w,j)=>rect(57+i*290,364+j*32,w,8,j===2?lime:'#7b9ebe')));
      for(let i=0;i<4;i++)rect(68,145+i*35,199-i*28,12,i===0?lime:'#628cae');
      for(let i=0;i<3;i++)rect(425+i*165,147,125,125,i===0?'#3b658b':'#294867');
    }
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  return texture;
}
function display(parent,x,y,z,w,h,kind,yaw=0,alt=false){
  const model=group(parent,x,y,z);
  model.rotation.y=yaw;
  box(model,graphite,0,0,-.12,w+.25,h+.25,.27);
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:layoutTexture(kind,alt),toneMapped:false}));
  add(model,face,0,0,.028);
  box(model,bright(alt?lime:cobalt,.79),-.32*w,-h*.5-.052,.08,w*.27,.026,.055);
  return model;
}

const workshop=group(scene,2.4,0,-64);
plinth(workshop,14,12.6,lime);
const dev=display(workshop,-3.9,2.87,-1.42,4.7,3.18,'dev',.24);
const product=display(workshop,1.18,3.36,-1.73,6.65,4.06,'product',-.08,true);
const responsive=display(workshop,4.93,2.28,1.02,2.05,3.38,'mobile',-.25,true);
const automations=[];
for(let i=0;i<5;i++)automations.push(tile(workshop,-4.8+i*2.4,.9,3.24-0.52*Math.sin(i*.75),1.63,1.0,i===2?lime:cobalt));
const buildRail=wireTube(workshop,automations.map(({position})=>V(position.x,1.06,position.z)),lime,.035,106,.81);
const buildPulse=light(workshop,0,0,0,'#d9ef9c',1.55,.81);
const handoff=wireTube(scene,[V(7.08,1.65,-32.82),V(9.4,1.12,-36.7),V(7.2,.84,-42.8),
  V(.45,.57,-48.7),V(-2.65,.58,-53.3),V(-2.24,1.07,-60.75)],lime,.052,154,.88);
const handoffLight=light(scene,0,0,0,'#eaffae',2.95,.9);
for(const x of [-3.9,1.18,4.93])box(workshop,edgeMetal,x,1.19,-.95,.45,1.23,.52);
print(workshop,8.05,2.18,0,1.91,5.72,'DE L’IDÉE À L’ESSAI','PROTOTYPER',
  'DÉVELOPPEMENT  ·  AUTOMATISATION  ·  TEST',lime);

const studio=group(scene,2.3,0,-93);
plinth(studio,14.3,13.4,amber);
cyl(studio,enamel,0,1.30,-.59,3.28,3.48,.25,64);
cyl(studio,edgeMetal,0,1.05,-.59,.61,1.23,.55,32);
cyl(studio,graphite,0,1.45,-.59,3.11,3.11,.065,64);
const tableRing=group(studio,0,0,-.59);
ring(tableRing,3.21,1.47,amber,.8,Math.PI*1.78,.12);
ring(tableRing,2.95,1.49,cobalt,.46);
const report=display(studio,0,3.05,-2.2,5.92,3.35,'report',-.10);
box(studio,edgeMetal,0,1.59,-2.02,.61,1.5,.49);
const seats=[];
for(const [i,a] of [-.32,.87,2.18,3.43].entries()){
  const x=Math.cos(a)*4.39,z=Math.sin(a)*4.39-.59;
  const model=group(studio,x,0,z);
  model.rotation.y=-a+Math.PI*.5;
  cyl(model,graphite,0,.8,0,.72,.89,.36,22);
  cyl(model,enamel,0,1.055,0,.67,.73,.17,22);
  box(model,edgeMetal,0,1.45,-.53,1.17,.81,.22);
  box(model,bright(i%2?amber:cobalt,.58),0,1.87,-.54,1.04,.045,.13);
  const dot=light(studio,x,1.22,z,i%2?'#ffbf9a':'#82b9ff',1.38,.43);
  seats.push({dot});
}
const reportLinks=[-1,1].map(side=>wireTube(studio,[V(0,1.58,-.68),V(side*1.3,1.58,.25),V(side*2.85,1.53,.94)],amber,.027,64,.7));
print(studio,8.6,2.18,0,1.88,6.15,'PARTAGER CE QUI A ÉTÉ VALIDÉ','TRANSMETTRE',
  'DATA & BI  ·  EXPLIQUER  ·  ACCOMPAGNER',amber);

function platformDetails(parent,w,d,color){
  for(const side of [-1,1]){
    const x=side*(w*.5-.72);
    box(parent,graphite,x,.69,0,.32,.09,d-1.34);
    for(let i=0;i<10;i++){
      box(parent,bright(color,i%3===0?.76:.34),x,.746,-d*.42+i*d*.092,.24,.025,.11);
    }
    for(const z of [-d*.5+.52,d*.5-.52]){
      box(parent,edgeMetal,x,.73,z,1.18,.16,.33);
      light(parent,x,.9,z,color,2.1,.40);
    }
  }
  const wash=new T.PointLight(color,12,12,2);
  add(parent,wash,0,3,0);
}
platformDetails(planning,12.3,10.5,cobalt);
platformDetails(lab,14.3,13.3,lilac);
platformDetails(workshop,14,12.6,lime);
platformDetails(studio,14.3,13.4,amber);

const shots=[
  [0,V(-8.6,7.9,9.1),V(1.6,1.85,-3.5)],
  [3.7,V(-7.2,8.5,6.6),V(1.9,1.8,-5.2)],
  [5.9,V(-8,7.4,.5),V(.2,1.9,-17.5)],
  [8.4,V(-7.1,8,-13.2),V(2.5,1.9,-32.5)],
  [11.5,V(-3.1,6.7,-21.4),V(3.1,2.4,-32.8)],
  [13.8,V(-.9,8.7,-26.4),V(4.9,2.3,-33.8)],
  [15.8,V(-7.2,7.1,-31),V(.8,1.8,-48)],
  [18.1,V(-8.2,8,-43.3),V(2,2.2,-62.9)],
  [21.6,V(-4.8,7.7,-52.6),V(2.9,2.4,-64.1)],
  [23.6,V(-7.7,7.1,-62),V(.4,2,-79.6)],
  [26.4,V(-8.6,8.1,-74.7),V(1.9,2,-92.7)],
  [30,V(-4.2,9.1,-79.9),V(2.3,1.9,-91.1)],
  [33,V(-.3,10.5,-79.2),V(2.3,1.85,-91.6)]
];

function shotAt(t,column){
  const index=Math.max(0,shots.findIndex(shot=>shot[0]>=t)-1);
  const left=shots[index],right=shots[index+1];
  const previous=shots[Math.max(0,index-1)],next=shots[Math.min(shots.length-1,index+2)];
  const span=right[0]-left[0],u=(t-left[0])/span;
  const u2=u*u,u3=u2*u;
  const from=right[column].clone().sub(previous[column]).multiplyScalar(span/(right[0]-previous[0]));
  const to=next[column].clone().sub(left[column]).multiplyScalar(span/(next[0]-left[0]));
  return left[column].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(from,u3-2*u2+u)
    .addScaledVector(right[column],-2*u3+3*u2).addScaledVector(to,u3-u2);
}

function lightRoute(tube,sprite,t,start,end){
  const p=ease(t,start,end);
  openTube(tube,p);
  sprite.position.copy(tube.curve.getPointAt(p));
  sprite.material.opacity=.87*ease(t,start-.04,start+.2)*(1-ease(t,end,end+.45));
}

function draw(seconds){
  const t=Math.max(0,Math.min(duration,seconds));
  camera.position.copy(shotAt(t,1));
  camera.lookAt(shotAt(t,2));
  haze.position.copy(camera.position);

  const travel=clamp((13-camera.position.z)/100);
  openTube(traceRail,.03+travel);
  traceBead.position.copy(traceRail.curve.getPointAt(.03+travel));
  traceBead.material.opacity=.6+.1*Math.sin(t*2);
  for(const {tileModel,x,z,row,i} of tasks){
    const start=.20+row*.51+i*.29;
    const p=ease(t,start,start+.79);
    tileModel.position.set(x-(1-p)*1.64,.93+(1-p)*1.36,z+.39*(1-p));
    tileModel.rotation.y=(1-p)*.42;
    tileModel.scale.setScalar(mix(.05,1,p));
  }
  lightRoute(planTrack,planLight,t,1.72,4.02);

  const ready=ease(t,8.45,10.4);
  const checked=ease(t,12.86,13.78);
  lattice.position.y=2.67+ready*.43+Math.sin(t*1.36)*.085;
  lattice.scale.setScalar(.83+.17*ready+.034*Math.sin(checked*Math.PI));
  hub.rotation.set(t*.14,t*.25,-.28+t*.06);
  hubShell.rotation.set(.32-t*.15,-t*.16,t*.10);
  hubKernel.rotation.set(-t*.2,t*.32,t*.10);
  hubLight.material.opacity=.24+.38*ready+.22*Math.sin(checked*Math.PI);
  hubKernel.material.emissiveIntensity=1.1+1.7*ready+.7*checked;
  for(const [i,orbit] of orbits.entries())orbit.rotation.set(.38+i*.64,t*(i%2?-.22:.19)+i*1.15,.28+i*.48);
  for(const [i,{bead,point}] of innerLights.entries()){
    bead.position.copy(point).multiplyScalar(1+.032*Math.sin(t*2.2+i*.8));
    bead.rotation.set(t+i,t*.69+i*.6,t*.3);
    bead.scale.setScalar(.67+.33*ready+.19*Math.sin(t*2+i*.7));
  }
  for(const [i,{frame,band}] of bursts.entries()){
    const start=[9.2,10.22,12.98][i];
    const p=clamp((t-start)/1.45);
    frame.scale.set(.7+4.1*p,1,.7+4.1*p);
    band.material.opacity=.65*Math.sin(Math.PI*p)*(1-p*.28);
    frame.visible=p>0&&p<1;
  }
  const starts=[7.45,8.42,10.13,10.54,11.01,12.19],ends=[9.12,10.16,11.36,11.8,12.28,13.67];
  [...inRoutes,...outRoutes,validationRoute].forEach((tube,i)=>lightRoute(tube,routeLights[i],t,starts[i],ends[i]));
  for(const [i,object] of inputs.entries()){
    const p=ease(t,7+i*.82,7.87+i*.82);
    object.scale.setScalar(mix(.55,1,p));
    object.position.y=.89+Math.sin(p*Math.PI)*.3;
  }
  for(const [i,object] of candidates.entries()){
    const arrive=ease(t,ends[i+2]-.19,ends[i+2]+.49);
    object.scale.setScalar(mix(.06,1,arrive)*(i===1?1:.99-.14*checked));
    object.position.y=.89+.68*Math.sin(arrive*Math.PI)+(i===1?.61*checked:0);
  }
  answerHighlight.position.y=1.04+.61*checked;
  answerHighlight.material.opacity=.68*checked;
  answerHighlight.visible=checked>0;
  for(const [i,{frame,primary,validated,halo}] of thoughtPanels.entries()){
    const rise=ease(t,ends[i+2]-.36,ends[i+2]+.38);
    const retract=i===1?0:ease(t,13.22+i*.07,14.1+i*.07);
    const display=rise*(1-retract);
    frame.visible=display>.03;
    frame.scale.setScalar(mix(.09,1,display));
    frame.position.y=1.42+display*1.22+(i===1?.53*checked:0)+.09*Math.sin(t*1.8+i);
    frame.rotation.y=-.39+.16*(1-display);
    if(validated){validated.visible=checked>.66;primary.visible=!validated.visible;}
    halo.material.opacity=display*(i===1?.34+.38*checked:.35);
  }

  lightRoute(handoff,handoffLight,t,13.5,18.43);
  handoff.mesh.material.opacity=.86*(1-ease(t,20.3,23.05));

  const screens=[
    [dev,2.87,-1.42,.24,17.1],
    [product,3.36,-1.73,-.08,17.8],
    [responsive,2.28,1.02,-.25,18.54]
  ];
  for(const [object,y,z,yaw,start] of screens){
    const p=ease(t,start,start+1.55);
    object.position.y=y-(1-p)*1.55;
    object.position.z=z-(1-p)*1.82;
    object.scale.setScalar(mix(.1,1,p));
    object.rotation.y=yaw+(1-p)*.8;
  }
  for(const [i,object] of automations.entries()){
    const p=ease(t,18.24+i*.4,19.3+i*.4);
    object.scale.setScalar(mix(.3,1,p));
    object.position.y=.9+.33*Math.sin(p*Math.PI);
  }
  lightRoute(buildRail,buildPulse,t,19.02,21.31);

  const final=ease(t,25.08,28.26);
  tableRing.rotation.y=-t*.24;
  report.position.y=3.05-(1-final)*1.25;
  report.scale.setScalar(mix(.54,1,final));
  for(const [i,{dot}] of seats.entries())dot.material.opacity=(.29+.28*Math.sin(t*1.6+i*.9))*final;
  for(const [i,tube] of reportLinks.entries())openTube(tube,ease(t,26.7+i*.37,28.64+i*.26));
  renderer.render(scene,camera);
}

window.__seek=draw;
draw(0);
window.__ready=true;

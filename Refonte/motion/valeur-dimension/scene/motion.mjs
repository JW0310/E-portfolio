import * as T from './vendor/three.module.min.js';
import { makeGallery } from './galerie.mjs';

const duration = 45;
const scene = new T.Scene();
scene.fog = new T.FogExp2('#071224',.015);
const camera = new T.PerspectiveCamera(48,innerWidth/innerHeight,.15,235);
const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(devicePixelRatio);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
renderer.debug.onShaderError=(gl,program)=>{throw Error(gl.getProgramInfoLog(program));};
document.body.append(renderer.domElement);

const v=(x,y,z)=>new T.Vector3(x,y,z);
const lerp=T.MathUtils.lerp;
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=(t,a,b)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p);};
const random=n=>{
  const x=Math.sin(n*173.31+43.17)*43758.5453;
  return x-Math.floor(x);
};
function group(x=0,y=0,z=0) {
  const object=new T.Group();
  object.position.set(x,y,z);
  scene.add(object);
  return object;
}
function setPosition(parent,object,x,y,z) {
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}
function wire(parent,points,color,opacity=.6) {
  const geometry=new T.BufferGeometry().setFromPoints(points);
  const material=new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false,toneMapped:false});
  const line=new T.Line(geometry,material);
  parent.add(line);
  return line;
}
function circuit(parent,points,color,width,segments=108,opacity=.7) {
  const path=new T.CatmullRomCurve3(points);
  const mesh=new T.Mesh(new T.TubeGeometry(path,segments,width,5,false),
    new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity>=1,toneMapped:false}));
  parent.add(mesh);
  return {path,mesh};
}
function orbit(parent,radius,start,end,color,opacity,z=0) {
  const points=Array.from({length:102},(_,i)=>{
    const a=lerp(start,end,i/101);
    return v(radius*Math.cos(a),radius*Math.sin(a),z);
  });
  return wire(parent,points,color,opacity);
}
const gold='#ffd193', skyBlue='#86caff', pale='#d8efff', lavender='#afadff', ember='#ff9566';
const fragmentsMaterial=new T.MeshStandardMaterial({
  color:'#78a4cb',roughness:.29,metalness:.52,emissive:'#184d83',emissiveIntensity:.38
});
const aluminium=new T.MeshStandardMaterial({
  color:'#2a506d',roughness:.34,metalness:.56,emissive:'#102638',emissiveIntensity:.55
});
const transparentGlass=new T.MeshPhysicalMaterial({
  color:'#78b7e9',metalness:.18,roughness:.24,clearcoat:.85,
  transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide
});

const lamp1=new T.DirectionalLight('#a7daff',3.3);
lamp1.position.set(-16,20,20);
const lamp2=new T.DirectionalLight('#9d8ce5',2.7);
lamp2.position.set(14,-8,-24);
scene.add(lamp1,lamp2,new T.HemisphereLight('#bcdeff','#271c45',1.75));

const sky=new T.Mesh(new T.SphereGeometry(180,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,toneMapped:false,
  uniforms:{time:{value:0}},
  vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d; uniform float time;
  float hash(vec3 p){p=fract(p*.3183099+vec3(.11,.37,.71));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float noise(vec3 p){
    vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),
      mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
  }
  void main(){
    vec3 ray=normalize(d);float n=noise(ray*5.)*.64+noise(ray*14.)*.27+noise(ray*31.)*.09;
    float nebula=pow(max(0.,dot(ray,normalize(vec3(.28,-.18,-.94)))),7.);
    float violet=pow(max(0.,dot(ray,normalize(vec3(-.71,.52,-.47)))),5.);
    float dawn=smoothstep(19.,29.,time);
    vec3 c=vec3(.0018,.0047,.012)+nebula*(.21+.74*n)*vec3(.012,.036,.082);
    c+=violet*(.15+n)*vec3(.019,.013,.040)+dawn*nebula*pow(n,1.4)*vec3(.037,.018,.010);
    c+=smoothstep(33.,38.,time)*(violet*.75+nebula*n)*vec3(.007,.019,.036);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
}));
sky.renderOrder=-20;
scene.add(sky);

const haloCanvas=document.createElement('canvas');
haloCanvas.width=haloCanvas.height=128;
const haloContext=haloCanvas.getContext('2d');
const glow=haloContext.createRadialGradient(64,64,0,64,64,64);
glow.addColorStop(0,'#ffffffdd');
glow.addColorStop(.11,'#ffffff65');
glow.addColorStop(.43,'#ffffff19');
glow.addColorStop(1,'#ffffff00');
haloContext.fillStyle=glow;
haloContext.fillRect(0,0,128,128);
const haloMap=new T.CanvasTexture(haloCanvas);
function halo(parent,x,y,z,color,size,opacity) {
  const sprite=new T.Sprite(new T.SpriteMaterial({
    map:haloMap,color,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
  }));
  sprite.scale.set(size,size,1);
  return setPosition(parent,sprite,x,y,z);
}

const stellar = new T.BufferGeometry();
const starPositions=[];
const starColors=[];
for(let i=0;i<4850;i++){
  starPositions.push((random(i*8.4)-.5)*108,(random(i*6.1)-.5)*73,24-random(i*2.17)*233);
  const level=.17+random(i*16.15)*.54;
  starColors.push(level*.41,level*.66,level);
}
stellar.setAttribute('position',new T.Float32BufferAttribute(starPositions,3));
stellar.setAttribute('color',new T.Float32BufferAttribute(starColors,3));
scene.add(new T.Points(stellar,new T.PointsMaterial({
  size:.055,vertexColors:true,opacity:.60,transparent:true,depthWrite:false,toneMapped:false
})));

const packetSeeds=[];
const packetPositions=[];
for(let i=0;i<2350;i++){
  packetSeeds.push(random(i*7.4+15),random(i*13.3+3),random(i*5.8+11));
  packetPositions.push(0,0,0);
}
const packetGeometry=new T.BufferGeometry();
packetGeometry.setAttribute('position',new T.Float32BufferAttribute(packetPositions,3));
packetGeometry.setAttribute('seed',new T.Float32BufferAttribute(packetSeeds,3));
const packets=new T.Points(packetGeometry,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:{value:0},pixel:{value:renderer.getPixelRatio()}},
  vertexShader:`uniform float time,pixel; attribute vec3 seed;
  varying vec3 light;varying float intensity;
  void main(){
    float z=20.-fract(seed.x+time*(.027+seed.y*.007))*184.;
    float s=seed.y*6.2831853;
    float spread=3.+seed.z*11.;
    float pitch=z*.106+time*.78+s;
    vec2 wild=vec2(cos(pitch),sin(pitch*.83))*spread+vec2(1.3,.0);
    float settle=smoothstep(30.,58.,-z);
    float lane=floor(seed.y*9.);
    vec2 clean=vec2((mod(lane,3.)-1.)*3.4+.8,(floor(lane/3.)-1.)*2.34);
    clean+=vec2(cos(s*4.+z*.25),sin(s*6.-z*.24))*(.07+.4*seed.z);
    float focus=smoothstep(115.,151.,-z);
    vec2 target=vec2(1.4,.1)+vec2(cos(s*3.),sin(s*3.))*(.15+.95*seed.z);
    vec2 xy=mix(mix(wild,clean,settle),target,focus);
    vec4 view=modelViewMatrix*vec4(xy,z,1.);
    gl_Position=projectionMatrix*view;
    float pulse=.66+.34*sin(time*3.8+s*9.+z*.33);
    float phase=smoothstep(0.,5.,20.-z)*(1.-smoothstep(158.,164.,-z));
    float gold=smoothstep(.76,.9,seed.z)*smoothstep(85.,137.,-z);
    light=mix(mix(vec3(.24,.54,1.),vec3(.58,.46,1.),seed.y*.61),vec3(1.,.61,.28),gold);
    intensity=(.14+seed.z*.63)*pulse*phase*exp(-.009*max(0.,-view.z-20.));
    gl_PointSize=pixel*clamp((24.+81.*seed.z)/max(1.,-view.z),1.,19.);
  }`,
  fragmentShader:`varying vec3 light;varying float intensity;
  void main(){
    float r=length(gl_PointCoord-vec2(.5));
    float core=exp(-r*r*43.);
    float rim=exp(-r*r*11.)*.32;
    gl_FragColor=vec4(light,intensity*(core+rim)*(1.-smoothstep(.41,.50,r)));
  }`
}));
packets.frustumCulled=false;
scene.add(packets);

const shards = new T.InstancedMesh(new T.OctahedronGeometry(1,0),fragmentsMaterial,270);
const shardSeeds=Array.from({length:shards.count},(_,i)=>({
  z:random(i*7.43+6),r:3.2+random(i*18.2)*10.8,a:random(i*3.7)*Math.PI*2,
  scale:.06+random(i*5.38)**3*.68,tilt:random(i*9.86),speed:.53+random(i*8.6)
}));
const blueTint=new T.Color('#70a7db'), purpleTint=new T.Color('#b4a1e7');
shardSeeds.forEach(({tilt},i)=>shards.setColorAt(i,blueTint.clone().lerp(purpleTint,tilt*.64)));
shards.instanceMatrix.setUsage(T.DynamicDrawUsage);
shards.frustumCulled=false;
scene.add(shards);
const dummy=new T.Object3D();
function scatter(t) {
  shardSeeds.forEach(({z,r,a,scale,tilt,speed},i)=>{
    const progress=(z+t*.036*speed)%1;
    const depth=14-progress*66;
    const envelope=ease(progress,0,.05)*(1-ease(progress,.80,.98));
    const pinch=1-.79*ease(progress,.45,.95);
    const angle=a+progress*4.1+t*.12*speed;
    dummy.position.set(1+Math.cos(angle)*r*pinch,.2+Math.sin(angle*.88+a*.14)*r*.72*pinch,depth);
    dummy.rotation.set(t*.87*tilt+a,t*.55*speed+a,angle*.75);
    dummy.scale.setScalar(Math.max(.0001,scale*envelope));
    dummy.updateMatrix();
    shards.setMatrixAt(i,dummy.matrix);
  });
  shards.instanceMatrix.needsUpdate=true;
}

function rail(parent,points,radius,material) {
  const curve=new T.CatmullRomCurve3(points);
  const mesh=new T.Mesh(new T.TubeGeometry(curve,72,radius,6,false),material);
  parent.add(mesh);
  return mesh;
}
function edgeSolid(parent,geometry,material,color,opacity,x,y,z) {
  const body=new T.Mesh(geometry,material);
  setPosition(parent,body,x,y,z);
  const edges=new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({
    color,opacity,transparent:true,depthWrite:false,toneMapped:false
  }));
  body.add(edges);
  return body;
}

const fibres=group(1,0,0);
for(let i=0;i<42;i++){
  const theta=i*Math.PI*2/42;
  const r=8.1+random(i*6.2)*6;
  const zStart=12-random(i*7.2)*20;
  const points=Array.from({length:72},(_,j)=>{
    const f=j/71,ang=theta+f*(1.4+random(i)*1.8);
    const taper=lerp(r,2.4+random(i*17.1)*3.2,ease(f,0,1));
    return v(Math.cos(ang)*taper,Math.sin(ang)*taper*.76,lerp(zStart,-54,f));
  });
  wire(fibres,points,i%5===0?lavender:skyBlue,.10+random(i*3.52)*.17);
  if(i%7===0)circuit(fibres,points.filter((_,j)=>j%4===0),i%2?lavender:skyBlue,.017,88,.46);
}

function ring(parent,radius,start,extent,z,material,width) {
  const mesh=new T.Mesh(new T.TorusGeometry(radius,width,8,112,extent),material);
  mesh.rotation.z=start;
  return setPosition(parent,mesh,0,0,z);
}
function gateFrame(radius,depth,phase) {
  const station=group(1.18,.10,depth);
  station.rotation.z=phase;
  const rim=new T.MeshBasicMaterial({color:'#8eceff',transparent:true,opacity:.77,toneMapped:false,depthWrite:false});
  const warmRim=new T.MeshBasicMaterial({color:'#ffba83',transparent:true,opacity:.43,toneMapped:false,depthWrite:false});
  ring(station,radius,.29,5.50,0,aluminium,.155);
  ring(station,radius-.19,.16,5.68,.23,aluminium,.075);
  ring(station,radius+.32,.49,4.81,-.32,aluminium,.105);
  ring(station,radius-.49,1.06,1.21,.34,rim,.055);
  ring(station,radius-.48,3.62,1.75,.34,rim,.047);
  ring(station,radius+.13,5.48,.48,.24,warmRim,.055);
  orbit(station,radius+.46,.4,5.86,'#91b8db',.58);
  orbit(station,radius-.73,1.77,5.75,skyBlue,.34,.18);
  const pulse=halo(station,0,0,.45,'#518eff',radius*2.9,.22);
  for(let i=0;i<56;i++){
    const a=i/56*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    const far=radius+.47+(i%7===0?.37:.12);
    wire(station,[v((radius+.41)*c,(radius+.41)*s,.37),v(far*c,far*s,.37)],
      i%7===0?pale:skyBlue,i%7===0?.86:.33);
    if(i%14===0){
      const peg=edgeSolid(station,new T.BoxGeometry(.37,.29,.58),aluminium,skyBlue,.41,(radius-.22)*c,(radius-.22)*s,.08);
      peg.rotation.z=a;
    }
  }
  const sensors=[];
  for(const a of [.45,1.92,3.51,5.12]){
    const x=Math.cos(a)*(radius-.35),y=Math.sin(a)*(radius-.35);
    sensors.push(halo(station,x,y,.38,'#8ccfff',1.9,.77));
  }
  return {station,rim,warmRim,pulse,sensors,phase};
}
const gates=[gateFrame(7.8,-43,.21),gateFrame(6.65,-51,-.42),gateFrame(5.85,-59,.22),gateFrame(5.12,-66,-.22)];

const membrane=group(1.18,.10,-55);
const membraneLines=[];
for(let i=0;i<39;i++){
  const y=(i-19)*.31;
  const span=Math.sqrt(Math.max(0,6.2**2-y*y));
  const curve=Array.from({length:38},(_,j)=>{
    const f=j/37,x=lerp(-span,span,f);
    return v(x,y,Math.cos(f*Math.PI)*.35*(1-(y/6.2)**2));
  });
  membraneLines.push(wire(membrane,curve,i%5===0?skyBlue:'#699ac5',.12));
}
for(let j=0;j<37;j++){
  const x=(j-18)*.323;
  const span=Math.sqrt(Math.max(0,6.2**2-x*x));
  membraneLines.push(wire(membrane,[v(x,-span,.0),v(x,span,0)],'#6c9ac2',.08));
}
const sweep=halo(membrane,0,0,.22,'#80a7ff',4.85,.34);
const rejects=[];
for(let i=0;i<12;i++){
  const side=i%2?1:-1;
  const y=(random(i*7.2)-.5)*5.4;
  const x=side*(.87+random(i*2.73)*1.2);
  const points=[
    v(x,y,-46-random(i*5.2)*5),v(x*.79,y*.72,-53),v(side*3.8,y*.8,-57-random(i)*4),
    v(side*(7.1+random(i*2.61)*4.5),y+side*1.4,-65-random(i*9.8)*9)
  ];
  const branch=circuit(scene,points,ember,.026,64,.4);
  const light=halo(scene,0,0,0,'#ff8155',1.32,.67);
  const solid=new T.Mesh(new T.OctahedronGeometry(.15,0),new T.MeshBasicMaterial({
    color:ember,transparent:true,opacity:.9,toneMapped:false,depthWrite:false
  }));
  scene.add(solid);
  rejects.push({branch,light,solid});
}

const lanes=group();
const streams=[];
const signals=[];
const laneYs=[-2.42,0,2.42];
const laneXs=[-2.65,.85,4.4];
for(let row=0;row<3;row++){
  for(let col=0;col<3;col++){
    const x=laneXs[col], y=laneYs[row], i=row*3+col;
    const hero=i===4;
    const points=[v(x*.78+.2,y*.68,-66),v(x,y,-76),v(x,y,-91),v(x,y,-105),
      v(x+(col-1)*.75,y*1.45,-117),v(x*1.12,y*1.08,-129),v(1.42,.29,-153)];
    const stream=circuit(lanes,points,hero?gold:i%2?lavender:skyBlue,hero?.046:.018,125,hero?.82:.63);
    streams.push(stream);
    for(let j=0;j<5;j++){
      const trail=halo(lanes,0,0,0,hero?'#ffd39b':'#77bfff',hero?2.5:1.1,hero?.75:.51);
      const core=new T.Mesh(new T.OctahedronGeometry(hero?.19:.106,0),new T.MeshBasicMaterial({
        color:hero?gold:skyBlue,toneMapped:false
      }));
      lanes.add(core);
      signals.push({path:stream.path,trail,core,index:i,slot:j,hero});
    }
  }
}

const structure=group();
for(let i=0;i<12;i++){
  const z=-76-i*3.75;
  const spread=1+.034*i;
  for(const side of [-1,1]){
    const x=.85+side*7.4*spread, y=-3.25;
    const tall=3.2+random(i*9.48+side)*3.4;
    const square=edgeSolid(structure,new T.BoxGeometry(.66,tall,1.25),transparentGlass,skyBlue,.4,x,y+tall*.18,z);
    square.rotation.y=side*.16;
    const crown=edgeSolid(structure,new T.BoxGeometry(1.55,.52,1.15),aluminium,lavender,.32,x,y+tall*.65,z);
    crown.rotation.y=side*.16;
    if(i%3===0)halo(structure,x,y+tall*.67,z,'#8bb9ff',2.1,.53);
  }
  if(i%2===0){
    const orbitPoints=[v(-7.3,-3.5,z),v(-7.3,3.52,z),v(-4.92,5.23,z),v(5.92,5.23,z),v(8.93,3.52,z),v(8.93,-3.5,z)];
    wire(structure,orbitPoints,skyBlue,.30);
  }
}
for(const side of [-1,1]){
  const pts=[v(.85+side*7.4,-3.7,-74),v(.85+side*7.8,-3.7,-88),v(.85+side*8.7,-3.75,-102),
    v(.85+side*10.4,-4.3,-119),v(.85+side*8,-5.1,-136)];
  rail(structure,pts,.09,aluminium);
  const top=pts.map(point=>point.clone().add(v(0,.10,0)));
  circuit(structure,top,side===1?lavender:skyBlue,.021,100,.5);
}

const coreWorld=group(1.42,.29,-153.0);
const orrery=group();
coreWorld.add(orrery);
const crownRings=[];
for(let i=0;i<5;i++){
  const pivot=new T.Group();
  orrery.add(pivot);
  const r=3.65+i*.84;
  orbit(pivot,r,.17,5.74,i===1||i===3?gold:skyBlue,i===1?.74:.43);
  orbit(pivot,r+.12,.98,5.17,i===3?gold:skyBlue,.37,.04);
  const metal=new T.MeshBasicMaterial({color:i===1?gold:'#77b2ef',toneMapped:false,transparent:true,opacity:.69,depthWrite:false});
  ring(pivot,r,.82+i*.43,.69,.04,metal,.035);
  for(let j=0;j<48;j++){
    const a=j*Math.PI*2/48;
    const c=Math.cos(a),s=Math.sin(a);
    const length=j%6===0?.16:.055;
    wire(pivot,[v(r*c,r*s,.04),v((r+length)*c,(r+length)*s,.04)],i===3?gold:skyBlue,j%6===0?.72:.3);
  }
  crownRings.push(pivot);
}

const skin=new T.MeshPhysicalMaterial({
  color:'#6398cd',roughness:.21,metalness:.53,emissive:'#263654',emissiveIntensity:.52,
  transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide,clearcoat:.9
});
const crystal=edgeSolid(coreWorld,new T.IcosahedronGeometry(2.86,1),skin,'#bad8ee',.64,0,0,0);
const shell=edgeSolid(coreWorld,new T.IcosahedronGeometry(3.31,0),transparentGlass,skyBlue,.42,0,0,0);
const nucleus=new T.Mesh(new T.IcosahedronGeometry(1.12,1),new T.MeshStandardMaterial({
  color:'#d3a062',emissive:'#ff8b3f',emissiveIntensity:.77,roughness:.34,metalness:.43
}));
coreWorld.add(nucleus);
const coreHalo=halo(coreWorld,0,0,.64,'#ffab5c',10.1,.82);
const warmHalo=halo(coreWorld,0,0,-.18,'#ff9258',14,.33);
const dispatch=circuit(scene,[v(1.42,.29,-153),v(3.8,1.18,-155),v(6.9,3.9,-159),v(11.8,6.8,-164)],
  '#ffd6a1',.036,96,.87);
const dispatchGlow=halo(scene,0,0,0,'#ffb35f',3.25,.87);
const dispatchBead=new T.Mesh(new T.IcosahedronGeometry(.19,0),new T.MeshBasicMaterial({
  color:'#ffe5bb',toneMapped:false
}));
scene.add(dispatchBead);

const portal = new T.Group();
coreWorld.add(portal);
const aperture = new T.Mesh(new T.PlaneGeometry(13.5,13.5),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{time:{value:0},open:{value:0}},
  vertexShader:'varying vec2 coord; void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 coord; uniform float time,open;
  void main(){
    float radius=length(coord),angle=atan(coord.y,coord.x);
    float ring=mix(.23,.69,open);
    float filament=exp(-pow((radius-ring)*93.,2.));
    float rim=exp(-pow((radius-ring)*26.,2.))*.38;
    float halo=exp(-abs(radius-ring)*9.)*.16;
    float twist=.63+.37*sin(angle*9.+radius*24.-time*2.7);
    float edge=(filament+rim)*(.62+.38*twist)+halo;
    float inner=exp(-abs(radius-(ring-.064))*44.)*.16;
    vec3 col=mix(vec3(.33,.68,1.),vec3(1.,.67,.32),.57+.36*sin(angle*2.+time*.69));
    gl_FragColor=vec4(col,(edge+inner)*open*(1.-smoothstep(.91,1.,radius)));
  }`
}));
portal.add(aperture);
const leaves = [];
const vertices = new T.IcosahedronGeometry(2.86,0).attributes.position;
const leafMaterial = skin.clone();
for(let i=0;i<vertices.count;i+=3){
  const face=[0,1,2].map(j=>v().fromBufferAttribute(vertices,i+j));
  const center=face[0].clone().add(face[1]).add(face[2]).multiplyScalar(1/3);
  const geometry=new T.BufferGeometry().setFromPoints(face.map(point=>point.clone().sub(center)));
  geometry.computeVertexNormals();
  const shard=edgeSolid(portal,geometry,leafMaterial,skyBlue,.56,center.x,center.y,center.z);
  leaves.push({shard,center,direction:center.clone().normalize()});
}
const portalSparks=[];
for(let i=0;i<31;i++){
  const mote=halo(portal,0,0,0,i%4===0?'#ffd68f':'#88c2ff',.60+random(i*9.1)*.70,.61);
  portalSparks.push({mote,angle:random(i*18.1)*Math.PI*2,depth:(random(i*3.7)-.5)*2.8,speed:.22+random(i*19.2)*.75});
}
const animateGallery=makeGallery(scene);

const satellites=[];
for(let i=0;i<16;i++){
  const size=.10+random(i*4.3)*.26;
  const node=edgeSolid(coreWorld,new T.OctahedronGeometry(size,0),aluminium,i%4===0?gold:skyBlue,.8,0,0,0);
  const light=halo(coreWorld,0,0,0,i%4===0?'#ffd094':'#9bc9ff',.71+size,.62);
  satellites.push({node,light,angle:random(i*12.1)*Math.PI*2,radius:3.8+random(i*15.7)*4.1,speed:.32+random(i*5.7)*.31});
}

const shots=[
  [0,v(-2.05,.62,13.0),v(1.25,.24,-20)],
  [4.0,v(-1.78,.9,-6),v(1.52,.1,-40)],
  [8.0,v(-.8,.39,-25.8),v(1.16,.16,-53)],
  [11.5,v(-.19,.27,-43.5),v(.89,.20,-65)],
  [15.2,v(1.03,.31,-64.7),v(.88,.11,-95)],
  [19.0,v(-1.75,1.02,-88.0),v(1.03,.25,-127)],
  [22.8,v(-.82,.74,-112.0),v(1.50,.29,-151)],
  [26.3,v(-1.63,1.27,-127.0),v(1.37,.32,-152)],
  [30,v(-.24,.57,-140.75),v(1.34,.28,-153.5)],
  [32.5,v(.90,.39,-149.7),v(1.74,.43,-171.2)],
  [34.75,v(.94,.78,-160.8),v(3.50,1.06,-184.6)],
  [37.30,v(-2.95,1.28,-173.4),v(2.48,1.11,-194.6)],
  [39.80,v(-3.40,.99,-188.4),v(-.84,.83,-216.3)],
  [42.45,v(-1.88,.89,-198.4),v(1.45,.84,-224.4)],
  [45,v(-.65,.82,-205.4),v(1.68,.83,-226.4)]
];
function tween(t,index,axis) {
  const start=shots[index],end=shots[index+1],prev=shots[Math.max(0,index-1)],next=shots[Math.min(shots.length-1,index+2)];
  const span=end[0]-start[0],q=clamp((t-start[0])/span),q2=q*q,q3=q2*q;
  const incoming=end[axis].clone().sub(prev[axis]).multiplyScalar(span/(end[0]-prev[0]));
  const outgoing=next[axis].clone().sub(start[axis]).multiplyScalar(span/(next[0]-start[0]));
  return start[axis].clone().multiplyScalar(2*q3-3*q2+1).addScaledVector(incoming,q3-2*q2+q)
    .addScaledVector(end[axis],-2*q3+3*q2).addScaledVector(outgoing,q3-q2);
}
function draw(seconds) {
  const t=Math.max(0,Math.min(duration,Number(seconds)||0));
  const index=Math.min(shots.length-2,shots.findLastIndex(shot=>t>=shot[0]));
  camera.position.copy(tween(t,index,1));
  camera.lookAt(tween(t,index,2));
  camera.rotateZ(.074*Math.sin(t*.31)+.022*Math.sin(t*.68));
  sky.position.copy(camera.position);
  sky.material.uniforms.time.value=t;
  packets.material.uniforms.time.value=t;
  scatter(t);
  fibres.rotation.z=Math.sin(t*.19)*.041;

  gates.forEach(({station,rim,warmRim,pulse,sensors,phase},i)=>{
    const close=ease(t,5+i*.79,9.1+i*.94);
    station.rotation.z=phase+Math.sin(t*.17+i*.89)*.135;
    rim.opacity=.44+close*.39+Math.sin(t*1.85-i*.65)*.08;
    warmRim.opacity=.18+close*.3;
    pulse.material.opacity=.14+close*.21;
    sensors.forEach((sprite,j)=>{sprite.material.opacity=.46+.36*close+.09*Math.sin(t*3.18-j*.49-i);});
  });
  membraneLines.forEach((line,i)=>{line.material.opacity=(i%5===0?.22:.10)*(1+Math.sin(t*2.4+i*.23)*.27);});
  sweep.position.set(4.35*Math.sin(t*.76),.75*Math.cos(t*.85),.37);
  sweep.material.opacity=.38*ease(t,5.5,8.2);
  rejects.forEach(({branch,light,solid},i)=>{
    const progress=clamp((t-6.35-i*.48)/(4.35+(i%3)*.23));
    const visible=ease(progress,.002,.11)*(1-ease(progress,.53,1));
    branch.path.getPoint(progress,light.position);
    light.material.opacity=visible*.82;
    solid.position.copy(light.position);
    solid.rotation.set(t*.8,t*.6,i*.5);
    solid.material.opacity=visible*.95;
    branch.mesh.material.opacity=visible*.47;
    branch.mesh.geometry.setDrawRange(0,Math.floor(64*progress)*30);
  });
  signals.forEach(({path,trail,core,index,slot,hero})=>{
    const progress=(slot*.2+index*.035+t*(hero?.13:.092))%1;
    path.getPoint(progress,trail.position);
    core.position.copy(trail.position);
    core.rotation.set(t+index, t*.84+slot,t*.6);
    const visible=ease(progress,0,.065)*(1-ease(progress,.88,1));
    trail.material.opacity=visible*(hero?.87:.46);
    core.scale.setScalar(Math.max(.0001,visible));
  });
  const reduceLines=ease(t,24.2,29.0);
  streams.forEach(({mesh},i)=>{mesh.material.opacity=i===4?.82-.30*reduceLines:.63-.39*reduceLines;});
  crystal.rotation.set(.18+t*.076,-.26+t*.102,.12+t*.056);
  shell.rotation.set(t*.031,-t*.054,.22+t*.035);
  nucleus.rotation.set(t*.41,-t*.25,t*.12);
  const focus=ease(t,19.5,28.5);
  const breathe=.5+.5*Math.sin(t*1.24);
  const opening=ease(t,29.8,33.30);
  const unseal=ease(t,30.0,31.9);
  coreHalo.material.opacity=(.39+.45*focus+.06*breathe)*(1-unseal);
  warmHalo.material.opacity=(.11+.22*focus+.04*breathe)*(1-unseal);
  nucleus.material.emissiveIntensity=.68+.55*focus+.12*breathe;
  nucleus.scale.setScalar(Math.max(.001,1-unseal));
  crystal.visible=unseal<.995;
  skin.opacity=.33*(1-unseal);
  crystal.children[0].material.opacity=.64*(1-unseal);
  shell.visible=unseal<.995;
  shell.scale.setScalar(1+.18*unseal);
  shell.children[0].material.opacity=.42*(1-unseal);
  const send=ease(t,26.5,29.75);
  dispatch.mesh.geometry.setDrawRange(0,Math.floor(96*send)*30);
  dispatch.path.getPoint(send,dispatchGlow.position);
  dispatchBead.position.copy(dispatchGlow.position);
  const dispatchFade=1-ease(t,30.1,32.8);
  dispatch.mesh.material.opacity=.87*dispatchFade;
  dispatchBead.visible=send>.04&&dispatchFade>.15;
  dispatchBead.rotation.set(t*.51,t*.77,t*.35);
  dispatchGlow.material.opacity=.93*ease(send,.02,.2)*dispatchFade;
  crownRings.forEach((pivot,i)=>{
    pivot.rotation.set(lerp(.30+i*.265+t*.025,.05*i,opening),
      lerp(.26-i*.185+Math.sin(t*.29+i)*.16,-.035*i,opening),.19+t*.072*(i%2?1:-1));
  });
  satellites.forEach(({node,light,angle,radius,speed},i)=>{
    const a=angle+t*speed*.45;
    const x=radius*Math.cos(a),y=radius*Math.sin(a)*.68;
    node.position.set(x,y,Math.cos(a*1.16+i)*2.1);
    node.rotation.set(t*.25+i,t*.35+i,t*.36);
    light.position.copy(node.position);
  });
  portal.visible=opening>.003;
  aperture.material.uniforms.time.value=t;
  aperture.material.uniforms.open.value=opening*(1-ease(t,35.2,37.0));
  const breakApart=ease(t,30.1,33.9);
  leafMaterial.opacity=.34*(1-ease(t,33.5,35.3));
  leaves.forEach(({shard,center,direction},i)=>{
    shard.position.copy(center).addScaledVector(direction,breakApart*(2.9+.78*Math.sin(i*1.91)));
    shard.rotation.set(breakApart*.55*Math.sin(i*1.77),breakApart*.79*Math.cos(i*1.07),breakApart*.43*Math.sin(i*.86));
    shard.children[0].material.opacity=.56*(1-ease(t,33.5,35.3));
    shard.visible=breakApart>.01&&t<35.3;
  });
  portalSparks.forEach(({mote,angle,depth,speed},i)=>{
    const a=angle+(t-30)*speed;
    const r=1.9+opening*(2.65+Math.sin(i*2.51)*.39);
    mote.position.set(r*Math.cos(a),r*Math.sin(a),depth*opening);
    mote.material.opacity=.78*opening*(1-ease(t,34.4,36.1));
  });
  animateGallery(t);
  renderer.render(scene,camera);
}
window.__seek=draw;
draw(0);
window.__ready=true;

import * as T from './vendor/three.module.min.js';

const V = (x,y,z) => new T.Vector3(x,y,z);
const clamp = value => Math.min(1,Math.max(0,value));
const ease = value => {const p=clamp(value);return p*p*(3-2*p);};
const part = (t,a,b) => ease((t-a)/(b-a));
const windowAt = (t,a,b,c,d) => part(t,a,b)*(1-part(t,c,d));
const mix = T.MathUtils.lerp;
const random = n => {const x=Math.sin(n*127.17+38.93)*43758.5453;return x-Math.floor(x);};
const scene = new T.Scene();
scene.background = new T.Color(0x0a1929);
scene.fog = new T.FogExp2(0x0a1929,.018);
const camera = new T.PerspectiveCamera(42,innerWidth/innerHeight,.14,155);
const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(devicePixelRatio||1);
renderer.setSize(innerWidth,innerHeight,false);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.29;
renderer.debug.onShaderError=(gl,program)=>{throw Error(gl.getProgramInfoLog(program));};
document.body.prepend(renderer.domElement);

await document.fonts.load('700 42px Manrope');

const key=new T.DirectionalLight(0xcbeaff,2.3);
key.position.set(-9,14,18);
const fill=new T.DirectionalLight(0x417ffa,2.9);
fill.position.set(11,7,-18);
scene.add(key,fill,new T.HemisphereLight(0xa4c5e7,0x324962,1.55));

const atmosphere = new T.Mesh(new T.SphereGeometry(104,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{chapter:{value:0}},
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;uniform float chapter;
  void main(){vec3 d=normalize(ray);
    float broad=exp(-pow((d.y-.03)*2.8,2.));
    float right=pow(max(dot(d,normalize(vec3(.72,.24,-.78))),0.),4.);
    float left=pow(max(dot(d,normalize(vec3(-.72,-.23,-.94))),0.),7.);
    vec3 c=vec3(.003,.008,.015)+broad*right*vec3(.017,.042,.083)+left*vec3(.018,.016,.037)*chapter;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
}));
atmosphere.renderOrder=-50;
scene.add(atmosphere);
const positions=[], colors=[];
for(let i=0;i<3600;i++){
  const x=(random(i*7+1)-.5)*78,y=(random(i*7+2)-.43)*46,z=26-random(i*7+3)*214;
  positions.push(x,y,z);
  const level=.18+random(i*7+4)*.48;
  colors.push(level*.36,level*.62,level);
}
const starsGeo=new T.BufferGeometry();
starsGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
starsGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
scene.add(new T.Points(starsGeo,new T.PointsMaterial({
  size:.044,vertexColors:true,transparent:true,opacity:.7,depthWrite:false,toneMapped:false
})));

const cold='#cde6ff', cyan='#93d7fc', dim='#7fabc9', warm='#ffd298';
const ink3d=0x6095c1, steel=0x5483b5;
const faceMaterial=(color,emissive=color)=>new T.MeshStandardMaterial({
  color,emissive,emissiveIntensity:.12,metalness:.22,roughness:.39
});
function stroke(points,color=ink3d,opacity=.55){
  const geom=new T.BufferGeometry().setFromPoints(points);
  const mat=new T.LineBasicMaterial({color,transparent:true,opacity,toneMapped:false});
  return new T.Line(geom,mat);
}
function tube(points,color,radius=.04,segments=80,opacity=1){
  const path=new T.CatmullRomCurve3(points);
  const geom=new T.TubeGeometry(path,segments,radius,6,false);
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,toneMapped:false}));
  return {mesh,path,segments};
}
function panel(lines,width,options={}){
  const {
    font='600 42px monospace',color=cold,accent=cyan,back=null,
    strokeColor='#7199c6',lead=true,padding=28,lineHeight=57,textureWidth=960
  }=options;
  const canvas=document.createElement('canvas');
  canvas.width=textureWidth;
  canvas.height=lines.length*lineHeight+padding*2;
  const ctx=canvas.getContext('2d');
  if(back){
    ctx.fillStyle=back;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle=strokeColor;
    ctx.lineWidth=2;
    ctx.strokeRect(2,2,canvas.width-4,canvas.height-4);
  }
  ctx.textBaseline='middle';
  ctx.font=font;
  lines.forEach((text,index)=>{
    ctx.fillStyle=index===0&&lead?accent:color;
    ctx.fillText(text,padding,padding+lineHeight*(index+.5),canvas.width-padding*2);
  });
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width*canvas.height/canvas.width),new T.MeshBasicMaterial({
    map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
  }));
  return mesh;
}
function stamp(text,width,options={}){
  return panel([text],width,{padding:6,lineHeight:56,textureWidth:560,font:'800 36px Manrope',...options});
}
function at(parent,mesh,x,y,z){
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
function grid(w,h,columns,rows,color=steel){
  const geom=[];
  for(let x=0;x<=columns;x++){const a=-w/2+w*x/columns;geom.push(a,-h/2,0,a,h/2,0);}
  for(let y=0;y<=rows;y++){const a=-h/2+h*y/rows;geom.push(-w/2,a,0,w/2,a,0);}
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(geom,3));
  return new T.LineSegments(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.45,toneMapped:false}));
}

const input = [
 ['D-001','17/06/26',' a ','18,5',17,'A',18.5],
 ['D-001','2026-06-17','A','18.50',17,'A',18.5],
 ['D-002','17 juin 2026','b','42.00',17,'B',42],
 ['D-003','18/06/2026',' a','—',18,'A',null],
 ['D-004','18-06-26',' C ','31,2',18,'C',31.2],
 ['D-005','2026-06-19','a','24',19,'A',24],
 ['D-006','20/06/26','c','38.5',20,'C',38.5],
 ['D-007','21 juin 2026','B ','52,00',21,'B',52]
];
const facts = [...new Map(input.map(row=>[row[0],row])).values()];
const usable = facts.filter(row=>row[6]!==null);
const display = n => new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n);
const total = usable.reduce((n,row)=>n+row[6],0);
const daily = [17,18,19,20,21].map(day=>usable.filter(row=>row[4]===day).reduce((n,row)=>n+row[6],0));
const categories = ['A','B','C'].map(category=>usable.filter(row=>row[5]===category).reduce((n,row)=>n+row[6],0));

const raw = new T.Group();
scene.add(raw);
const rawProps = [
  {p:[-3.85,1.55,10], yaw:.21, size:6.85, words:['SAISIE LIBRE','17 juin / a / dix-huit et demi','copie ?  –  valeur à vérifier','date : 18 juin    /    sans valeur'], shade:'#153048d0'},
  {p:[4.8,.25,6], yaw:-.27, size:7.65, words:['EXPORT CSV','id;date;catégorie;valeur','D-001;17/06/26; a ;18,5','D-001;2026-06-17;A;18.50','D-003;18/06/2026; a ;'], shade:'#112940e8'},
  {p:[2.9,2.35,-8], yaw:-.20, size:7.1, words:['FLUX SEMI-STRUCTURÉ','{ "id": "D-002",','  "date": "17 juin 2026",','  "attributs": { "catégorie": "b" },','  "valeur": "42.00" }'], shade:'#143149e1'},
  {p:[-5.2,.15,-12], yaw:.24, size:7.7, words:['TABLE SOURCE','id        date        catégorie','D-004     18-06-26    C','D-005     2026-06-19  a','D-006     20/06/26    c'], shade:'#102841e5'},
  {p:[6.1,.65,-21], yaw:-.24, size:6.7, words:['CHAMPS HÉTÉROGÈNES','« a »    « A »    « a  »','« 18,5 »   « 18.50 »','valeur = null'], shade:'#15324ae0'}
].map(({p,yaw,size,words,shade},i)=>{
  const mesh=panel(words,size,{back:shade,font:'600 44px monospace',accent:i===4?warm:cyan});
  raw.add(mesh);
  return {mesh,p,yaw,i};
});
const literals = ['D-001','17/06/26','2026-06-17','18,5','"attributs":','{ … }','[ … ]','A  │  B','42.00','null','18-06-26','" a "','C','D-006','en cours','31,2'];
const fragments=Array.from({length:106},(_,i)=>{
  const text=literals[i%literals.length],x=(random(i*7+2)-.5)*26,
    y=(random(i*7+3)-.43)*14,z=18-random(i*7+4)*48;
  const mesh=stamp(text,1.4+random(i*7+5)*1.65,{
    font:'600 43px monospace',accent:i%9===0?warm:i%3===0?'#9ebef1':'#7bc4df'
  });
  raw.add(mesh);
  return {mesh,x,y,z,i};
});

const processing=new T.Group();
processing.position.z=-40;
scene.add(processing);
const anchors=[-4.57,-1.53,1.49,4.39];
const colWidths=[2.4,2.7,2.45,2.12];
const cells=input.flatMap((row,r)=>anchors.map((x,c)=>{
  const original=stamp(row[c],colWidths[c],{font:'600 43px monospace',accent:r===1?'#ffd298':cold});
  const normalized=[row[0],`2026-06-${row[4]}`,row[5],row[6]===null?'—':display(row[6])][c];
  const clean=stamp(normalized,colWidths[c],{font:'650 43px monospace',accent:r===3&&c===3?warm:cyan});
  processing.add(original,clean);
  return {original,clean,r,c,x,rawX:x+(random(r*17+c*8+1)-.5)*4.2,
    rawY:(3.8-r*.88)+(random(r*17+c*8+2)-.5)*2.4,rawZ:(random(r*17+c*8+3)-.5)*5.5};
}));
const tableGrid=at(processing,grid(11.9,5.28,4,8),.05,.39,-.13);
const gridTitle=at(processing,stamp('DONNÉES NORMALISÉES',7.1,{accent:'#e5f0ff',font:'800 40px Manrope'}),-2.28,4.08,.05);
const heads=['ID','DATE','CATÉGORIE','VALEUR'].map((label,i)=>
  at(processing,stamp(label,colWidths[i],{accent:dim,font:'800 36px Manrope'}),anchors[i],2.70,.10));
const status=at(processing,stamp('1 doublon retiré   /   1 valeur manquante signalée',9.8,{
  accent:warm,font:'650 24px Manrope'
}),-.89,3.50,.12);

const model=new T.Group();
model.position.z=-58;
scene.add(model);
const modelTables=[
  {at:[-5.4,1.7,-.6],name:'CALENDRIER',detail:'jour · mois · année',color:cyan},
  {at:[-5.3,-1.15,.3],name:'CATÉGORIES',detail:'code · libellé',color:cyan},
  {at:[3.6,.7,-1.3],name:'OBSERVATIONS',detail:'id · date · catégorie · valeur',color:'#f4e4cb'}
].map(({at:p,name,detail,color},i)=>{
  const section=new T.Group();
  model.add(section);
  section.position.set(...p);
  const width=i===2?7.4:5.7;
  at(section,panel([name,detail],width,{back:'#132d46e8',accent:color,font:'700 39px Manrope'}),0,0,0);
  at(section,grid(i===2?6.3:4.5,1.1,4,4),0,-1.54,-.3);
  return {section,p,i,width};
});
const observations=modelTables[2];
const connectors=modelTables.slice(0,2).map(({p,width},index)=>{
  const [x,y,z]=p;
  const start=V(x+width/2,y,z);
  const end=V(observations.p[0]-observations.width/2,observations.p[1]+(index===0?.27:-.27),observations.p[2]);
  const link=tube([start,V(start.x+.75,start.y,start.z),V(end.x-.7,end.y,end.z),end],0x91d8fc,.044,64);
  model.add(link.mesh);
  return link;
});
const measure=at(model,stamp('MESURE  /  SOMME DES VALEURS',7.6,{
  accent:warm,font:'750 28px Manrope'
}),3.65,-1.85,-.2);

const charts = [];
const chartColors=[0x61a8ec,0x8de1f6,0xe5b889];
function chartBase(parent,x,y,z,yaw,title,width,height){
  const group=new T.Group();
  group.position.set(x,y,z);
  group.rotation.y=yaw;
  parent.add(group);
  group.userData.caption=at(group,stamp(title,width,{accent:'#c9e4fb',font:'800 39px Manrope'}),0,height+.66,.02);
  return group;
}
function axes(group,w,h){
  for(let i=0;i<=4;i++){
    const y=h*i/4;
    group.add(stroke([V(-w/2,y,0),V(w/2,y,0)],i===0?0xa8bddb:0x5279a6,i===0?.76:.31));
  }
  group.add(stroke([V(-w/2,0,0),V(-w/2,h,0)],0xa8bddb,.62));
}
function lineChart(parent,x,y,z,yaw,width,height,start){
  const group=chartBase(parent,x,y,z,yaw,'ÉVOLUTION / PAR JOUR',width,height);
  axes(group,width,height);
  const data=daily.map((value,i)=>V(-width*.43+width*.84*i/(daily.length-1),value/65*height,.08));
  const trend=tube(data,0x9de7ff,.036,94);
  group.add(trend.mesh);
  const plotGeometry=new T.SphereGeometry(.105,12,8);
  const pointMaterial=new T.MeshBasicMaterial({color:0xe0f7ff,toneMapped:false});
  const marks=data.map((point,i)=>{
    const marker=at(group,new T.Mesh(plotGeometry,pointMaterial),point.x,point.y,.10);
    at(group,stamp(String(17+i)+'/06',1.4,{accent:'#a9c2dd',font:'700 62px Manrope'}),point.x,-.40,.01);
    return marker;
  });
  charts.push(t=>{
    const progress=part(t,start,start+2.3);
    trend.mesh.geometry.setDrawRange(0,Math.floor(trend.segments*progress)*6*6);
    marks.forEach((marker,i)=>marker.scale.setScalar(part(progress,i*.21,i*.21+.13)));
  });
  return group;
}
function barsChart(parent,x,y,z,yaw,width,height,start){
  const group=chartBase(parent,x,y,z,yaw,'COMPARAISON / PAR CATÉGORIE',width,height);
  axes(group,width,height);
  const barGeometry=new T.BoxGeometry(1,1,1);
  const bars=categories.map((value,i)=>{
    const dx=(i-1)*width*.28;
    const bar=at(group,new T.Mesh(barGeometry,faceMaterial(chartColors[i])),dx,0,.40);
    at(group,stamp(['A','B','C'][i],1.62,{accent:'#a9c2dd',font:'750 65px Manrope'}),dx,-.40,.55);
    const amount=at(group,stamp(display(value),1.78,{accent:cold,font:'800 65px Manrope'}),dx,0,.55);
    return {bar,amount,value};
  });
  charts.push(t=>bars.forEach(({bar,amount,value},i)=>{
    const grow=part(t,start+i*.19,start+2+i*.19);
    const size=value/100*height*grow;
    bar.scale.set(width*.155,Math.max(.001,size),.75);
    bar.position.y=size/2;
    amount.position.y=size+.37;
    amount.material.opacity=part(grow,.72,1);
  }));
  return group;
}
function donut(parent,x,y,z,yaw,radius,start){
  const group=new T.Group();
  group.position.set(x,y,z);
  group.rotation.y=yaw;
  parent.add(group);
  at(group,stamp('RÉPARTITION',radius*3.1,{accent:'#c9e4fb'}),0,radius+1,.04);
  let angle=.26;
  const arcs=categories.map((value,i)=>{
    const length=value/total*Math.PI*2;
    const mesh=new T.Mesh(new T.TorusGeometry(radius,.16,12,74,length-.065),
      faceMaterial(chartColors[i]));
    mesh.rotation.z=angle;
    angle+=length;
    group.add(mesh);
    return mesh;
  });
  at(group,stamp('A   /   B   /   C',radius*2.1,{accent:dim,font:'800 36px Manrope'}),0,0,.2);
  charts.push(t=>arcs.forEach((arc,i)=>arc.scale.setScalar(part(t,start+i*.15,start+1.6+i*.15))));
  return group;
}
function metric(parent,x,y,z,width,value,label,accent=cyan,back=null){
  return at(parent,panel([value,label],width,{
    accent,back,font:'750 46px Manrope',lineHeight:60,padding:20,textureWidth:520
  }),x,y,z);
}

const galaxy=new T.Group();
scene.add(galaxy);
const firstPlot=lineChart(galaxy,-4.6,-2.35,-78,.34,10.1,4.8,21.9);
const firstBars=barsChart(galaxy,6.1,-3.8,-91,-.35,9.7,6,24.2);
const ring=donut(galaxy,-6.5,1.7,-107,.22,2.55,26.2);
const labels=new T.Group();
labels.position.set(5.7,.62,-112);
labels.rotation.y=-.33;
galaxy.add(labels);
metric(labels,0,2.1,0,5.3,display(total),'TOTAL DES VALEURS',cold,'#15334ddf');
metric(labels,0,.15,-.9,4.7,String(usable.length),'VALEURS RENSEIGNÉES',cyan,'#122942d7');
metric(labels,0,-1.8,-1.3,4.7,String(facts.length),'OBSERVATIONS UNIQUES',warm,'#142c45df');

const satellites=[];
for(let i=0;i<22;i++){
  const x=(i%2?-1:1)*(7.3+random(701+i)*8.0),y=(random(760+i)-.44)*11,z=-72-random(790+i)*58;
  const width=1.0+random(823+i)*1.9;
  const marks=Array.from({length:6},(_,k)=>V(k*width/5-width/2,(random(i*67+k)*.73-.36),0));
  const trace=stroke(marks,i%3===0?0xa0d6e5:0x4f8bc0,.23);
  const baseline=stroke([V(-width/2,-.45,0),V(width/2,-.45,0)],0x507493,.19);
  const cluster=new T.Group();
  cluster.position.set(x,y,z);
  cluster.rotation.y=x>0?-.27:.29;
  cluster.add(trace,baseline);
  galaxy.add(cluster);
  satellites.push(cluster);
}
const orbital=[];
for(let i=0;i<8;i++){
  const radius=8.2+random(i*33+600)*5.2,z=-91-i*5.9;
  const points=Array.from({length:92},(_,k)=>{
    const a=k/91*Math.PI*2;
    return V(Math.cos(a)*radius,Math.sin(a)*2.5-2.0,z+Math.sin(a)*4.1);
  });
  const mesh=stroke(points,i%2?0x507aa5:0x679bcb,.20);
  galaxy.add(mesh);
  orbital.push(mesh);
}

const dashboard = new T.Group();
dashboard.position.set(0,1.05,-137);
dashboard.scale.setScalar(.97);
scene.add(dashboard);
const floor=new T.GridHelper(100,67,0x5f85ab,0x325173);
floor.position.set(0,-5.85,-108);
floor.material.transparent=true;
floor.material.opacity=.19;
galaxy.add(floor);
const backdrop=new T.Mesh(new T.PlaneGeometry(19.3,9.8),new T.MeshBasicMaterial({
  color:0x122c43,transparent:true,opacity:.38,depthWrite:false,toneMapped:false
}));
at(dashboard,backdrop,0,-.1,-.5);
const outline=[V(-9.65,-5,0),V(9.65,-5,0),V(9.65,4.8,0),V(-9.65,4.8,0),V(-9.65,-5,0)];
dashboard.add(stroke(outline,0x6392bd,.52));
at(dashboard,stamp('TABLEAU DE BORD',10.2,{accent:'#e7f4ff',font:'800 47px Manrope'}),-4.0,3.75,.15);
at(dashboard,stamp('JEU DE DÉMONSTRATION',5.5,{accent:dim,font:'750 31px Manrope'}),6.3,3.83,.15);
dashboard.add(stroke([V(-9.2,2.9,.04),V(9.2,2.9,.04)],0x72a1cc,.45));
metric(dashboard,-5.75,2.02,.25,4.55,display(total),'TOTAL',cold,'#18354d');
metric(dashboard,0,2.02,.25,4.55,String(facts.length),'OBSERVATIONS',cyan,'#18354d');
metric(dashboard,5.75,2.02,.25,4.55,String(usable.length),'VALEURS RENSEIGNÉES',warm,'#18354d');
lineChart(dashboard,-4.85,-3.90,.05,0,7.8,3.85,32.4);
barsChart(dashboard,4.6,-3.90,.05,0,7.5,3.85,32.65);

const paths=[
 [0,V(.40,1.1,26),V(-.1,1.10,6)],
 [3.5,V(-.7,.9,17),V(-.4,1.0,-5)],
 [6.7,V(1.2,1.3,3),V(1.6,1.30,-15)],
 [9.3,V(-.15,1.7,-11),V(.1,1.0,-31)],
 [12.4,V(.24,1.7,-21.7),V(.03,.35,-40)],
 [15.8,V(.12,1.45,-25.9),V(.03,.4,-40)],
 [19.2,V(-.85,1.7,-39.0),V(-.65,.65,-57)],
 [22.3,V(2.1,2.0,-51.7),V(-1.2,.86,-72)],
 [25.1,V(.65,1.4,-65),V(-2.4,.7,-81)],
 [27.5,V(-2.8,2.95,-82),V(2.3,1.12,-101)],
 [30.5,V(1.4,3.55,-100),V(-1.65,1.48,-118)],
 [33.4,V(-1.0,2.0,-114),V(-.15,.65,-137)],
 [36,V(.15,1.2,-118),V(.02,.54,-137)],
 [38,V(.08,1.13,-118.5),V(.02,.54,-137)]
];
const flight=new T.CatmullRomCurve3(paths.map(x=>x[1]));
const view=new T.CatmullRomCurve3(paths.map(x=>x[2]));
const aim=V(0,0,0);
function draw(t){
  const i=paths.findLastIndex(row=>row[0]<=t);
  const segment=Math.min(paths.length-2,i);
  const p=(segment+clamp((t-paths[segment][0])/(paths[segment+1][0]-paths[segment][0])))/(paths.length-1);
  flight.getPoint(p,camera.position);
  view.getPoint(p,aim);
  camera.lookAt(aim);
  camera.rotateZ(.019*Math.sin(t*.43)*(1-part(t,32,37)));
  atmosphere.position.copy(camera.position);
  atmosphere.material.uniforms.chapter.value=part(t,20,26);

  raw.visible=t<12;
  rawProps.forEach(({mesh,p,yaw,i})=>{
    mesh.position.set(p[0]+Math.sin(t*.28+i)*.33,p[1]+Math.sin(t*.34+i*1.2)*.22,p[2]);
    mesh.rotation.set(.04*Math.sin(i+t*.3),yaw+.05*Math.sin(t*.37+i),.045*Math.sin(t*.29+i));
    mesh.material.opacity=(.94-i*.022)*(1-part(t,9.5,12.0));
  });
  fragments.forEach(({mesh,x,y,z,i})=>{
    mesh.position.set(x+Math.sin(t*.40+i*.7)*.31,y+Math.sin(t*.37+i)*.55,z+Math.cos(t*.29+i)*.45);
    mesh.rotation.set(.23*Math.sin(t*.33+i),.36*Math.sin(t*.22+i*.68),.31*Math.sin(t*.34+i));
    mesh.material.opacity=(.27+random(i+320)*.44)*(1-part(t,9.0,12.0));
  });

  processing.visible=t>7.8&&t<20.5;
  const aligned=part(t,10.2,14.0);
  const removed=part(t,13.2,14.7);
  const tableVisible=windowAt(t,8,10.3,17.9,20.2);
  tableGrid.material.opacity=tableVisible*aligned*.53;
  gridTitle.material.opacity=tableVisible*part(t,12.0,14.6);
  heads.forEach(mesh=>{mesh.material.opacity=tableVisible*aligned;});
  status.material.opacity=tableVisible*part(t,14.2,15.5);
  cells.forEach(({original,clean,r,c,x,rawX,rawY,rawZ})=>{
    const order=part(t,10.35+r*.09+c*.09,13.0+r*.09+c*.09);
    const normal=part(t,11.55+r*.14,13.3+r*.12);
    const cleanRow=r>1?r-1:r;
    const goalY=2.04-cleanRow*.66;
    const originalY=2.04-r*.66;
    let y=mix(rawY,originalY,order);
    if(r===1)y=mix(y,2.04,removed);
    if(r>1)y=mix(y,goalY,removed);
    const z=mix(rawZ,.11,order);
    const left=mix(rawX,x,order);
    original.position.set(left,y,z);
    clean.position.set(left,y,z+.017);
    original.rotation.y=clean.rotation.y=(1-order)*Math.sin(r*.5+c)*.34;
    const duplicate=r===1?1-removed:1;
    original.material.opacity=tableVisible*duplicate*(1-normal);
    clean.material.opacity=tableVisible*duplicate*normal;
  });

  model.visible=t>14.3&&t<24.1;
  const construct=part(t,16.55,19.05);
  modelTables.forEach(({section,p,i})=>{
    const shift=1-part(construct,i*.13,.66+i*.13);
    section.position.set(p[0]+(i<2?-3:3.0)*shift,p[1]+(i%2?-1:1)*shift,p[2]+shift*(i%2?-.8:2.0));
    section.rotation.y=(i<2?.30:-.30)*shift;
    const opacity=windowAt(t,14.9+i*.28,17+i*.38,22.9,24.1);
    section.children.forEach((mesh,j)=>{mesh.material.opacity=opacity*(j===0?1:.44);});
  });
  connectors.forEach(({mesh,segments},i)=>{
    const amount=part(t,19.1+i*.18,20.75+i*.23);
    mesh.geometry.setDrawRange(0,Math.floor(segments*amount)*36);
  });
  measure.material.opacity=windowAt(t,19.7,21.0,22.6,24.1);

  galaxy.visible=t>21.55;
  firstPlot.visible=camera.position.z>-77.7;
  firstBars.visible=camera.position.z>-90.6;
  firstPlot.userData.caption.material.opacity=part(camera.position.z+78,3.2,8.7);
  firstBars.userData.caption.material.opacity=part(camera.position.z+91,3.2,8.7);
  ring.visible=camera.position.z>-106.8;
  labels.visible=camera.position.z>-111.7;
  floor.material.opacity=.20*part(t,19.3,23.4);
  orbital.forEach((line,i)=>{line.material.opacity=.16*part(t,19.4+i*.18,23.9+i*.18);});
  satellites.forEach((cluster,i)=>{
    cluster.rotation.z=Math.sin(i+t*.22)*.065;
  });
  dashboard.visible=t>29.8;
  charts.forEach(fn=>fn(t));

  renderer.render(scene,camera);
}

window.__seek=t=>draw(Math.max(0,Math.min(38,Number(t)||0)));
window.__seek(1);
window.__ready=true;

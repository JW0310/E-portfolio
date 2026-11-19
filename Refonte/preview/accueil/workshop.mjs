import {T, Batch, randomSource} from '../projets/geometry.mjs';
import {displayGlass, shopEntrance} from '../projets/architecture.mjs';
import {smooth, mix} from '../projets/route.mjs';
import {doorAt, doorFace, drawingTable, insideAt, poseAt, stages, storefront} from './route.mjs';
import {sheetMaps, traceMap, sheetSize} from './sheets.mjs';
import {buildPlace} from './place.mjs';

const petrol = 0x20414c;
const edge = 0x395764;
const {entrance} = storefront;
const floorHeight = .246;
const mainWindow = {x:1.95, width:3.71, bottom:.86, top:3.19};
const getAsset = name => new URL('./assets/'+name, import.meta.url).href;

function plasterMaterial(m) {
  const map=m.panel(512,512,(ctx,w,h)=>{
    const rng=randomSource(937);
    ctx.fillStyle='#ddd3c2';
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<310;i++){
      const x=rng()*w,y=rng()*h,r=8+rng()*25;
      const color=i%2?'116,98,79':'255,247,230';
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+color+',.036)');
      g.addColorStop(1,'rgba('+color+',0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<15000;i++){
      ctx.fillStyle=i%3===0?'#68594f15':'#f8f2e45e';
      ctx.fillRect(rng()*w,rng()*h,1+rng()*1.3,1+rng()*1.2);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return m.surface({color:0xe1d6c0,roughness:.91,map,
    normalMap:m.stone.normalMap,normalScale:new T.Vector2(.072,.072)});
}

function lamp(b, m, parent, x, y, z, mount, {desk=false}={}) {
  const metal=m.surface({color:desk?0x2b3b3c:0x414743,roughness:.49,metalness:.47,envMapIntensity:desk?.31:.74});
  const brass=m.surface({color:0x776453,roughness:.40,metalness:.68});
  const bulb=m.surface({color:0xffe4ac,roughness:.58,emissive:0xffc484,emissiveIntensity:1.14},true);
  const shade=new T.LatheGeometry(
    [[.02,.135],[.047,.130],[.049,.093],[.080,.065],[.106,.023],[.127,0],[.128,-.014]]
      .map(([r,h])=>new T.Vector2(r,h)),26);
  shade.computeVertexNormals();
  metal.side=T.DoubleSide;
  const scale=desk?1.28:1;
  b.place(shade,metal,x,y,z,scale,scale,scale);
  shade.dispose();
  b.post(x,y-.009,z,.109*scale,.009,bulb);
  b.post(x,y+.155,z,.033,.068,brass);
  if(desk){
    const elbow=[x-.72,y+.16,z-.17], joint=[x-.14,y+.19,z-.045];
    b.post(mount[0],mount[1],mount[2],.069,.07,metal);
    for(const offset of [-.017,.017]){
      const lift=p=>[p[0],p[1]+offset,p[2]];
      b.line(lift(mount),lift(elbow),.013,metal);
      b.line(lift(elbow),lift(joint),.013,metal);
    }
    b.line(joint,[x,y+.145,z],.018,brass);
    for(const p of [elbow,joint])b.post(...p,.028,.042,brass);
  }else b.line([x,y+.17,z],mount,.008,metal);
  const light=new T.PointLight(0xffc89b,2,5.2,2);
  light.position.set(x,y-.088,z);
  parent.add(light);
  return {light,bulb};
}

function paintedTrim(b,m,paint,x,y,z,w,h,d) {
  b.box(x,y,z,w,h,d,paint,0xffffff,.58);
  const horizontal=w>h;
  const width=horizontal?w-.013:w*.31;
  const height=horizontal?h*.31:h-.017;
  b.box(x,y,z+d/2+.009,width,height,.025,m.wood,edge);
}

function bay(b,m,paint,{x,width,bottom,top}) {
  const outer=width+.16;
  b.box(x,(bottom+.37)/2,.065,outer,bottom-.36,.232,paint,0xffffff,.71);
  b.box(x,bottom-.18,.196,width-.16,.245,.039,m.wood,edge);
  b.box(x,bottom-.18,.224,width-.222,.195,.022,paint,0xf5f2ef,.73);
  b.box(x,bottom-.022,.194,outer+.03,.054,.155,m.wood,petrol);
  b.box(x,bottom+.008,.206,outer+.055,.027,.178,m.wood,edge);
  paintedTrim(b,m,paint,x,top,.154,outer,.133,.208);
  for(const side of [-1,1])paintedTrim(b,m,paint,x+side*(width/2+.04),(top+bottom)/2,.158,
    .14,top-bottom+.108,.201);
}

function shell(b,m,group,paint,floor,low) {
  const left=-4.48,right=4.11;
  const plaster=plasterMaterial(m);
  const roomWidth=right-left, roomX=(right+left)/2, back=-5.08;
  b.box(roomX,.194,back/2-.05,roomWidth,.104,-back-.10,floor,0xc8b79c,1.9);
  const rng=randomSource(6721);
  const plank=.181;
  for(let x=left;x<right;){
    const width=Math.min(plank,right-x);
    for(let z=back;z<-.13;){
      const length=Math.min(1.08+rng()*1.17,-.13-z);
      const tint=new T.Color(0xd8c4a7).multiplyScalar(.88+rng()*.18);
      b.box(x+width/2,.231,z+length/2,width-.0019,.029,length-.0028,floor,tint,1.88);
      z+=length;
    }
    x+=width;
  }
  b.box(roomX,3.38,back/2,roomWidth+.09,.133,-back,plaster,0xe1dace,2.62);
  const opening={x:3.02,w:1.39,bottom:1.23,top:2.94};
  const lower=opening.x-opening.w/2,upper=opening.x+opening.w/2;
  for(const [from,to] of [[left,lower],[upper,right]])b.box((from+to)/2,1.78,back,to-from,3.36,.16,plaster,0xe9dac1,2.35);
  b.box(opening.x,(opening.bottom+.12)/2,back,opening.w,opening.bottom-.12,.16,plaster,0xe9dac1,2.35);
  b.box(opening.x,(3.46+opening.top)/2,back,opening.w,3.46-opening.top,.16,plaster,0xe9dac1,2.35);
  const high=opening.top-opening.bottom, center=(opening.top+opening.bottom)/2;
  const courtyard=m.surface({color:0x81918c,map:m.stone.map,roughness:.92,
    emissive:0x91a9a8,emissiveIntensity:.19},true);
  b.box(opening.x+.22,center+.15,back-1.27,2.29,2.80,.11,courtyard,0xc7cab9,1.46);
  const rearGlass=m.physical({color:0xc5d3db,roughness:.3,metalness:.18,envMapIntensity:.68,
    transparent:true,opacity:.19,depthWrite:false},true);
  b.face(opening.x,center,back-.035,opening.w-.10,high-.12,rearGlass);
  for(const xx of [lower+.035,opening.x,upper-.035]){
    b.box(xx,center,back+.039,.066,high,.092,m.wood,petrol);
  }
  for(const yy of [opening.bottom+.03,center+.22,opening.top-.031]){
    b.box(opening.x,yy,back+.039,opening.w,.069,.104,m.wood,edge);
  }
  b.box(opening.x,opening.bottom-.025,back+.074,opening.w+.20,.082,.287,m.trim,0xe2d7c5,1.12);
  const curtain=m.surface({color:0xd8c7ab,map:m.curtain.map,roughness:.92,side:T.DoubleSide},true);
  b.face(upper-.143,center-.011,back+.109,.285,high-.034,curtain);
  b.line([lower-.064,opening.top+.074,back+.137],[upper+.062,opening.top+.074,back+.137],.014,m.bronze);
  for(const x of [left,right]){
    b.box(x,1.79,back/2,.14,3.27,-back,plaster,0xe0cdb3,1.94);
    b.box(x+Math.sign(-x)*.085,.296,back/2,.046,.099,-back-.15,m.wood,0x756f5e);
  }
  b.box(roomX,.297,back+.103,roomWidth-.13,.102,.046,m.wood,0x6c6655);
  for(const x of [-2.93,-.12,2.88]){
    b.box(x,3.24,back/2,.138,.131,-back-.09,m.wood,0x9b886e);
    b.box(x,3.165,back/2,.112,.029,-back-.13,m.wood,0xac9979);
  }
  for(const x of [left,-1.70,.022,right])paintedTrim(b,m,paint,x,1.87,.169,.23,3.13,.279);
  for(const x of [left,-1.70,.022,right]){
    b.box(x,.491,.21,.29,.296,.285,m.wood,petrol);
    b.box(x,3.30,.204,.30,.116,.324,m.wood,edge);
  }
  for(const [from,to] of [[-4.48,entrance-.78],[entrance+.78,4.11]]){
    b.box((from+to)/2,.389,.106,to-from,.053,.342,m.wood,petrol);
    b.box((from+to)/2,.350,.119,to-from,.032,.344,m.foundation,0xb1a398,1.36);
  }
  const doorGroup=new T.Group();
  doorGroup.name='Porte de l’Atelier du Trait';
  group.add(doorGroup);
  shopEntrance(b,m,entrance,petrol,edge,{through:true,doorGroup});
  b.box(entrance,.223,-.297,1.35,.048,.158,m.wood,0xa78e66);
  bay(b,m,paint,mainWindow);
  const annex={x:-3.07,width:2.35,bottom:.87,top:3.19};
  bay(b,m,paint,annex);
  b.box(annex.x,2.74,.179,annex.width,.059,.079,m.wood,edge);
  b.box(annex.x,(annex.top+annex.bottom)/2,.170,.063,annex.top-annex.bottom,.098,m.wood,petrol);
  const glazing=m.physical({
    color:0xa4b5b9,roughness:.22,metalness:.32,transparent:true,opacity:.145,depthWrite:false
  },true);
  b.face(annex.x,(annex.bottom+annex.top)/2,.147,annex.width,annex.top-annex.bottom,glazing);
  const insideGlazing=m.physical({
    color:0x9aacb8,roughness:.28,metalness:.13,side:T.BackSide,transparent:true,opacity:.13,depthWrite:false
  },true);
  if(!low)b.face(mainWindow.x,(mainWindow.bottom+mainWindow.top)/2,.129,mainWindow.width,
    mainWindow.top-mainWindow.bottom,insideGlazing);
  for(const x of [mainWindow.x-mainWindow.width/2,mainWindow.x+mainWindow.width/2,annex.x-annex.width/2,annex.x+annex.width/2]){
    b.box(x,2.014,.006,.075,2.31,.117,m.wood,petrol);
  }
  for(const {x,width,bottom,top} of [mainWindow,annex]){
    b.box(x,bottom+.021,-.055,width+.14,.089,.287,m.wood,edge);
    b.box(x,top+.043,-.047,width+.11,.094,.24,m.wood,petrol);
  }

  const line=m.panel(1664,136,(ctx,w,h)=>{
    ctx.strokeStyle='#d8be936e';ctx.lineWidth=2;
    ctx.strokeRect(18,16,w-36,h-32);
    ctx.strokeRect(25,22,w-50,h-44);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f0d5aa';
    ctx.shadowColor='#101c23';ctx.shadowOffsetY=2;ctx.shadowBlur=2;
    ctx.font='italic 500 77px Georgia, serif';
    ctx.fillText('Atelier du Trait',w*.425,h*.53,w*.248);
  });
  const sign=m.surface({map:line,roughness:.64,transparent:true,depthWrite:false,
    emissiveMap:line,emissive:0xffdfb3,emissiveIntensity:.15},true);
  const fascia=m.surface({color:0x1c3441,roughness:.82,envMapIntensity:.13});
  b.box(-.14,3.68,.116,8.69,.586,.378,paint,0xffffff,.94);
  b.box(-.14,3.67,.310,8.49,.453,.031,fascia,0xefefef,.83);
  b.face(-.14,3.67,.332,8.37,.432,sign);
  for(const [y,w,h,d] of [[3.37,8.75,.046,.46],[3.96,8.86,.069,.46],[4.021,8.95,.046,.49]]){
    b.box(-.14,y,.139,w,h,d,m.wood,edge);
  }
  const paintMap=async()=>{
    const map=await new T.TextureLoader().loadAsync(getAsset('bois-petrole.webp'));
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=8;
    m.add(map);
    paint.color.setHex(0xffffff);
    paint.map=map;
    paint.bumpMap=map;
    paint.bumpScale=.014;
    paint.needsUpdate=true;
    fascia.map=map;
    fascia.color.setHex(0xffffff);
    fascia.needsUpdate=true;
  };
  const displayLamp=lamp(b,m,group,-3.02,2.55,-1.07,[-3.02,3.33,-1.07]);
  const roomLamp=lamp(b,m,group,1.62,2.78,-3.25,[1.62,3.34,-3.25]);
  const skylight=new T.PointLight(0xd4e5ff,0,5.1,2);
  skylight.position.set(opening.x,center+.23,back+.22);
  group.add(skylight);
  return {sign,paintMap,doorGroup,lamps:[displayLamp,roomLamp],courtyard,skylight};
}

function props(b,m) {
  b.box(-2.95,.91,-1.66,2.14,.075,.67,m.wood,0xa8865f);
  for(const x of [-3.89,-2.02]){
    b.box(x,.545,-1.67,.059,.68,.51,m.iron);
  }
  for(let i=0;i<4;i++)b.box(-3.33+i*.08,.966+i*.014,-1.56,.60,.013,.40,m.wood,0xe1cba3);
  const shelfWood=m.surface({color:0x66503d,roughness:.75});
  const rng=randomSource(3854);
  for(const y of [1.20,1.72,2.24,2.76]){
    b.box(-3.09,y,-4.77,2.42,.054,.43,shelfWood);
    for(const x of [-4.16,-2.08]){
      b.line([x,y-.16,-4.974],[x,y-.022,-4.65],.018,m.iron);
      b.box(x,y-.121,-4.987,.048,.179,.046,m.iron);
    }
    for(let i=0;i<5;i++){
      const x=-4.09+i*.465,w=.30+rng()*.09,h=.12+rng()*.13;
      const cover=[0x997e63,0x808474,0x6c655b,0xae997a][i%4];
      b.box(x,y+h/2+.026,-4.77,w,h,.299,m.wood,cover);
      b.box(x,y+h+.019,-4.769,w+.023,.038,.317,m.wood,cover);
      b.box(x,y+h/2+.033,-4.615,.084,.032,.010,m.wood,0xd3c4a3);
    }
  }
  b.box(3.15,1.05,-4.75,1.57,.064,.51,m.wood,0x7f5b42);
  b.box(3.15,.656,-4.78,1.51,.73,.419,m.wood,0x5d4735);
  for(const x of [2.80,3.48]){
    b.box(x,.674,-4.546,.672,.54,.074,m.wood,0x86684e);
    b.box(x,.673,-4.496,.598,.455,.032,m.wood,0x79614b);
    b.box(x,.889,-4.477,.121,.028,.041,m.bronze);
  }
  b.post(3.54,1.209,-4.69,.117,.27,m.zinc,0xa09a81);
  for(const [dx,dz,length] of [[-.068,.032,.46],[.018,-.021,.62],[.051,.050,.49],[-.020,.019,.37]]){
    b.line([3.54+dx,1.25,-4.69+dz],[3.54+dx*2.1,1.32+length,-4.69+dz*1.7],
      .025,m.wood,0xd7c6a3,1.11);
  }
  b.box(2.77,1.119,-4.711,.65,.062,.38,m.wood,0x97784d);
  b.box(2.81,1.167,-4.716,.57,.031,.33,m.wood,0xc1a377);
  b.post(-.85,.705,-3.48,.197,.052,m.wood,0x86644a);
  for(const angle of [0,2.0944,4.1888]){
    const x=Math.cos(angle),z=Math.sin(angle);
    b.line([-.85+x*.128,.69,-3.48+z*.128],[-.85+x*.22,floorHeight+.012,-3.48+z*.22],.028,m.iron);
  }
  b.flat(-.85,floorHeight+.005,-3.48,.56,.62,m.shade);
}

function frontDisplay(b,m){
  const x=1.91,z=-.625;
  for(const u of [x-.61,x+.61]){
    for(const zz of [z-.19,z+.19])b.box(u,.569,zz,.045,.641,.046,m.iron);
    b.box(u,.521,z,.036,.041,.43,m.iron);
  }
  b.box(x,.914,z,1.40,.048,.49,m.wood,0x8c6a4e);
  b.box(x-.31,.959,z+.052,.49,.024,.32,m.wood,0xa3865e);
  const page=m.panel(512,328,(ctx,w,h)=>{
    ctx.fillStyle='#e9d8b5';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#443832';ctx.font='34px Georgia, serif';ctx.fillText('Export CSV',41,73);
    ctx.font='23px monospace';ctx.fillStyle='#39414a';
    ctx.fillText('D-001;17/06/26; a ;18,5',41,156);
    ctx.fillText('D-001;2026-06-17;A;18.50',41,218);
    ctx.strokeStyle='#ab634f';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(40,168);ctx.lineTo(w-48,168);ctx.stroke();
  });
  const paper=m.surface({map:page,roughness:.89,emissiveMap:page,emissive:0xffffff,emissiveIntensity:.12},true);
  b.flat(x-.32,.974,z+.051,.45,.276,paper);
  b.post(x+.38,1.079,z-.039,.079,.272,m.zinc,0x9c8768);
  for(const [u,zz,h] of [[-.04,.012,.38],[.019,-.018,.51],[.037,.009,.29]]){
    b.line([x+.38+u,1.115,z-.039+zz],[x+.38+u*1.52,1.115+h,z-.039+zz*1.68],
      .018,m.wood,0xe0cba1,1.10);
  }
}

function pinboard(b,m) {
  const x=.20,y=2.06,z=-4.96,w=1.64,h=.79;
  b.box(x,y,z,w,h,.049,m.wood,0x9c8466);
  for(const side of [-1,1]){
    b.box(x+side*w*.5,y,z+.019,.033,h+.029,.063,m.wood,0x7c634c);
    b.box(x,y+side*h*.5,z+.019,w+.034,.031,.063,m.wood,0x7c634c);
  }
  const sample=m.panel(320,432,(ctx,w,h)=>{
    ctx.fillStyle='#eee0bc';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#7d7973';ctx.lineWidth=2;
    ctx.strokeRect(18,17,w-36,h-34);
    ctx.beginPath();
    ctx.moveTo(51,301);ctx.lineTo(51,128);ctx.lineTo(205,128);ctx.lineTo(205,180);
    ctx.lineTo(260,180);ctx.lineTo(260,299);ctx.closePath();ctx.stroke();
    ctx.strokeRect(105,200,69,48);
    ctx.strokeRect(38,327,w-76,59);
    ctx.font='22px Georgia';ctx.fillStyle='#6c6151';ctx.fillText('Relevé',56,362);
  });
  const plans=m.surface({map:sample,roughness:.91,side:T.DoubleSide},true);
  for(let i=0;i<3;i++){
    const xx=x+(i-1)*.483, yy=y+(i%2)*.062-.021;
    b.face(xx,yy,z+.035+i*.001,.38,.558,plans,i===1?0xe7d5b5:0xf2e3ca);
    b.box(xx,yy+.265,z+.041,.021,.020,.012,m.bronze);
  }
}

function lightTable(parent, m, low) {
  const table = new T.Group();
  table.name='Table lumineuse';
  const {x,y,z,yaw,tilt,width:w,depth:d}=drawingTable;
  table.position.set(x,y,z);
  table.rotation.y=yaw;
  if(!low)table.scale.set(1.11,1,1.04);
  parent.add(table);
  const b=new Batch(table);
  const steel=m.surface({color:0x6b6962,roughness:.37,metalness:.67});
  const base=m.surface({color:0x30383b,roughness:.48,metalness:.43});
  const lightSurface=m.surface({color:0xf3e5c5,roughness:.50,emissive:0xffe0a5,emissiveIntensity:.39},true);
  const paperEdge=m.surface({color:0xdac9a3,roughness:.82},true);
  const top=new T.Group();
  top.rotation.x=tilt;
  table.add(top);
  const board=new Batch(top);
  for(const z of [-.433,.338])b.box(0,-.391,z,2.06,.053,.057,base);
  for(const x of [-1.013,1.013]) {
    for(const z of [-.49,.36]){
      b.line([x,-.364,z],[x*1.065,floorHeight-y,z+Math.sign(z)*.083],.032,base);
      b.line([x,-.370,z],[x,-.091-Math.tan(tilt)*z,z],.021,steel);
    }
    b.box(x,-.393,-.04,.059,.045,.91,base);
  }
  b.box(0,-.685,-.47,2.03,.056,.057,base);
  board.box(0,-.033,0,w,.080,d,steel);
  board.box(0,.013,0,w-.128,.017,d-.128,lightSurface);
  for(const side of [-1,1]){
    board.box(side*(w/2-.024),.014,0,.042,.036,d,steel);
    board.box(0,.012,side*(d/2-.024),w-.085,.034,.042,steel);
    for(const z of [-.494,.492])board.post(side*1.11,.041,z,.011,.032,m.bronze);
  }
  board.box(.832,.043,.524,.205,.014,.049,paperEdge);
  board.line([.690,.051,.555],[.920,.051,.539],.008,m.wood,0x654335,.60);
  board.box(-.563,.044,.541,.159,.017,.067,paperEdge);
  board.box(-.563,.059,.510,.048,.027,.033,m.iron);
  board.finish();
  const task=lamp(b,m,table,-.58,.812,-.444,[-1.11,.286,-.53],{desk:true});
  b.finish();

  const leaves=[];
  const sheetWidth=2.13,sheetDepth=1.116;
  const dimensions=new T.PlaneGeometry(sheetWidth,sheetDepth,low?14:28,low?9:16);
  dimensions.rotateX(-Math.PI/2);
  const pos=dimensions.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), z=pos.getZ(i);
    const curl=smooth(x,sheetWidth*.33,sheetWidth/2)*smooth(-z,sheetDepth*.26,sheetDepth/2);
    pos.setY(i,.033*curl);
  }
  dimensions.computeVertexNormals();
  const sheetMaterials=stages.map((_,i)=>m.basic({
    vertexColors:false,color:0xffffff,toneMapped:false,side:T.DoubleSide,
    transparent:i>0,depthWrite:i===0
  }));
  for(const [index,material] of sheetMaterials.entries()){
    const page=new T.Mesh(dimensions,material);
    page.renderOrder=3+index;
    page.visible=index===0;
    top.add(page);
    leaves.push(page);
  }
  const traceGeometry=new T.PlaneGeometry(sheetWidth,sheetDepth);
  traceGeometry.rotateX(-Math.PI/2);
  const traceMaterial=m.basic({vertexColors:false,map:traceMap(m),transparent:true,
    depthWrite:false,toneMapped:false});
  const trace=new T.Mesh(traceGeometry,traceMaterial);
  trace.position.y=.003;
  trace.renderOrder=8;
  trace.frustumCulled=false;
  leaves[2].add(trace);
  let state={stage:0,settled:0,trace:0};
  let previousTrace;

  return {
    async prepare(){
      const photo=await new T.ImageLoader().loadAsync(getAsset('calque.webp'));
      for(const [i,map] of sheetMaps(m,photo).entries()){
        const ink=sheetMaterials[i];
        ink.map=map;ink.needsUpdate=true;
      }
      const map=m.panel(512,256,(ctx,w,h)=>ctx.drawImage(photo,0,0,w,h));
      paperEdge.map=map;paperEdge.needsUpdate=true;
      const folios=new Batch(top);
      folios.flat(-.02,.024,-.006,2.22,1.142,paperEdge,0xe5d2aa);
      folios.flat(.022,.026,.015,2.20,1.124,paperEdge,0xf3e5c5);
      folios.finish();
    },
    update(progress){
      const next=Math.max(0,stages.findLastIndex(stop=>progress>=stop.at-.095));
      const settle=next?smooth(progress,stages[next].at-.095,stages[next].at-.009):1;
      for(const [i,page] of leaves.entries()){
        page.visible=(i===next&&settle>.002)||(i===next-1&&settle<.998);
        if(!page.visible)continue;
        const coming=i===next&&next>0;
        const slide=coming?1-settle:0;
        page.position.set(.012+.41*slide,.033+i*.001+.040*slide,-.007-.061*slide);
        page.rotation.y=slide*.125;
        page.material.opacity=coming?smooth(settle,.02,.50):1;
      }
      const drawn=smooth(progress,stages[2].at-.061,stages[2].at-.012);
      if(drawn!==previousTrace){
        const edge=mix(230,633,drawn)/sheetSize.width;
        const positions=traceGeometry.attributes.position;
        const uv=traceGeometry.attributes.uv;
        for(const i of [1,3]){
          positions.setX(i,(edge-.5)*sheetWidth);
          uv.setX(i,edge);
        }
        positions.needsUpdate=uv.needsUpdate=true;
        previousTrace=drawn;
      }
      trace.visible=drawn>.001;
      traceMaterial.opacity=leaves[2].material.opacity;
      state={stage:next,settled:settle,trace:drawn};
    },
    light(dark,day){
      lightSurface.emissiveIntensity=.31+dark*.30;
      task.light.intensity=mix(3.1,7.2,dark+.11*(1-day));
      task.bulb.emissiveIntensity=.88+dark*.55;
      for(const ink of sheetMaterials)ink.color.setRGB(.94,.915-dark*.041,.853-dark*.087);
    },
    snapshot:()=>state
  };
}

function build(b,m,group,tint,low,lights) {
  const paint=m.surface({color:petrol,roughness:.54,metalness:.072,envMapIntensity:.42});
  const floor=m.surface({color:0xb8a284,roughness:.85,envMapIntensity:.18});
  const {sign,paintMap,lamps,doorGroup,courtyard,skylight}=shell(b,m,group,paint,floor,low);
  props(b,m);
  frontDisplay(b,m);
  pinboard(b,m);
  b.flat(drawingTable.x,floorHeight+.005,drawingTable.z,2.67,1.51,m.shade);
  const demonstration=lightTable(group,m,low);
  // Draw the glazing last so the ink remains visible through the street reflection.
  lights.mirror=displayGlass(b,m,group,low,{
    x:mainWindow.x,y:(mainWindow.bottom+mainWindow.top)/2,z:.131,width:mainWindow.width,height:mainWindow.top-mainWindow.bottom
  });
  if(lights.mirror)lights.mirror.renderOrder=10;
  const roomFill=new T.PointLight(0xffddbc,4.5,7.2,2);
  roomFill.position.set(-.67,2.57,-2.15);
  const displayFill=new T.PointLight(0xffcf9f,2.5,5.0,2);
  displayFill.position.set(1.94,2.04,-.75);
  group.add(roomFill);
  group.add(displayFill);
  lights.sign=sign;
  lights.door=doorGroup;
  const floorMap=async()=>{
    const photo=new URL('../projets/assets/interior/oak-color.webp',import.meta.url);
    const map=await new T.TextureLoader().loadAsync(photo.href);
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=low?3:8;
    m.add(map);
    floor.map=map;
    floor.needsUpdate=true;
  };
  lights.prepare=()=>Promise.allSettled([paintMap(),floorMap(),demonstration.prepare()]).then(results=>{
    if(results.some(item=>item.status==='rejected'))throw results.find(item=>item.status==='rejected').reason;
  });
  lights.update=demonstration.update;
  lights.snapshot=demonstration.snapshot;
  lights.light=(dark,day,switched)=>{
    roomFill.intensity=4.8+switched*8.2;
    displayFill.intensity=2.2+switched*4.3;
    courtyard.emissiveIntensity=mix(.34,.059,dark);
    skylight.intensity=mix(1.1+day*7,.26,dark);
    for(const {light,bulb} of lamps){
      light.intensity=1.3+switched*5.7;
      bulb.emissiveIntensity=.31+switched*1.25;
    }
    demonstration.light(dark,day);
  };
}

const shop={build,entrance,number:'01'};
export const chapter={
  poseAt,doorAt,insideAt,
  reflectionInterval:.45,
  reflectionOnMotion:.10,
  shadowInterval:.42,
  lampPower:18,
  mirrorVisible:camera=>camera.x<doorFace,
  build:(parent,m,low,trees)=>buildPlace(parent,m,low,trees,shop)
};

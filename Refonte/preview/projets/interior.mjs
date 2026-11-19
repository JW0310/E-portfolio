import {T, Batch, randomSource} from './geometry.mjs';
import {projects} from './projects.mjs';
import {entryU, innerDoorAt, innerDoorDepth as passage, mix} from './route.mjs';

const floor = .195;
const cabinetFront = -6.71;
const room = {left:-5.49, right:-1.52, front:-passage, back:-7.40, height:3.36};
const windowZ = -6.29;
const cream = 0xead6b8;
const oakTint = 0xe7cead;
const walnutTint = 0xe9dabd;
const drawerTitles = ['NBA', 'SNCF', 'Insertion', 'Bitcoin', 'Portfolio', 'Animation'];
const directory = {u:entryU-.731, y:1.60, z:-2.65, w:.56, h:.85};
const directoryPrint={width:512,height:786,first:190,step:88};
const imageUrl = file => new URL('assets/interior/'+file, import.meta.url).href;

function grainMaterials(m){
  const plasterMap=m.panel(512,512,(ctx,width,height)=>{
    const rng=randomSource(661);
    ctx.fillStyle='#c9c3ba';
    ctx.fillRect(0,0,width,height);
    for(let i=0;i<17000;i++){
      const gray=rng()>.55?255:42;
      ctx.fillStyle='rgba('+gray+','+gray+','+gray+','+(rng()*.075)+')';
      ctx.fillRect(rng()*width,rng()*height,1+rng()*2,1+rng()*2);
    }
  });
  plasterMap.wrapS=plasterMap.wrapT=T.RepeatWrapping;
  return {
    walnut:m.surface({color:0x825c3d,roughness:.43,envMapIntensity:.55},true),
    oak:m.surface({color:0xc39f76,roughness:.50,envMapIntensity:.43},true),
    ceiling:m.surface({color:0xd2ae80,roughness:.69,envMapIntensity:.24},true),
    cement:m.surface({color:0xc6ad8e,roughness:.73,envMapIntensity:.29},true),
    plaster:m.surface({color:0xe4ceb2,map:plasterMap,normalMap:m.stone.normalMap,
      normalScale:new T.Vector2(.082,.082),roughness:.89,envMapIntensity:.19}),
    stone:m.surface({color:0xe2cbb0,map:m.stone.map,normalMap:m.stone.normalMap,
      normalScale:new T.Vector2(.16,.16),roughness:.53,envMapIntensity:.44}),
    bulb:m.surface({color:0xffead1,emissive:0xffd29d,emissiveIntensity:1.1,roughness:.48},true),
    paper:m.surface({color:0xf4dfb3,roughness:.89}),
    dark:m.surface({color:0x39251b,roughness:.80}),
    foliage:m.surface({color:0xb6b59a,roughness:.94,side:T.DoubleSide,alphaTest:.4}),
    glass:m.physical({color:0xdbc2a5,roughness:.35,metalness:.23,envMapIntensity:.63,
      transparent:true,opacity:.22,depthWrite:false},true)
  };
}

function loadMaterialMaps(pal, m, low, lifetime) {
  const loader = new T.TextureLoader();
  async function load(file, color, repeat=true){
    const tex = await loader.loadAsync(imageUrl(file));
    if(lifetime.disposed){tex.dispose();return null;}
    if(color)tex.colorSpace=T.SRGBColorSpace;
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=low?2:8;
    m.add(tex);
    return tex;
  }
  async function finish(key, mats, normalStrength) {
    const [color, normal] = await Promise.all([
      load(key+'-color.webp',true),
      low?null:load(key+'-normal.webp',false)
    ]);
    if(!color)return;
    for(const [mat,tint] of mats){
      mat.map=color;
      mat.normalMap=normal;
      mat.normalScale.setScalar(normalStrength);
      mat.color.setHex(tint);
      mat.needsUpdate=true;
    }
  }
  return Promise.allSettled([
    finish('walnut',[[pal.walnut,0xc7a286]],.39),
    finish('oak',[[pal.oak,0xd5bc97],[pal.ceiling,0xcdb394]],.33),
    finish('cement',[[pal.cement,0xe8ceb0]],.47),
    (async()=>{
      const tex=await load('../vegetation/feuille-erable.png',true,false);
      if(tex){pal.foliage.map=tex;pal.foliage.needsUpdate=true;}
    })(),
    ...projects.map(async ({id})=>{
      const tex=await load('dossiers/'+id+'.webp',true,false);
      if(!tex)return;
      const {surface, photo}=lifetime.dossiers.get(id);
      surface.map=tex;
      surface.needsUpdate=true;
      const aspect=tex.image.width/tex.image.height;
      photo.scale.set(Math.min(1,aspect/1.56),Math.min(1,1.56/aspect),1);
      photo.visible=true;
    })
  ]);
}

function ledStrip(b,m,pal,x,y,z,w) {
  b.box(x,y,z,w,.088,.139,m.wood,0x583d29);
  b.box(x,y-.047,z,w-.045,.019,.091,m.bronze,0xe3bd8b);
  b.box(x,y-.061,z,w-.097,.012,.048,pal.bulb);
}

function lamp(parent, x, y, z, power, range, tint=0xffd7ad) {
  const light=new T.PointLight(tint,power,range,2);
  light.position.set(x,y,z);
  parent.add(light);
  return light;
}

function frameLight(b,m,pal){
  const z=directory.z+.12;
  const x=directory.u+.14;
  b.box(directory.u+.009,2.223,z,.017,.121,.092,m.bronze);
  b.line([directory.u+.017,2.247,z],[x,2.247,z],.012,m.bronze);
  b.line([x,2.247,z],[x+.06,2.181,z],.012,m.bronze);
  b.box(x+.072,2.172,directory.z,.068,.058,.43,m.bronze,0xd6ad79);
  b.box(x+.076,2.138,directory.z,.031,.010,.381,pal.bulb);
}

function directoryBoard(parent,m,pal,enamel){
  const panel=new T.Group();
  panel.position.set(directory.u,directory.y,directory.z);
  panel.rotation.y=Math.PI/2;
  parent.add(panel);
  const map=m.panel(directoryPrint.width,directoryPrint.height,(ctx,w,h)=>{
    ctx.fillStyle='#e6d3ae';
    ctx.fillRect(0,0,w,h);
    ctx.textAlign='center';
    ctx.fillStyle='#613442';
    ctx.font='600 43px Georgia, serif';
    ctx.fillText('Les six projets',w/2,96);
    ctx.textAlign='left';
    ctx.font='680 31px DisplayManrope, sans-serif';
    for(const [index,title] of drawerTitles.entries()){
      const y=directoryPrint.first+index*directoryPrint.step;
      ctx.fillStyle='#9e7759';
      ctx.fillRect(56,y+23,w-112,2);
      ctx.fillStyle='#4a3131';
      ctx.fillText(title,77,y);
    }
  });
  const print=m.surface({map,roughness:.64,envMapIntensity:.25},true);
  const b=new Batch(panel);
  const {w,h}=directory;
  b.box(0,0,.012,w+.029,h+.025,.036,m.bronze,0xcea67b);
  b.box(0,0,.034,w,h,.019,m.wood,enamel);
  b.face(0,0,.044,w-.033,h-.031,print);
  for(const x of [-1,1])for(const y of [-1,1]){
    b.box(x*(w/2-.021),y*(h/2-.021),.049,.015,.015,.006,m.bronze);
  }
  for(let index=0;index<6;index++){
    const y=h/2-(directoryPrint.first+23+index*directoryPrint.step)/directoryPrint.height*h;
    b.box(0,y,.053,w-.08,.014,.024,pal.paper);
  }
  b.finish();
  return pickPlane(panel,w-.033,h-.031,0,0,.067,'index');
}

function doorAndSas(parent,m,pal,enamel){
  const b=new Batch(parent);
  const u=entryU;
  b.box(u,.174,-1.465,1.47,.042,3.31,pal.cement,0xffffff,.80);
  b.box(u,.199,-passage+.02,1.48,.012,.032,m.bronze,0xe9c49b);
  b.box(u,3.38,-1.50,1.63,.18,3.25,pal.plaster,0xe3c9a7,1.43);
  b.box(u,3.28,-1.34,.49,.03,.052,pal.bulb);
  for(const side of [-1,1]){
    const x=u+side*.805;
    b.box(x,1.73,-1.475,.144,3.09,3.25,pal.plaster,0xf3dfc0,1.45);
    b.box(x-side*.062,.53,-1.51,.051,.68,3.10,pal.plaster,0xd2b496,1.25);
    b.box(x-side*.087,.884,-1.49,.061,.037,3.18,pal.walnut,walnutTint,1);
    b.box(x-side*.091,.259,-1.51,.043,.125,3.14,pal.walnut,walnutTint,1);
    b.box(x-side*.075,1.729,-passage+.01,.092,3.075,.192,m.wood,enamel);
    b.box(x-side*.127,1.729,-passage+.099,.028,3.075,.029,m.wood,0x683b42);
  }
  b.box(u,3.233,-passage+.02,1.60,.101,.193,m.wood,enamel);
  b.box(u,2.987,-passage+.035,1.445,.072,.134,m.wood,enamel);
  b.face(u,3.101,-passage+.047,1.40,.155,pal.glass);
  frameLight(b,m,pal);
  b.finish();

  const door=new T.Group();
  door.name='Porte vitrée du sas';
  door.position.set(u+.668,0,-passage+.03);
  parent.add(door);
  const leaf=new Batch(door);
  const w=1.33,x=-w/2;
  for(const side of [-1,1]){
    leaf.box(x+side*(w/2-.047),1.57,0,.094,2.747,.089,m.wood,enamel);
    leaf.box(x+side*(w/2-.111),1.83,.046,.023,1.786,.022,m.wood,0x693d44);
  }
  leaf.box(x,2.907,0,w,.076,.090,m.wood,enamel);
  leaf.box(x,.936,.004,w,.106,.10,m.wood,enamel);
  leaf.box(x,.564,0,w,.647,.087,m.wood,enamel);
  leaf.box(x,.566,.051,1.087,.481,.030,m.wood,0x67373e);
  leaf.box(x,.566,.067,1.022,.417,.017,m.wood,enamel);
  leaf.face(x,1.905,.006,w-.193,1.886,pal.glass);
  for(let rib=0;rib<43;rib++){
    const ribX=x+(rib-21)*.0255;
    leaf.line([ribX,.995,.014],[ribX,2.85,.014],.0037,pal.glass);
  }
  for(const side of [-1,1]){
    const depth=side*.098;
    leaf.post(-1.173,1.258,depth,.017,.279,m.bronze,0xdaba7f);
    for(const y of [1.137,1.379])leaf.box(-1.173,y,depth*.65,.021,.019,.068,m.bronze);
  }
  for(const y of [.52,2.57])leaf.post(-.004,y,.047,.015,.143,m.bronze);
  leaf.finish();

  const index=directoryBoard(parent,m,pal,enamel);
  return {
    door,index,
    ceiling:lamp(parent,u,2.92,-1.21,9.5,2.85),
    directoryLight:lamp(parent,u-.40,2.153,directory.z,1.70,1.28)
  };
}

function planks(b,material,y,seed,thick,tint) {
  const rng=randomSource(seed);
  for(let z=room.back;z<room.front-.01;){
    const depth=Math.min(room.front-z,.137+rng()*.039);
    for(let x=room.left;x<room.right-.012;){
      const width=Math.min(room.right-x,1.13+rng()*1.58);
      const shade=new T.Color(tint).multiplyScalar(.88+rng()*.16);
      b.box(x+width/2,y,z+depth/2,width-.0014,thick,depth-.0015,material,shade,1);
      x+=width;
    }
    z+=depth;
  }
}

function glazingAndCourtyard(parent,m,pal,lowQuality){
  const frame=new T.Group();
  const center=windowZ, width=1.48, low=.555, top=2.92;
  frame.position.set(room.left+.013,0,center);
  frame.rotation.y=Math.PI/2;
  parent.add(frame);
  const b=new Batch(frame);
  b.box(0,low-.07,.074,width+.29,.103,.211,pal.stone,cream,1.5);
  b.box(0,top,.038,width+.17,.109,.162,pal.stone,cream,1.5);
  for(const side of [-1,1])b.box(side*(width/2-.015),(top+low)/2,.008,.095,top-low,.105,m.frame,0xddd0b9);
  b.box(0,(top+low)/2,.015,.047,top-low,.082,m.frame,0xddcfb4);
  for(const y of [low+.036,1.453,2.27,top-.06]){
    b.box(0,y,.011,width-.045,.047,.069,m.frame,0xe9d9bd);
  }
  b.face(0,(top+low)/2,-.04,width-.16,top-low-.15,pal.glass);
  for(const x of [-.58,-.41,-.23,0,.23,.41,.58]){
    b.box(x,.910,-.134,.019,.69,.022,m.iron);
  }
  b.box(0,1.255,-.136,width-.145,.044,.055,m.iron);
  const backing=m.surface({color:0xb6b38a,roughness:.91,emissive:0xb4bf9d,emissiveIntensity:.21});
  b.box(1.24,1.84,-1.48,6.4,4.45,.096,backing);
  const shape=new T.PlaneGeometry();
  const rng=randomSource(447);
  for(let branch=0;branch<15;branch++){
    const x=(rng()-.19)*4.75,y=.75+rng()*2.35;
    b.line([x-.59,y-.44,-.69],[x+.18,y+.25,-.94],.014,pal.dark);
    for(let leaf=0;leaf<18;leaf++){
      const t=rng(),dx=mix(x-.59,x+.18,t);
      const size=.105+rng()*.185;
      b.place(shape,pal.foliage,dx+(rng()-.5)*.33,y-.44+.69*t+(rng()-.5)*.30,-.68-rng()*.31,
        size,size,1,rng()*Math.PI,rng()<.5?0x788d54:0x58613c);
    }
  }
  shape.dispose();
  b.finish();
  const spot=new T.SpotLight(0xffe3bd,0,7.6,.60,.77,2);
  spot.position.set(room.left-.65,2.95,center+.44);
  spot.target.position.set(entryU+.78,1.33,room.back+.20);
  spot.castShadow=!lowQuality;
  spot.shadow.mapSize.setScalar(1024);
  spot.shadow.camera.near=.12;
  spot.shadow.camera.far=7.6;
  spot.shadow.normalBias=.015;
  spot.shadow.bias=-.00021;
  spot.shadow.autoUpdate=false;
  spot.shadow.needsUpdate=true;
  parent.add(spot,spot.target);
  return {backing, spot, light:lamp(parent,room.left+.22,2.26,center,29,5.7,0xe6edff)};
}

function roomShell(parent,m,pal,enamel,low){
  const b=new Batch(parent);
  const {left,right,front,back,height}=room;
  const w=right-left,z=(front+back)/2, u=(left+right)/2, depth=front-back;
  b.box(u,.164,z,w,.044,depth,pal.oak,0x9a8468,1.0);
  planks(b,pal.oak,.174,182,.042,oakTint);
  b.box(u,height+.101,z,w,.043,depth,pal.ceiling,0xba9569,1.0);
  planks(b,pal.ceiling,height+.043,23,.085,oakTint);
  b.box(u,1.77,back-.075,w+.27,3.20,.16,pal.plaster,cream,1.78);
  b.box(right+.078,1.77,z,.161,3.20,depth,pal.plaster,cream,1.78);

  const opening={z:windowZ,w:1.50,low:.54,high:2.96};
  for(const [a,c] of [[back,opening.z-opening.w/2],[opening.z+opening.w/2,front]]){
    b.box(left-.072,1.775,(a+c)/2,.155,3.18,c-a,pal.plaster,cream,1.72);
  }
  b.box(left-.072,(floor+opening.low)/2,opening.z,.155,opening.low-floor,opening.w,pal.plaster,cream,1.72);
  b.box(left-.072,(height+opening.high)/2,opening.z,.155,height-opening.high,opening.w,pal.plaster,cream,1.72);

  for(const [a,c] of [[left,entryU-.72],[entryU+.72,right]]){
    b.box((a+c)/2,1.78,front+.073,c-a,3.14,.149,pal.plaster,cream,1.78);
  }
  b.box(u,3.277,front+.068,w,.183,.143,pal.plaster,cream,1.78);
  b.box(u,.256,back+.014,w,.127,.042,pal.walnut,walnutTint,1.0);
  for(const x of [left+.018,right-.018]){
    b.box(x,.256,z,.048,.126,depth,pal.walnut,walnutTint,1.0);
    b.box(x,3.277,z,.084,.147,depth,pal.ceiling,oakTint,1.0);
  }
  b.box(u,3.28,back+.093,w,.145,.213,pal.ceiling,oakTint,1.0);
  b.box(u,3.041,back+.585,w-.37,.105,.36,pal.ceiling,oakTint,1.0);
  ledStrip(b,m,pal,u,2.976,back+.553,w-.65);
  b.box(u,3.105,front+.026,w,.021,.040,m.wood,enamel);
  b.finish();
  const lightLine=[-1.18,0,1.18].map(x=>lamp(parent,u+x,2.765,back+.67,7.6,4.35));
  const cabinetFill=lamp(parent,entryU+.11,2.24,cabinetFront+1.06,3.4,3.6,0xffdcba);
  return {lightLine, cabinetFill, window:glazingAndCourtyard(parent,m,pal,low)};
}

function vase(b,m,pal,x,y,z){
  const profile=[[.029,0],[.087,.004],[.119,.027],[.139,.095],[.129,.185],[.093,.252],
    [.055,.292],[.051,.319],[.041,.321],[.041,.292]]
    .map(([r,h])=>new T.Vector2(r,h));
  const ceramic=m.surface({color:0xbc9c76,map:pal.stone.map,roughness:.69,envMapIntensity:.36});
  const body=new T.LatheGeometry(profile,30);
  b.place(body,ceramic,x,y,z);
  body.dispose();
  const petal=new T.SphereGeometry(.5,7,5);
  const leaf=new T.PlaneGeometry();
  const rng=randomSource(849);
  for(let j=0;j<9;j++){
    const a=(rng()-.5)*.57,d=(rng()-.5)*.41,h=.63+rng()*.34;
    const mid=[x+a*.48,y+h*.68,z+d*.44];
    const top=[x+a,y+h,z+d];
    b.line([x,y+.20,z],mid,.0051,pal.dark,0xb09c73);
    b.line(mid,top,.0038,pal.dark,0xb09c73);
    for(let k=0;k<4;k++){
      const t=.30+rng()*.61,s=k%2===0?1:-1;
      const base=mid.map((v,i)=>mix(v,top[i],t));
      const tip=[base[0]+s*(.062+rng()*.046),base[1]+.017+rng()*.067,base[2]+(rng()-.5)*.068];
      b.line(base,tip,.0027,pal.dark,0xb8a888);
      const size=.069+rng()*.039;
      b.place(leaf,pal.foliage,tip[0]+s*.026,tip[1]+.012,tip[2],size,size,1,s*.66,0x596d42);
      if((k+j)%3!==2){
        for(let f=0;f<3;f++){
          const angle=f*Math.PI*2/3;
          b.place(petal,m.wood,tip[0]+.013*Math.cos(angle),tip[1]+.016,tip[2]+.013*Math.sin(angle),
            .028,.025,.025,angle,0xf2dec4);
        }
      }
    }
  }
  petal.dispose();
  leaf.dispose();
}

function folderStand(b,m,pal,x,y,z){
  for(const side of [-1,1]){
    const u=x+side*.185;
    b.line([u,y+.008,z-.131],[u,y+.008,z+.135],.009,m.bronze);
    b.line([u,y+.008,z+.135],[u,y+.218,z+.135],.008,m.bronze);
    b.line([u,y+.218,z+.135],[u,y+.218,z-.131],.008,m.bronze);
  }
  for(let i=0;i<5;i++){
    const f=z-.107+i*.041,top=.302+i*.023;
    const shade=i%2?0xd1b08a:0xe8cda0;
    b.box(x,y+top/2,f,.315,top,.018,pal.paper,shade);
    b.box(x-.062,y+top+.016,f,.122,.038,.018,pal.paper,shade);
  }
  b.line([x-.185,y+.080,z+.136],[x+.185,y+.080,z+.136],.008,m.bronze);
}

function pickPlane(parent,w,h,x,y,z,id) {
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false}));
  mesh.position.set(x,y,z);
  mesh.userData.project=id;
  parent.add(mesh);
  return mesh;
}

function beveledFace(width,height,depth){
  const x=width/2-.006,y=height/2-.006;
  const shape=new T.Shape();
  shape.moveTo(-x,-y);
  shape.lineTo(x,-y);
  shape.lineTo(x,y);
  shape.lineTo(-x,y);
  shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2,steps:1});
}

function drawer(parent,m,pal,project,index,mid) {
  const row=Math.floor(index/3);
  const x=mid+(index%3-1)*.972, y=row===0?1.065:.616;
  const group=new T.Group();
  group.name=project.label;
  group.position.set(x,y,cabinetFront);
  parent.add(group);

  const b=new Batch(group);
  const w=.949,h=.431;
  const face=beveledFace(w,h,.041);
  const uv=face.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+index*.193,uv.getY(i)+index*.067);
  b.place(face,pal.walnut,0,0,-.034,1,1,1,0,walnutTint);
  face.dispose();
  b.box(0,-.161,-.291,w-.053,.032,.494,pal.walnut,walnutTint,1.0);
  for(const side of [-1,1])b.box(side*.441,-.076,-.292,.025,.185,.516,pal.walnut,walnutTint,1.0);
  b.box(0,-.066,-.537,w-.06,.207,.026,pal.walnut,walnutTint,1.0);

  const brass=m.surface({color:0xb2935b,metalness:.62,roughness:.37,emissive:0xddac65,emissiveIntensity:.025});
  const paper=m.panel(384,112,(ctx,w,h)=>{
    ctx.fillStyle='#e1ccaa';ctx.fillRect(0,0,w,h);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#41292b';ctx.font='740 56px DisplayManrope, sans-serif';
    ctx.fillText(drawerTitles[index],w/2,h*.515,w-36);
  });
  const label=m.surface({map:paper,roughness:.81,envMapIntensity:.25},true);
  b.box(0,.082,.024,.307,.096,.026,brass);
  b.face(0,.082,.039,.271,.064,label);
  for(const side of [-1,1]){
    b.box(side*.163,-.071,.028,.042,.045,.031,brass);
    b.line([side*.165,-.071,.030],[side*.154,-.075,.077],.012,brass);
  }
  b.line([-.154,-.075,.077],[-.119,-.083,.088],.012,brass);
  b.line([-.119,-.083,.088],[.119,-.083,.088],.012,brass);
  b.line([.119,-.083,.088],[.154,-.075,.077],.012,brass);

  b.finish();

  const folio=new T.Group();
  folio.position.set(0,-.116,-.29);
  folio.rotation.x=-Math.PI/2;
  group.add(folio);
  const pages=new Batch(folio);
  pages.box(0,0,0,.698,.319,.017,pal.paper,0xb3946e);
  pages.box(.168,0,.011,.318,.291,.011,pal.paper,0xf4ead1);
  pages.box(-.168,0,.011,.318,.291,.011,pal.paper,0xf4ead1);
  pages.box(.268,.156,.003,.097,.037,.015,pal.paper,0xd3a86e);
  const pageMap=m.panel(288,296,(ctx,w,h)=>{
    ctx.fillStyle='#efe1bf';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#633d42';
    ctx.fillRect(22,22,37,4);
    ctx.font='650 27px Georgia, serif';
    const words=project.label.split(' ');
    let line='', y=66;
    for(const word of words){
      const next=line?line+' '+word:word;
      if(ctx.measureText(next).width>w-43&&line){ctx.fillText(line,22,y);line=word;y+=33;}
      else line=next;
    }
    ctx.fillText(line,22,y,w-43);
    ctx.fillStyle='#715746';
    ctx.font='650 19px DisplayManrope, sans-serif';
    ctx.fillText(project.category,22,y+42,w-43);
  });
  const title=m.surface({map:pageMap,roughness:.88,envMapIntensity:.15},true);
  pages.face(.168,0,.019,.294,.276,title);
  pages.finish();

  const surface=m.basic({vertexColors:false,color:0xe9dbc9,toneMapped:false},true);
  const photo=new T.Mesh(new T.PlaneGeometry(.294,.188),surface);
  photo.position.set(-.168,0,.021);
  photo.visible=false;
  folio.add(photo);
  return {id:project.id, group, folio, brass, hit:pickPlane(group,w,h,0,0,.052,project.id), photo, surface, extension:0};
}

function cabinet(parent,m,pal){
  const mid=entryU+.034;
  const b=new Batch(parent);
  const z=cabinetFront-.292;
  b.box(mid,.403,z,3.04,.071,.665,pal.walnut,walnutTint,1.0);
  b.box(mid,1.275,z,3.04,.062,.665,pal.walnut,walnutTint,1.0);
  b.box(mid,.846,z,3.02,.032,.641,pal.dark);
  b.box(mid,.838,z-.315,3.04,.867,.043,pal.dark);
  for(const side of [-1,1]){
    b.box(mid+side*1.487,.836,z,.066,.897,.675,pal.walnut,walnutTint,1.0);
    b.box(mid+side*.486,.836,z,.032,.880,.615,pal.dark);
    for(const depth of [-.245,.226]){
      const foot=mid+side*1.368;
      b.line([foot+side*.041,floor,z+depth+.036],[foot,.401,z+depth],.029,pal.walnut,walnutTint,1.47);
      b.post(foot+side*.038,floor+.013,z+depth+.035,.030,.023,m.bronze,0xb99a77);
    }
  }
  b.box(mid,1.326,z+.024,3.13,.061,.749,pal.stone,0xe8d1b1,1.09);
  b.box(mid,1.356,z+.025,3.116,.019,.735,pal.stone,0xf0dbbe,1.09);
  b.flat(mid,floor+.001,cabinetFront-.19,3.38,1.09,m.shade);
  vase(b,m,pal,mid-1.00,1.368,z-.105);
  folderStand(b,m,pal,mid+1.014,1.368,z+.015);
  b.finish();
  return projects.map((project,index)=>drawer(parent,m,pal,project,index,mid));
}

export function createInterior(parent,m,low,enamel){
  const root=new T.Group();
  root.name='Sas et salle des dossiers';
  parent.add(root);
  const palette=grainMaterials(m);
  const sas=doorAndSas(root,m,palette,enamel);
  const shell=roomShell(root,m,palette,enamel,low);
  const drawers=cabinet(root,m,palette);
  const hitDrawers=drawers.map(item=>item.hit);
  const lifetime={disposed:false,dossiers:new Map(drawers.map(item=>[item.id,item]))};
  let maps, loaded=false, selected=null, hovered=null, lastTime=0;
  const hits=[];

  function prepare(){
    maps??=loadMaterialMaps(palette,m,low,lifetime).then(results=>{
      loaded=true;
      shell.window.spot.shadow.needsUpdate=true;
      if(!lifetime.disposed&&results.some(result=>result.status==='rejected')){
        console.warn('Certaines textures de l’atelier n’ont pas chargé.');
      }
    });
    return maps;
  }

  function light(dark, day){
    const daylight=.26+day*.74;
    sas.ceiling.intensity=4.8+dark*4.6;
    sas.directoryLight.intensity=1.15+dark*1.22;
    for(const light of shell.lightLine)light.intensity=4.2+dark*3.2;
    shell.window.light.intensity=2+daylight*12-dark*2;
    shell.window.spot.intensity=daylight*26*(1-dark);
    shell.cabinetFill.intensity=1.1+dark*4.1;
    shell.window.backing.emissiveIntensity=.28*daylight;
    palette.bulb.emissiveIntensity=.75+dark*.75;
  }

  function update(progress,time){
    if(!maps&&progress>.27)void prepare();
    sas.door.rotation.y=-innerDoorAt(progress);
    const elapsed=lastTime?Math.max(0,Math.min(.05,(time-lastTime)/1000)):0;
    lastTime=time;
    for(const item of drawers){
      const target=selected===item.id?.46:0;
      item.extension=Math.abs(target-item.extension)<.001?target:
        mix(item.extension,target,1-Math.exp(-12*elapsed));
      item.group.position.z=cabinetFront+item.extension;
      const lift=T.MathUtils.smoothstep(item.extension,.23,.46);
      item.folio.position.set(0,mix(-.116,.246,lift),mix(-.29,-.145,lift));
      item.folio.rotation.x=mix(-Math.PI/2,-.47,lift);
      item.brass.emissiveIntensity=selected===item.id?.22:hovered===item.id?.14:.025;
    }
  }

  function hit(ray,progress){
    const candidates=progress>=.89?hitDrawers:progress>=.704&&progress<.84?[sas.index]:[];
    if(!candidates.length)return null;
    hits.length=0;
    ray.intersectObjects(candidates,false,hits);
    const first=hits[0];
    if(!first||first.distance>=6)return null;
    if(first.object!==sas.index)return first.object.userData.project;
    const row=(1-first.uv.y)*directoryPrint.height-directoryPrint.first;
    const index=Math.floor((row+52)/directoryPrint.step);
    return projects[index]?.id??'index';
  }
  function target(id){
    return id==='index'?sas.index:lifetime.dossiers.get(id)?.hit;
  }
  return {
    update,light,hit,target,prepare,
    select(id){selected=id;},
    hover(id){hovered=id;},
    snapshot:()=>({ready:loaded,innerDoorYaw:sas.door.rotation.y,
      drawers:Object.fromEntries(drawers.map(item=>[item.id,item.extension]))}),
    dispose(){
      lifetime.disposed=true;
      for(const item of [...hitDrawers,sas.index])item.material.dispose();
    }
  };
}

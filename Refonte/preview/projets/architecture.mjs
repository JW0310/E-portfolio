import {T, Batch, randomSource} from './geometry.mjs';
import {Reflector} from '../../motion/atlas-vol/scene/vendor/Reflector.mjs';
import {dashboardSize, dashboardSurface} from './dashboard.mjs';
import {entryU, shopCenter, wallX} from './route.mjs';

const tau = 2 * Math.PI;
const colors = [0xf6e7cb, 0xe6d9be, 0xf1e9d9, 0xd8c9af, 0xeae0c8, 0xe8dfcf];
const bevel = new T.SphereGeometry(.5, 10, 7);
const cream = 0xe3d7c0;
const shopEntryHalf = .79;

function sign(m, opts) {
  const {bg = '#222726', ink = '#f1e4cc', title, subtitle = '', width = 768, height = 128, size = 53,
    serif = false, mark = false, light = .08} = opts;
  const map = m.panel(width, height, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ink + '6e'; ctx.lineWidth = 1.8;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink;
    ctx.font = (serif ? '500 ' + size + 'px Georgia' : '750 ' + size + 'px DisplayManrope, sans-serif');
    ctx.fillText(title, w / 2, h * (subtitle ? .40 : .52), w - 40);
    if (subtitle) {
      ctx.font = '650 ' + Math.round(size * .37) + 'px DisplayManrope, sans-serif';
      ctx.fillStyle = mark ? '#e87d6e' : ink;
      ctx.fillText(subtitle, w / 2, h * .73, w - 35);
    }
  });
  return m.surface({map, roughness: .63, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: light}, true);
}

function quad(points, texW, texH) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute([0,0, texW,0, texW,texH, 0,texH], 2));
  geo.setIndex([0,1,2,0,2,3]); geo.computeVertexNormals();
  return geo;
}

function shapeMesh(points, depth) {
  const shape = new T.Shape();
  shape.moveTo(...points[0]);
  for (const point of points.slice(1)) shape.lineTo(...point);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: 1});
  return geo;
}

function molding(b, m, x, y, z, w, scale, tint) {
  b.box(x, y - .08 * scale, z, w, .10 * scale, .16 * scale, m.stone, tint, 2.3);
  b.box(x, y, z + .025, w + .02, .075 * scale, .24 * scale, m.trim, tint, 2.3);
  b.box(x, y + .055 * scale, z + .035, w + .04, .038 * scale, .28 * scale, m.trim, tint, 2.3);
}

function masonry(b, m, x, y, width, height, z, depth, tint, rng, step = .55) {
  if (width < .03 || height < .03) return;
  const rows = Math.max(1, Math.round(height / step)), rh = height / rows;
  for (let row = 0; row < rows; row++) {
    const chunks = Math.max(1, Math.round(width / 1.52));
    for (let j = 0, a = 0; j < chunks; j++) {
      const end = j === chunks - 1 ? width : (j + 1 + (row % 2 ? -.23 : .19)) * width / chunks;
      const stone = new T.Color(tint).multiplyScalar(.94 + rng() * .095);
      b.box(x - width / 2 + (a + end) / 2, y - height / 2 + rh * (row + .5), z - rng() * .009,
        Math.max(.025,end - a - .011), Math.max(.025,rh - .011), depth, m.stone, stone, 2.65);
      a = end;
    }
  }
}

function arch(b, m, u, y, radius, rise, thickness, z, tint, n = 11) {
  for (let j = 0; j < n; j++) {
    const a = j * Math.PI / n + .011, t = (j+1) * Math.PI / n - .011;
    const points = [
      [Math.cos(a)*radius,Math.sin(a)*rise], [Math.cos(t)*radius,Math.sin(t)*rise],
      [Math.cos(t)*(radius+thickness),Math.sin(t)*(rise+thickness)],
      [Math.cos(a)*(radius+thickness),Math.sin(a)*(rise+thickness)]
    ];
    const stone = shapeMesh(points, j === Math.floor(n / 2) ? .16 : .10);
    b.place(stone, m.trim, u, y, z, 1, 1, 1, 0, tint, 1.8);
    stone.dispose();
  }
}

function rail(b, m, x, y, w, z, elaborate) {
  b.box(x,y+.67,z,w,.048,.056,m.iron);
  b.box(x,y+.11,z,w,.036,.032,m.iron);
  for (const u of [x-w/2, x+w/2]) {
    b.box(u,y+.38,z,.043,.71,.043,m.iron);
    b.place(bevel,m.iron,u,y+.735,z,.09,.09,.09);
  }
  const count = Math.ceil(w / .145);
  for (let j=1;j<count;j++) {
    const u=x-w/2+j*w/count;
    b.box(u,y+.39,z,.017,.56,.018,m.iron);
    if (elaborate && j % 3 === 1) {
      let previous;
      for (let k=0;k<=12;k++) {
        const a=k*tau/12;
        const point=[u+.046+.049*Math.sin(a),y+.36+.168*Math.cos(a),z+.004];
        if(previous)b.line(previous,point,.008,m.iron);
        previous=point;
      }
    }
  }
}

function balcony(b, m, x, y, w, depth, tint, elaborate) {
  const z = depth/2 + .06;
  b.box(x,y-.07,z,w+.17,.13,depth+.1,m.stone,tint,2.1);
  b.box(x,y-.022,z,w+.24,.05,depth+.18,m.trim,tint,2.1);
  rail(b,m,x,y+.005,w,depth+.08,elaborate);
  for (const side of [-1,1]) {
    b.box(x+side*w/2,y+.65,z,.041,.044,depth-.02,m.iron);
    b.box(x+side*w/2,y+.12,z,.032,.030,depth-.02,m.iron);
    if (depth>.34) {
      for(let j=1;j<4;j++)b.box(x+side*w/2,y+.39,.12+j*(depth-.07)/4,.018,.56,.02,m.iron);
      b.box(x+side*(w/2-.15),y-.25,depth*.30,.18,.26,depth*.63,m.trim,tint,2.1);
    }
  }
}

function windowBay(b, m, x, y, w, h, style, tint, rng, near, balconies=true) {
  b.box(x,y,-.205,w+.025,h+.03,.11,m.black);
  const trim=.103;
  const lintel=style%4===1;
  for(const side of [-1,1]){
    b.box(x+side*(w/2+trim*.44),y,-.007,trim,h+.08,.19,m.trim,tint,1.8);
    b.box(x+side*(w/2-.045),y,-.089,.055,h,.046,m.frame,0xd7d0c0);
  }
  if(lintel) {
    arch(b,m,x,y+h/2-.045,w/2+.037,.10,.11,-.04,tint,7);
    b.box(x,y+h/2+.13,.050,.12,.26,.12,m.trim,tint,1.7);
  } else {
    b.box(x,y+h/2+.071,.03,w+.24,.16,.20,m.trim,tint,1.8);
    b.box(x,y+h/2+.151,.055,w+.34,.04,.23,m.trim,tint,1.8);
  }
  b.box(x,y-h/2-.044,.066,w+.26,.093,.28,m.trim,tint,1.7);
  b.box(x,y-h/2-.125,.055,w+.12,.072,.20,m.stone,tint,1.7);
  const isLit = rng()<.31;
  const left = isLit ? m.litCurtain : (rng()<.44 ? m.curtain : m.windowGlass);
  const right = isLit && rng()<.58 ? m.warmGlass : m.windowGlass;
  b.face(x-w*.225,y,-.144,w*.42,h-.13,left);
  b.face(x+w*.225,y,-.144,w*.42,h-.13,right);
  b.box(x,y,-.087,.063,h-.04,.055,m.frame,0xe6ddcc);
  b.box(x,y+h*.24,-.081,w-.046,.045,.052,m.frame,0xd8cfbb);
  b.box(x,y-h*.135,-.092,w-.073,.033,.042,m.frame,0xd4ccbb);
  b.box(x,y+h*.49,-.085,w-.027,.060,.055,m.frame,0xe8dfca);
  if (style % 5 === 3) {
    const shutter = rng()>.5?0x858e82:0x9d9b8c;
    for(const side of [-1,1]){
      const u=x+side*(w*.50+.21);
      b.box(u,y,.075,.38,h*.94,.045,m.wood,shutter,0,-side*.12);
      if(near)for(let j=0;j<Math.floor(h/.064);j++){
        b.box(u,y-h*.44+j*.063,.103,.32,.018,.032,m.wood,0x6e756d,0,-side*.12);
      }
    }
  }
  if (balconies&&style%6===0) balcony(b,m,x,y-h/2-.038,w+.16,.28,tint,near);
  if(near&&rng()<.08) {
    b.box(x-w*.25,y-h/2+.087,.13,.40,.20,.18,m.pot,0x968066);
    for(let i=0;i<8;i++) b.place(bevel,m.leaf,x-w*.25+(rng()-.5)*.33,y-h/2+.22+rng()*.10,.18+rng()*.075,
      .11,.14,.12,rng(),rng()<.4?0x657342:0x454f2c);
  }
}

function groundWindow(b,m,x,w,bottom,top,tint,rng,near) {
  const h=top-bottom,y=(bottom+top)/2;
  const frame=rng()<.60?0x66675c:0x655b4e;
  b.box(x,y,-.278,w+.08,h+.11,.11,m.black);
  b.box(x,bottom-.043,-.013,w+.28,.090,.29,m.trim,tint,2.1);
  b.box(x,bottom-.106,.005,w+.19,.047,.24,m.stone,tint,2.1);
  b.box(x,top+.052,-.017,w+.22,.116,.25,m.trim,tint,2.1);
  b.box(x,top+.127,-.001,w+.31,.038,.277,m.trim,tint,2.1);
  for(const s of [-1,1]){
    b.box(x+s*(w/2+.024),y,-.104,.103,h+.01,.274,m.trim,tint,2.1);
    b.box(x+s*(w/2-.050),y,-.180,.057,h-.016,.080,m.wood,frame);
    b.face(x+s*w*.223,y,-.236,w*.435,h-.132,s<0&&rng()<.65?m.curtain:m.windowGlass);
  }
  b.box(x,y,-.172,.065,h-.015,.067,m.wood,frame);
  b.box(x,bottom+.047,-.161,w-.105,.071,.079,m.wood,frame);
  b.box(x,top-.042,-.171,w-.106,.071,.073,m.wood,frame);
  b.box(x,top-h*.31,-.156,w-.10,.050,.068,m.wood,frame);
  if(near){
    b.box(x-.052,y-.12,-.109,.025,.069,.028,m.bronze,0xa79c82);
    if(rng()<.39){
      const shutter=x+(rng()<.5?1:-1)*(w/2+.241);
      b.box(shutter,y,.036,.368,h+.014,.064,m.wood,frame,0,-.071);
      for(let i=0;i<Math.floor((h-.12)/.060);i++){
        b.box(shutter,bottom+.073+i*.060,.075,.31,.022,.042,m.wood,0x7d7d6e,0,-.071);
      }
    }
  }
}

function residentialGround(b,m,width,tint,kind,rng,near) {
  const doorW=width>12.5?2.32:2.13;
  const spring=2.73, rise=.58, lintel=3.793;
  const windows=[-width*.297,width*.297].map((x,i)=>{
    const w=kind===2?1.25:1.08+(i%2)*.13;
    const bottom=.83+(kind%2)*.11, top=2.75+(i%2)*.11;
    return {x,w,bottom,top};
  });
  const zones=[
    [windows[0].x-windows[0].w/2,windows[0].x+windows[0].w/2,windows[0]],
    [-doorW/2,doorW/2,null],
    [windows[1].x-windows[1].w/2,windows[1].x+windows[1].w/2,windows[1]]
  ];
  const panel=(left,right,bottom,top)=>{
    if(right-left<=.02||top-bottom<=.02)return;
    b.box((left+right)/2,(bottom+top)/2,-.199,right-left,top-bottom,.20,m.bed,tint,2.65);
    masonry(b,m,(left+right)/2,(bottom+top)/2,right-left,top-bottom,-.071,.232,tint,rng,.46);
  };
  let last=-width/2;
  for(const [left,right,win] of zones){
    panel(last,left,.38,lintel);
    if(win){
      panel(left,right,.38,win.bottom);
      panel(left,right,win.top,lintel);
      groundWindow(b,m,win.x,win.w,win.bottom,win.top,tint,rng,near);
    }
    last=right;
  }
  panel(last,width/2,.38,lintel);
  const arc=[];
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/16;
    arc.push([doorW/2*Math.cos(a),spring+rise*Math.sin(a)]);
  }
  // Fill above the arch only, leaving the recessed fanlight and door opening.
  const spandrel=shapeMesh([[doorW/2,lintel],...arc,[-doorW/2,lintel]],.236);
  b.place(spandrel,m.stone,0,0,-.19,1,1,1,0,tint,2.2);
  spandrel.dispose();
  const fan=shapeMesh(arc.map(([x,y])=>[x*.937,spring+.018+(y-spring)*.88]),.032);
  b.place(fan,m.windowGlass,0,0,-.255);
  fan.dispose();
  arch(b,m,0,spring,doorW/2,rise,.165,.043,tint,11);
  const tone=[0x4c4135,0x3f4941,0x4e3b35][kind%3];
  const edge=new T.Color(tone).multiplyScalar(1.36);
  const bottom=.159, top=spring-.035;
  b.box(0,(bottom+top)/2,-.259,doorW+.03,top-bottom,.097,m.black);
  for(const s of [-1,1]){
    const x=s*doorW*.244;
    b.box(s*(doorW/2+.064),(spring+bottom)/2,.007,.153,spring-bottom,.222,m.trim,tint,2.1);
    b.box(s*(doorW/2-.061),(spring+bottom)/2,-.174,.084,spring-bottom,.086,m.wood,edge);
    b.box(x,(bottom+top)/2,-.197,doorW*.462,top-bottom,.084,m.wood,tone);
    for(const [y,h] of [[.68,.78],[1.80,1.31]]){
      b.box(x,y,-.143,doorW*.362,h,.036,m.wood,edge);
      b.box(x,y,-.120,doorW*.321,h-.073,.030,m.wood,tone);
      b.box(x,y,-.100,doorW*.273,h-.142,.021,m.wood,new T.Color(tone).multiplyScalar(.80));
    }
    b.box(s*.139,1.13,-.103,.079,.123,.016,m.bronze);
    b.post(s*.139,1.131,-.073,.022,.043,m.bronze);
  }
  b.box(0,spring-.004,-.154,doorW-.040,.085,.117,m.wood,edge);
  if(near){
    for(let i=1;i<5;i++){
      const a=i*Math.PI/5;
      b.line([0,spring+.046,-.211],[doorW*.45*Math.cos(a),spring+.50*Math.sin(a),-.211],.011,m.iron);
    }
  }
  b.box(0,bottom+.015,-.056,doorW+.18,.036,.49,m.foundation,cream,1.65);
}

export function displayGlass(b, m, group, low, {x=.70, y=2.02, z=.135, width=3.92, height=2.66}={}) {
  if (low) {
    const pane = m.physical({color: 0xa4b6bc, roughness: .18, metalness: .35, opacity:.18,
      transparent: true, depthWrite: false, envMapIntensity: 1.2}, true);
    b.face(x,y,z,width,height,pane);
    return null;
  }
  const shader = {
    name: 'Display glass',
    uniforms: {tDiffuse: {value: null}, color: {value: new T.Color()}, textureMatrix: {value: new T.Matrix4()}},
    vertexShader: `
      uniform mat4 textureMatrix;
      varying vec4 mirrorUv;
      varying vec3 toEye;
      varying vec3 glassNormal;
      varying vec2 glassUV;
      void main(){
        vec4 p=vec4(position,1.);
        mirrorUv=textureMatrix*p;
        vec3 world=(modelMatrix*p).xyz;
        toEye=cameraPosition-world;
        glassNormal=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));
        glassUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      varying vec4 mirrorUv;
      varying vec3 toEye;
      varying vec3 glassNormal;
      varying vec2 glassUV;
      void main(){
        float ndv=clamp(dot(normalize(toEye),normalize(glassNormal)),0.,1.);
        float grazing=pow(1.-ndv,3.2);
        vec3 reflection=texture2DProj(tDiffuse,mirrorUv).rgb;
        float edge=pow(abs(glassUV.y-.5)*2.,9.);
        vec3 surface=reflection*vec3(.91,.97,1.)+vec3(.013,.023,.027)*(1.+edge);
        gl_FragColor=vec4(surface,mix(.10,.43,grazing)+edge*.049);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  };
  const mirror = new Reflector(new T.PlaneGeometry(width,height), {
    textureWidth: 768, textureHeight: 480, multisample: 0, clipBias:.006, shader
  });
  mirror.position.set(x,y,z);
  mirror.material.transparent=true; mirror.material.depthWrite=false;
  mirror.renderOrder=2;
  const render = mirror.onBeforeRender;
  mirror.userData.refresh=true;
  mirror.onBeforeRender = function(...args) {
    if (this.userData.refresh) {
      this.userData.refresh=false;
      render.apply(this,args);
    }
  };
  group.add(mirror);
  return mirror;
}

function vestibule(b,m,group,lights,enamel) {
  const u=entryU,span=1.46,left=u-span/2,front=.151;
  b.box(u,.171,.038,span+.14,.042,.32,m.curb,cream,1.9);
  for(const s of [-1,1]){
    const wall=u+s*(span/2+.05);
    b.box(wall-s*.025,1.766,.079,.120,3.19,.177,m.wood,enamel);
  }
  b.box(u,3.334,.101,span+.18,.166,.251,m.wood,enamel);
  b.box(u,3.094,.125,span-.055,.047,.110,m.wood,enamel);
  b.box(u,3.207,.021,span-.112,.166,.052,m.windowGlass);

  const hinge=new T.Group();
  hinge.name='Porte de l’atelier';
  hinge.position.set(left+.067,0,front-.038);
  group.add(hinge);
  const leaf=new Batch(hinge), w=span-.106, y=1.633, h=2.881;
  const edge=new T.Color(enamel).lerp(new T.Color(0xb5a089),.16);
  const pane=m.physical({color:0x819392, roughness:.24, metalness:.23, transparent:true,
    opacity:.24,depthWrite:false,envMapIntensity:.92},true);
  for(const x of [.047,w-.047]){
    leaf.box(x,y,0,.089,h,.087,m.wood,enamel);
    leaf.box(x,y,.048,.037,h-.052,.017,m.wood,edge);
  }
  for(const yy of [y+h/2-.056,2.33,1.10,y-h/2+.09]){
    leaf.box(w/2,yy,0,w,.076,.087,m.wood,enamel);
  }
  leaf.box(w/2,.418,.002,w-.152,.39,.071,m.wood,edge);
  leaf.face(w/2,1.879,.018,w-.15,2.21,pane);
  for(const z of [-.084,.084]){
    leaf.post(w-.132,1.284,z,.020,.402,m.bronze);
    for(const yy of [1.116,1.451])leaf.box(w-.130,yy,z*.5,.032,.031,.102,m.bronze);
  }
  leaf.finish();
  lights.door=hinge;
  lights.atelierGroup=group;
  lights.enamel=enamel;
}

function atelierLettering(m) {
  const map=m.panel(1536,176,(ctx,width,height)=>{
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='500 91px Georgia, serif';
    ctx.fillStyle='#f1dfbc';
    ctx.shadowColor='#1f101a';
    ctx.shadowOffsetY=3;
    ctx.shadowBlur=3;
    ctx.fillText('Atelier des données',width/2,height*.52,width*.78);
  });
  return m.surface({
    map, roughness:.68, emissiveMap:map, emissive:0xf4dcb6, emissiveIntensity:.13,
    transparent:true, depthWrite:false
  },true);
}

function atelier(b, m, group, tint, low, lights, dashboard) {
  const enamel=0x4e252f, metal=0x472930, accent=0x6c4248;
  b.box(.60,2.0,-1.98,6.97,3.72,.18,m.interior,0x95806b,2.3);
  b.box(.60,.194,-.92,6.97,.08,2.15,m.wood,0x544b3e);
  b.box(.60,3.41,-.92,6.97,.13,2.15,m.interior,0x947652,2.1);
  for(const u of [-4.69,4.11]) b.box(u,1.83,-.92,.17,3.14,2.14,m.interior,0xad9275,2.2);
  b.box(.74,1.85,-1.72,4.15,2.7,.09,m.wood,0x725746);
  for(let j=0;j<13;j++){
    const x=-1.11+j*.30;
    b.box(x,1.89,-1.652,.018,2.63,.021,m.wood,0x584336);
  }
  b.box(.45,1.94,-.76,3.11,1.84,.13,m.wood,0x4f3931);
  b.box(.43,1.94,-.675,2.94,1.72,.052,m.black);
  const board=dashboardSurface(m,dashboard);
  const width=2.86;
  const monitor=new T.Mesh(new T.PlaneGeometry(width,width*dashboardSize.height/dashboardSize.width),board.surface);
  monitor.name='Tableau de bord du portfolio';
  monitor.position.set(.43,1.94,-.646);
  group.add(monitor);
  lights.board=monitor;
  lights.disposeBoard=board.dispose;
  lights.hoverBoard=board.hover;
  b.box(.49,.87,-.54,3.44,.105,.60,m.wood,0xa17c5c);
  b.box(.49,.842,-.237,3.40,.032,.014,m.bronze);
  for(const x of [-.74,2.08]){
    b.post(x,3.31,-.45,.09,.15,m.black);
    b.post(x,3.225,-.45,.059,.022,m.lamp);
  }
  b.box(.7,.49,.003,4.08,.46,.24,m.wood,enamel);
  b.box(.7,.724,.099,4.15,.048,.27,m.bronze);
  b.box(.7,.485,.128,3.81,.325,.026,m.wood,accent);
  b.box(.7,.485,.147,3.73,.252,.027,m.wood,enamel);
  for(const y of [2.897,3.367]){
    const panelWidth = y>3?4.10:3.98;
    b.box(.7,y,.16,panelWidth,y>3?.058:.036,.055,m.wood,metal);
  }
  for(const x of [-1.30,2.70]) b.box(x,2.025,.18,.048,2.71,.086,m.wood,metal);
  for(const x of [-4.46,-2.65,-1.39,2.78,4.12]){
    b.box(x,1.81,.066,.13,3.22,.28,m.wood,enamel);
    b.box(x,1.81,.211,.042,3.18,.031,m.wood,accent);
  }
  vestibule(b,m,group,lights,enamel);
  b.box(-2.03,1.84,.045,1.10,2.69,.18,m.wood,enamel);
  b.box(-2.03,1.83,.143,.91,2.48,.04,m.wood,accent);
  b.box(-2.03,1.83,.166,.86,2.41,.019,m.wood,enamel);
  const entrance=sign(m,{title:'←  Entrée',bg:'#eee0c5',ink:'#613441',serif:true,width:380,height:152,size:65,light:.09});
  b.box(-2.26,1.57,.19,.49,.192,.018,m.bronze);
  b.face(-2.26,1.57,.201,.465,.176,entrance);
  b.box(3.44,1.72,.007,1.17,2.93,.19,m.wood,enamel);
  b.box(3.44,1.85,.113,1.02,2.11,.055,m.wood,accent);
  b.box(3.44,1.85,.145,.94,2.03,.020,m.wood,enamel);
  const name=atelierLettering(m);
  b.box(-.13,3.68,.107,8.69,.62,.34,m.wood,enamel);
  b.box(-.13,3.68,.284,8.44,.48,.023,m.wood,metal);
  for(const y of [3.441,3.919])b.box(-.13,y,.296,8.41,.014,.018,m.bronze);
  b.face(.10,3.68,.297,5.48,.526,name);
  lights.sign = name;
  molding(b,m,-.14,4.02,.084,8.87,.89,tint);
  const inside = new T.PointLight(0xffdeb9,12,5.1,2);
  inside.position.set(.11,2.91,-.40);
  group.add(inside);
  lights.inside = inside;
  lights.mirror = displayGlass(b,m,group,low);
}

export function shopEntrance(b,m,u,front,edge,{through=false,doorGroup,hingeX=u+.678}={}) {
  const bottom=.199, top=2.774, glassBottom=.79, glassTop=2.663;
  const leafZ=.027;
  const glazing=m.physical({
    color:0x899590, roughness:.23, metalness:.28, transparent:true,
    opacity:.38, depthWrite:false, envMapIntensity:.95
  },true);
  // The solid returns and stone threshold make the door read as a separate bay.
  if(!through){
    const inner=m.surface({color:0x594b3b,roughness:.83,emissive:0x8e6946,emissiveIntensity:.31});
    b.box(u,1.62,-1.04,1.57,2.93,.103,inner);
  }
  if(through){
    b.box(u,.14,.085,1.62,.052,.455,m.curb,0xb8ad98,1.9);
    b.box(u,.179,-.173,1.52,.070,.111,m.foundation,cream,1.5);
  }else{
    b.box(u,.171,-.40,1.57,.036,1.18,m.foundation,cream,1.5);
    b.box(u,.177,.081,1.63,.052,.46,m.curb,0xb8ad98,1.9);
  }
  b.box(u,3.274,.008,1.68,.110,.492,m.wood,front);
  b.box(u,2.851,-.007,1.53,.103,.453,m.wood,front);
  b.face(u,3.052,leafZ,1.30,.274,m.windowGlass);
  b.box(u,3.056,leafZ+.041,.034,.272,.045,m.wood,edge);
  const leaf=doorGroup?new Batch(doorGroup):b;
  const pivot=doorGroup?hingeX:0;
  for(const side of [-1,1]){
    const jamb=u+side*.752;
    b.box(jamb,1.75,-.019,.105,3.125,.475,m.wood,front);
    b.box(jamb,1.75,.227,.079,3.112,.036,m.wood,edge);
    leaf.box(jamb-pivot,1.48,leafZ+.044,.094,top-bottom,.053,m.wood,front);
    const x=u+side*.333-pivot;
    leaf.box(x,.493,leafZ,.606,.553,.082,m.wood,front);
    leaf.box(x,.473,leafZ+.052,.493,.395,.028,m.wood,edge);
    leaf.box(x,.473,leafZ+.070,.438,.330,.016,m.wood,front);
    leaf.face(x,(glassBottom+glassTop)/2,leafZ-.012,.588,glassTop-glassBottom,glazing);
    leaf.box(x,1.778,leafZ+.043,.619,.041,.045,m.wood,front);
    leaf.box(x,glassBottom-.007,leafZ+.042,.636,.064,.045,m.wood,edge);
    leaf.box(x,glassTop+.04,leafZ+.038,.641,.084,.049,m.wood,front);
    b.post(jamb-side*.057,1.965,leafZ+.078,.019,.158,m.bronze);
  }
  const center=u-pivot;
  const handle=center+(doorGroup?-.52:.098);
  leaf.box(center,(bottom+top)/2,leafZ+.034,.079,top-bottom,.08,m.wood,front);
  leaf.box(handle,1.243,leafZ+.062,.062,.273,.015,m.bronze);
  leaf.post(handle,1.248,leafZ+.134,.018,.211,m.bronze);
  for(const y of [1.160,1.338])leaf.box(handle,y,leafZ+.095,.028,.025,.071,m.bronze);
  if(doorGroup){
    leaf.post(handle,1.248,leafZ-.079,.018,.211,m.bronze);
    for(const y of [1.160,1.338])leaf.box(handle,y,leafZ-.047,.028,.025,.063,m.bronze);
    doorGroup.position.x=hingeX;
    leaf.finish();
  }
}

function awning(b,m,u,width,palette) {
  const count=Math.round(width/.29);
  const span=width/count;
  for(let i=0;i<count;i++){
    const x=u-width/2+i*span;
    const geo=quad([[x,3.047,.94],[x+span,3.047,.94],[x+span,3.37,.282],[x,3.37,.282]],1,1);
    b.place(geo,m.fabric,0,0,0,1,1,1,0,palette[i%2]);
    geo.dispose();
    b.box(x+span/2,2.999,.94,span,.10,.031,m.fabric,palette[i%2]);
  }
  for(const side of [-1,1]){
    const x=u+side*(width/2-.115);
    b.line([x,3.05,.924],[x,2.927,.242],.016,m.iron);
  }
}

function books(b,m,x,shelfY,rng){
  const covers=[0x57433d,0x525c62,0x887656,0x756357,0x884a52,0x69735b,0x4b626a,0xafa39b];
  let spine=x-1.145;
  while(spine<x+1.07){
    const width=.032+rng()*.061;
    const height=.169+rng()*.187;
    const center=spine+width/2;
    const z=-.335+(rng()-.5)*.078;
    const ink=covers[Math.floor(rng()*covers.length)];
    b.box(center,shelfY+height/2,z,width,height,.144,m.wood,ink);
    b.box(center,shelfY+height*.976,z,width*.79,.009,.118,m.wood,0xc6b69c);
    if(rng()<.62){
      const trim=rng()<.5?0xb09b73:0xc5b59a;
      for(const y of [shelfY+height*.23,shelfY+height*.78]){
        b.box(center,y,z+.074,width*.77,.005,.003,m.wood,trim);
      }
    }
    spine+=width+(rng()<.16?.046:.007);
  }
}

function genericShop(b,m,u,kind,rng) {
  const library=kind==='livres', cafe=kind==='cafe';
  const front=library?0x30483b:cafe?0x695448:0x485057;
  const edge=library?0x506452:cafe?0x8a7160:0x606971;
  const title=library?'Librairie du Passage':cafe?'Café des Terrasses':'Reliure & Papiers';
  const facing=sign(m,{title,bg:library?'#2e4036':cafe?'#594638':'#424a51',
    ink:'#e6d9bc',serif:true,width:1280,height:128,size:68,light:.13});
  b.box(u,3.62,.10,6.46,.65,.30,m.wood,front);
  b.face(u,3.67,.261,6.30,.51,facing);
  const pane = m.physical({color:library?0x64756e:0x697579,roughness:.29,metalness:.51,
    envMapIntensity:.95,transparent:true,opacity:library?.24:.34,depthWrite:false},true);
  for(const side of [-1,1]){
    const x=u+side*1.995;
    b.box(x,.512,.068,2.42,.563,.326,m.wood,front);
    b.box(x,.775,.226,2.423,.072,.159,m.wood,edge);
    b.box(x,1.96,-.525,2.39,2.62,.114,m.wood,library?0x5b4a34:0x554d3a);
    for(let row=0;row<3;row++){
      const y=1.06+row*.60;
      b.box(x,y-.10,-.370,2.37,.075,.308,m.wood,0x776348);
      if(library)books(b,m,x,y-.0625,rng);
      else for(let j=0;j<12;j++){
        const height=.14+rng()*.28;
        const ink=[0x78664c,0x8d7851,0x575757][Math.floor(rng()*3)];
        b.box(x-1.06+j*.183,y+height/2-.059,-.308,.10+rng()*.076,height,.095,m.wood,ink);
      }
    }
    b.face(x,1.963,.143,2.37,2.305,pane);
    b.box(x,1.96,.194,.052,2.316,.078,m.wood,edge);
    b.box(x,2.733,.191,2.38,.054,.074,m.wood,front);
    b.box(u+side*3.18,1.94,.12,.14,2.83,.23,m.wood,front);
  }
  shopEntrance(b,m,u,front,edge);
  if(library){
    for(const side of [-1,1]){
      awning(b,m,u+side*1.997,2.40,[0x4d6656,0xb2b09a]);
    }
  }else if(cafe){
    awning(b,m,u,6.52,[0x8f6851,0xc7b293]);
  }
}

function roof(b,m,width,y,rng,near,kind){
  const slope=kind===2?1.91:2.37;
  const face=quad([[-width/2,y,.09],[width/2,y,.09],[width/2,y+slope,-1.77],[-width/2,y+slope,-1.77]],
    width/1.55,2.3);
  b.place(face,m.slate,0,0,0);face.dispose();
  b.box(0,y+slope-.15,-3.85,width,.25,4.31,m.zinc);
  const ends = Math.ceil(width/.70);
  for(let i=0;i<=ends;i++){
    if(!near&&i%3)continue;
    const x=-width/2+i*width/ends;
    b.line([x,y,.115],[x,y+slope,-1.75],.016,m.zinc);
  }
  const count=width>12?4:3;
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*width/(count+.65), cy=y+.94+(j%2)*.10;
    b.box(x,cy,-.71,1.02,1.38,1.02,m.zinc);
    b.face(x,cy,-.184,.74,1.05,(j%4===2)?m.litCurtain:m.windowGlass);
    b.box(x,cy,-.151,.047,1.13,.050,m.frame,0x9c9d94);
    b.box(x,cy+.18,-.142,.78,.043,.040,m.frame,0xa5aaa2);
    const cap=shapeMesh([[-.68,0],[.68,0],[0,.32]],.91);
    b.place(cap,m.zinc,x,cy+.72,-.98);
    cap.dispose();
    b.box(x,cy+.70,-.52,1.36,.10,1.1,m.zinc);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*width*.28+(rng()-.5);
    const h=.75+rng()*.85;
    b.box(x,y+slope+h/2,-2.45,.48,h,.65,m.stone,0xaf8a74,1.9);
    b.box(x,y+slope+h,-2.45,.61,.14,.73,m.trim,0xc4a389,1.9);
    for(const offset of [-.15,.14]) b.post(x,y+slope+h+.18,-2.45+offset,.094,.31,m.pot);
  }
}

export function buildBuilding(scene,m,side,min,max,config,lights,low,dashboard,featuredShop) {
  const {kind=0,floors=5,storefront,seed,accent=0,far=false,position,wall,balconies=true}=config;
  const width=max-min, cz=storefront==='atelier'?shopCenter:(min+max)/2;
  const group=new T.Group();
  group.name=storefront||'Immeuble en pierre';
  group.position.set(...(position??[side*wallX,0,cz]));
  group.rotation.y=-side*Math.PI/2;
  scene.add(group);
  const b=new Batch(group),rng=randomSource(seed), tint=colors[accent%colors.length];
  const facing=wall??m.stone;
  const wallTile=wall?.userData.tile??2.65;
  const wallSection=(x,y,w,h,z,depth)=>{
    if(wall)b.box(x,y,z,w,h,depth,facing,tint,wallTile);
    else masonry(b,m,x,y,w,h,z,depth,tint,rng);
  };
  const G=storefront?4.19:3.99;
  const near=!far&&!low;
  const floorHeights=[3.23,3.02,2.91,2.72,2.57].slice(0,floors);
  const top=G+floorHeights.reduce((a,c)=>a+c,0)+.44;
  // Set the backing wall behind all reveals. The ground floor has deeper bays.
  b.box(0,(top+G)/2,-3.58,width-.018,top-G,6.43,wall??m.bed,tint,wallTile);
  if(storefront!=='atelier'){
    b.box(0,(G+.12)/2,-4.04,width-.018,G-.12,4.02,wall??m.bed,tint,wallTile);
  }
  const plinth=(from,to)=>b.box((from+to)/2,.305,-.04,to-from,.30,.34,m.foundation,cream,2.0);
  if(storefront==='atelier'){
    const door=featuredShop?.entrance??entryU;
    plinth(-width/2,door-.77);plinth(door+.77,width/2);
  }else if(!storefront){
    const opening=width>12.5?1.16:1.065;
    plinth(-width/2,-opening);plinth(opening,width/2);
  }else {
    plinth(-width/2,-shopEntryHalf);
    plinth(shopEntryHalf,width/2);
  }
  const piers = storefront==='atelier'?[-width/2,-4.59,4.18,width/2]:
    storefront?[-width/2,-3.30,3.30,width/2]:[-width/2,-1.24,1.24,width/2];
  if(storefront)for(const [lo,hi] of [[piers[0],piers[1]],[piers[2],piers[3]]]){
    b.box((lo+hi)/2,2.19,-.16,hi-lo,3.52,.24,m.bed,tint,2.6);
    masonry(b,m,(lo+hi)/2,2.18,hi-lo,3.56,-.07,.22,tint,rng,.47);
  }
  const groundWidth = storefront?piers[2]-piers[1]:width;
  b.box(storefront?(piers[1]+piers[2])/2:0,3.994,-.08,groundWidth,.403,.26,m.stone,tint,2.1);
  if(storefront==='atelier'){
    const buildShop=featuredShop?.build??atelier;
    buildShop(b,m,group,tint,low,lights,dashboard);
    const plaque=sign(m,{title:featuredShop?.number??'07',bg:'#273943',ink:'#ede5d4',width:150,height:124,size:73,light:.07});
    const plaqueX=featuredShop?-4.97:4.67;
    b.box(plaqueX,2.7,.081,.36,.302,.050,m.zinc);
    b.face(plaqueX,2.7,.109,.33,.273,plaque);
  } else if(storefront) genericShop(b,m,0,storefront,rng);
  else residentialGround(b,m,width,tint,kind,rng,near);
  molding(b,m,0,G-.005,.018,width,1.10,tint);
  let start=G;
  const count = Math.max(3,Math.min(6,Math.round(width/2.56)));
  const step = (width-.74)/count;
  const aperture = kind===2?1.04:1.12;
  for(let level=0;level<floors;level++){
    const h=floorHeights[level];
    const sill=level===0?.53:.48;
    const opening=h-(level===0?.88:.98);
    wallSection(0,start+sill/2,width,sill,-.081,.215);
    wallSection(0,start+sill+opening+(h-sill-opening)/2,width,h-sill-opening,-.082,.218);
    let last=-width/2;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*step;
      const left=x-aperture/2, w=left-last;
      wallSection(last+w/2,start+sill+opening/2,w,opening,-.082,.216);
      windowBay(b,m,x,start+sill+opening/2,aperture,opening,level*3+i+kind,tint,rng,near,balconies);
      last=x+aperture/2;
    }
    wallSection((last+width/2)/2,start+sill+opening/2,width/2-last,opening,-.08,.22);
    if (balconies&&(level===0 || (level===floors-1 && kind!==1))) {
      balcony(b,m,0,start+sill-.034,width-.41,level===0?.68:.58,tint,near);
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*step;
        b.box(x,start+sill-.24,.24,.17,.24,.41,m.trim,tint,1.7);
        b.place(bevel,m.trim,x,start+sill-.29,.31,.18,.31,.27,0,tint);
      }
    } else molding(b,m,0,start+.083,-.023,width,.64,tint);
    if (kind===0 && near) {
      for(const x of [-width/2+.20,width/2-.20]){
        b.box(x,start+h*.50,.017,.23,h-.06,.10,m.trim,tint,1.9);
      }
    }
    start+=h;
  }
  wallSection(0,(start+top)/2,width,top-start,-.07,.26);
  molding(b,m,0,top,.064,width+.19,2.05,tint);
  if(near)for(let i=0;i<Math.round(width/.55);i++){
    const x=-width/2+.27+i*.55;
    b.box(x,top-.19,.159,.13,.14,.15,m.trim,tint,1.7);
  }
  roof(b,m,width,top+.14,rng,near,kind);
  b.line([width/2-.126,.24,.144],[width/2-.126,top-.077,.144],.038,m.zinc);
  for(let i=0;i<4;i++)b.box(width/2-.126,.8+i*3.2,.145,.107,.029,.071,m.iron);
  if (config.streetSign) {
    const title=typeof config.streetSign==='string'?config.streetSign:'RUE DU CONTRE-RAIL';
    const s=sign(m,{title,subtitle:'VOIE FICTIVE',bg:'#204568',ink:'#f2ecda',size:46,width:680,height:212,light:.15});
    b.box(-width/2+.74,3.12,.071,1.12,.373,.055,m.iron);
    b.face(-width/2+.74,3.12,.101,1.09,.347,s);
  }
  b.finish();
  return group;
}

export function architecture(scene,m,low,dashboard){
  const lights={};
  const right=[
    [19.1,31.6,{}],[6.7,19.1,{floors:4,accent:2}],[-5.7,6.7,{storefront:'livres',accent:3,kind:1}],
    [-18.7,-5.7,{storefront:'atelier',accent:0,streetSign:true}],[-32.4,-18.7,{storefront:'papiers',accent:2,kind:1}],
    [-49.0,-39.7,{accent:2,floors:4}],[-62.4,-49,{accent:5,kind:2,far:true}],
    [-75,-62.4,{accent:3,far:true}],[-87.7,-75,{accent:0,far:true}],[-103,-87.7,{accent:2,far:true}]
  ];
  const left=[
    [16.5,30.5,{floors:4,accent:4}], [3.2,16.5,{accent:5,storefront:'papiers',kind:1}],
    [-10.9,3.2,{accent:1,floors:4,kind:2}],[-23.4,-10.9,{storefront:'cafe',accent:2,kind:1}],
    [-32.4,-23.4,{accent:4,floors:4}],[-53,-39.7,{accent:0,kind:2,far:true}],
    [-66,-53,{accent:4,far:true}],[-78,-66,{accent:5,far:true}],[-89,-78,{accent:1,floors:4,far:true}],
    [-104,-89,{accent:2,far:true}]
  ];
  for (const [side, layout] of [[1,right],[-1,left]]) layout.forEach(([a,b,config],i)=>
    buildBuilding(scene,m,side,a,b,{kind:i%3,seed:7001+i*79+side*16, ...config},lights,low,dashboard));
  // A terminal cross street and staggered silhouettes close the view beyond the block.
  const far = new Batch(scene);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*8.4, y=13+(i%3)*2.1, z=-109-(i%2)*2.2;
    far.box(x,y/2,z,8.35,y,5.4,m.stone,colors[(i+1)%colors.length],3.4);
    far.box(x,y+.43,z,8.52,1.06,5.48,m.slate,0x8c989b,2.8);
    for(let level=0;level<4;level++)for(let j=-1;j<=1;j++){
      const wy=3.1+level*2.55, wx=x+j*2.31;
      far.box(wx,wy,z+2.726,1.1,1.65,.13,m.trim,colors[i],1.8);
      far.face(wx,wy,z+2.799,.87,1.41, (j+level+i)%4===0?m.warmGlass:m.windowGlass);
    }
  }
  far.finish();
  return lights;
}

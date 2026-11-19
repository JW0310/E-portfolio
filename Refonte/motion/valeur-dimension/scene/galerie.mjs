import * as T from './vendor/three.module.min.js';

const ice = '#8bc8ff';
const violet = '#baaaff';
const gold = '#ffd495';
const white = '#dceeff';
const muted = '#527aa5';
const dark = '#102840';
const pi = Math.PI;
const mix = T.MathUtils.lerp;
const p = (t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const ease = (t,a,b)=>{const x=p(t,a,b);return x*x*(3-2*x);};
const rnd = i=>{
  const n=Math.sin(i*183.71+77.3)*43758.5453;
  return n-Math.floor(n);
};
const metrics=[
  [.27,.39,.32,.54,.48,.66,.61,.79,.69,.87],
  [.32,.31,.48,.42,.53,.58,.55,.71,.70,.78],
  [.36,.61,.48,.73,.62,.89,.80,.75]
];
const mat = (color,opacity=1)=>new T.MeshBasicMaterial({
  color,opacity,transparent:opacity<1,toneMapped:false,depthWrite:opacity>=1
});
function grid(ctx,x,y,w,h,columns,rows) {
  ctx.strokeStyle='#84abd13b';
  ctx.lineWidth=1.35;
  ctx.beginPath();
  for(let i=0;i<=columns;i++){
    const a=x+w*i/columns;
    ctx.moveTo(a,y);ctx.lineTo(a,y+h);
  }
  for(let i=0;i<=rows;i++){
    const a=y+h*i/rows;
    ctx.moveTo(x,a);ctx.lineTo(x+w,a);
  }
  ctx.stroke();
}
function line(ctx,points,color,width=2.6) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function rect(ctx,x,y,w,h,color) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function circle(ctx,x,y,r,color) {
  ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=color;ctx.fill();
}
function arc(ctx,x,y,r,a,b,color,w) {
  ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
}
function frame(ctx,x,y,w,h) {
  rect(ctx,x,y,w,h,'#0b1c31');
  ctx.lineWidth=1.6;ctx.strokeStyle='#456b91';ctx.strokeRect(x+.8,y+.8,w-1.6,h-1.6);
  rect(ctx,x+12,y+12,19,3,'#96b7da');
}
function spark(ctx,x,y,w,h,values,color,width=3.1,fill=false) {
  const points=values.map((value,i)=>[x+i*w/(values.length-1),y+h*(1-value)]);
  if(fill){
    const shadow=ctx.createLinearGradient(x,y,x,y+h);
    shadow.addColorStop(0,color+'46');shadow.addColorStop(1,color+'00');
    ctx.beginPath();
    ctx.moveTo(x,y+h);
    points.forEach(([a,b])=>ctx.lineTo(a,b));
    ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fillStyle=shadow;ctx.fill();
  }
  line(ctx,points,color,width);
  if(fill){
    points.forEach(([a,b],i)=>{if(i%2===0)circle(ctx,a,b,3.2,color);});
  }
}
function donut(ctx,x,y,r,values,colors,w) {
  const total=values.reduce((sum,a)=>sum+a,0);
  let angle=-pi/2;
  values.forEach((value,i)=>{
    const next=angle+2*pi*value/total;
    arc(ctx,x,y,r,angle+.026,next-.026,colors[i],w);
    angle=next;
  });
  arc(ctx,x,y,r-w*.93,0,2*pi,'#77aad550',1.3);
  arc(ctx,x,y,r+w*.91,0,2*pi,'#77aad550',1.3);
}
function gauge(ctx,x,y,r,value,color,width) {
  const start=pi*.74, span=1.52*pi;
  arc(ctx,x,y,r,start,start+span,'#395979',width);
  arc(ctx,x,y,r,start,start+span*value,color,width);
  for(let i=0;i<=14;i++){
    const a=start+span*i/14,c=Math.cos(a),s=Math.sin(a);
    line(ctx,[[x+(r+14)*c,y+(r+14)*s],[x+(r+20)*c,y+(r+20)*s]],'#9abde1',1.2);
  }
  circle(ctx,x+(r-width*.75)*Math.cos(start+span*value),y+(r-width*.75)*Math.sin(start+span*value),3.6,white);
}
function stacks(ctx,x,y,w,h,values,color) {
  const gap=9;
  const col=(w-gap*(values.length-1))/values.length;
  values.forEach((value,i)=>{
    const a=x+i*(col+gap);
    rect(ctx,a,y,col,h,'#173451');
    rect(ctx,a,y+h-h*value,col,h*value,i%3===1?color:'#547fa9');
    rect(ctx,a,y+h-h*value,col,2,i%3===1?white:ice);
  });
}
function ribbons(ctx,x,y,w,h,values,color) {
  const dy=h/values.length;
  values.forEach((value,i)=>{
    const yy=y+i*dy;
    rect(ctx,x,yy,w,dy*.46,'#1b3955');
    rect(ctx,x,yy,w*value,dy*.46,i===1?gold:color);
    circle(ctx,x+w*value,yy+dy*.23,3,white);
  });
}
function heat(ctx,x,y,w,h,seed) {
  const columns=10,rows=6;
  const sw=w/columns,sh=h/rows;
  const colors=['#1a3652','#2d5475','#44729a','#6a9eca','#a4bfe5','#dfbc8a'];
  for(let row=0;row<rows;row++){
    for(let col=0;col<columns;col++){
      const value=rnd(row*53.4+col*16.2+seed);
      rect(ctx,x+col*sw,y+row*sh,sw-4,sh-4,colors[Math.floor(value*colors.length)]);
    }
  }
}
function scatter(ctx,x,y,w,h,seed) {
  for(let i=0;i<34;i++){
    const u=rnd(i*47.43+seed);
    const v=Math.min(.98,Math.max(.03,.16+u*.64+(rnd(i*13.31+seed)-.5)*.50));
    circle(ctx,x+w*u,y+h*(1-v),2.5+rnd(i*15.7)*3.4,i%6===0?gold:i%3===0?violet:ice);
  }
}
function paint(kind,variant) {
  const surface=document.createElement('canvas');
  surface.width=1200;
  surface.height=680;
  const ctx=surface.getContext('2d',{alpha:false});
  ctx.lineCap='round';ctx.lineJoin='round';
  const glaze=ctx.createLinearGradient(0,0,1200,680);
  glaze.addColorStop(0,'#152d48');glaze.addColorStop(.5,'#0d2138');glaze.addColorStop(1,'#182d46');
  rect(ctx,0,0,1200,680,glaze);
  ctx.strokeStyle='#82acd3';ctx.lineWidth=2.6;ctx.strokeRect(2,2,1196,676);
  rect(ctx,2,2,6,676,variant%2===0?ice:gold);
  for(const [i,color] of [ice,muted,'#305276'].entries())circle(ctx,33+i*16,30,3.1,color);
  line(ctx,[[84,30],[1160,30]],'#7295b25f',1.15);
  line(ctx,[[36,646],[1162,646]],'#7295b25f',1.15);
  for(let i=0;i<30;i++)line(ctx,[[804+i*11,656],[804+i*11,658+(i%4===0?8:3)]],'#82a7c85a',1);
  if(kind==='detail'){
    for(let i=0;i<4;i++){
      const x=32+i*286;
      frame(ctx,x,65,273,124);
      if(i%2===0){
        gauge(ctx,x+69,128,31,.58+i*.11,i===2?gold:ice,8);
        spark(ctx,x+131,98,113,54,metrics[i%3],i===2?gold:ice,2.8);
      }else{
        ribbons(ctx,x+32,107,207,55,metrics[i%3].slice(2,5),i===3?violet:ice);
      }
    }
    if(variant%2===0){
      frame(ctx,32,207,722,402);
      grid(ctx,62,253,656,310,10,6);
      spark(ctx,62,256,656,305,metrics[0],ice,4.4,true);
      spark(ctx,62,256,656,305,metrics[1],gold,3.2);
      frame(ctx,767,207,401,230);
      stacks(ctx,793,257,345,145,metrics[2],violet);
      frame(ctx,767,451,401,158);
      ribbons(ctx,792,493,349,91,metrics[0].slice(2,6),ice);
    }else{
      frame(ctx,32,207,528,402);
      grid(ctx,68,252,459,311,8,6);
      scatter(ctx,68,252,459,311,variant);
      frame(ctx,576,207,592,226);
      heat(ctx,610,253,524,145,variant);
      frame(ctx,576,449,592,160);
      spark(ctx,612,475,512,101,metrics[0],violet,4.1,true);
      spark(ctx,612,475,512,101,metrics[1],gold,3.1);
    }
  }else if(variant%3===0){
    frame(ctx,38,73,462,527);
    gauge(ctx,268,335,140,.76,ice,23);
    rect(ctx,212,341,111,6,'#a5c8df');
    frame(ctx,517,73,645,527);
    grid(ctx,573,160,526,361,7,5);
    spark(ctx,573,163,526,355,metrics[0],gold,8,true);
  }else if(variant%3===1){
    frame(ctx,38,73,1124,527);
    grid(ctx,98,154,1008,372,10,5);
    stacks(ctx,98,155,1008,371,metrics[2],ice);
  }else{
    frame(ctx,38,73,531,527);
    donut(ctx,302,335,143,[44,34,22],[ice,violet,gold],30);
    frame(ctx,586,73,576,527);
    ribbons(ctx,652,204,433,290,[.71,.88,.45,.67],ice);
  }
  const texture=new T.CanvasTexture(surface);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=8;
  return texture;
}

export function makeGallery(scene) {
  const gallery=new T.Group();
  scene.add(gallery);
  const placements=[
    [-6.2,1.92,-171,6.1,'essential',0,.31],
    [7.15,-3.12,-171.5,5.25,'essential',2,-.31],
    [5.2,1.65,-183,11.5,'detail',0,-.21],
    [-7.75,-2.88,-187,6.4,'detail',1,.24],
    [-6.85,4.25,-199,7.25,'essential',1,.18],
    [7.85,-3.75,-202.5,7.4,'essential',0,-.27],
    [1.55,.95,-226,13.2,'detail',1,-.06],
    [13.15,3.68,-228,6.85,'essential',2,-.22],
    [-9.7,-2.73,-227.5,6.5,'essential',0,.24],
    [-13.4,5.9,-236,5.25,'detail',0,.27],
    [12.7,-5.1,-239,7.4,'detail',0,-.19],
    [-5.0,-6.6,-243,6.3,'essential',1,.10],
    [7.3,6.5,-246,5.8,'detail',1,-.12]
  ];
  const textures=new Map();
  const panels=placements.map(([x,y,z,w,kind,variant,angle],i)=>{
    const key=kind+variant;
    if(!textures.has(key))textures.set(key,paint(kind,variant));
    const holder=new T.Group();
    const h=w*680/1200;
    const back=new T.Mesh(new T.BoxGeometry(w+.10,h+.1,.17),mat(dark));
    back.position.z=-.13;
    holder.add(back);
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map:textures.get(key),toneMapped:false,side:T.DoubleSide
    }));
    holder.add(face);
    const edges=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w+.13,h+.13,.22)),
      new T.LineBasicMaterial({color:i%3===0?gold:ice,transparent:true,opacity:.54,toneMapped:false}));
    edges.position.z=-.06;
    holder.add(edges);
    const glowBand=new T.Mesh(new T.PlaneGeometry(w*.23,.027),mat(i%3===0?gold:ice,.8));
    glowBand.position.set(-w*.37,-h*.5-.035,.016);
    holder.add(glowBand);
    const scan=new T.Mesh(new T.PlaneGeometry(w*.94,h*.83),new T.ShaderMaterial({
      transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
      uniforms:{progress:{value:0}},
      vertexShader:'varying vec2 coords; void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 coords; uniform float progress;
      void main(){
        float x=mix(-.16,1.16,progress);
        float width=exp(-pow((coords.x-x)*22.,2.));
        float line=exp(-pow((coords.x-x)*155.,2.));
        float edge=smoothstep(0.,.12,coords.y)*(1.-smoothstep(.88,1.,coords.y));
        gl_FragColor=vec4(.35,.68,1.,edge*(width*.047+line*.13));
      }`
    }));
    scan.position.z=.019;
    holder.add(scan);
    gallery.add(holder);
    return {holder,glowBand,scan,x,y,z,angle,i};
  });
  const geometry=new T.BufferGeometry();
  const points=[],colors=[];
  for(let i=0;i<1850;i++){
    const r=6+rnd(i*11.1)*43,angle=rnd(i*29.17)*2*pi;
    points.push(Math.cos(angle)*r+1,Math.sin(angle)*r*.61,-154-rnd(i*15.9)*99);
    const value=.22+rnd(i*4.1)*.55;
    colors.push(value*.45,value*.63,value);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const dust=new T.Points(geometry,new T.PointsMaterial({
    size:.063,vertexColors:true,transparent:true,opacity:.64,depthWrite:false,toneMapped:false
  }));
  gallery.add(dust);
  const spans=[];
  for(let i=0;i<32;i++){
    const s=i%2?1:-1;
    const x=s*(8+rnd(i*6.31)*15),y=(rnd(i*17.12)-.49)*16,z=-167-rnd(i*18.8)*77;
    spans.push(x,y,z,x+s*(2+rnd(i*3.14)*4.5),y,z-4);
  }
  const spansGeo=new T.BufferGeometry();
  spansGeo.setAttribute('position',new T.Float32BufferAttribute(spans,3));
  gallery.add(new T.LineSegments(spansGeo,new T.LineBasicMaterial({
    color:ice,transparent:true,opacity:.22,depthWrite:false,toneMapped:false
  })));
  const paths=Array.from({length:8},(_,i)=>{
    const side=i%2?1:-1;
    const x=side*(7.7+rnd(i*5.71)*5.4);
    const y=(rnd(i*9.14)-.5)*13;
    const curve=new T.CatmullRomCurve3([
      new T.Vector3(1.42,.29,-154),
      new T.Vector3(x*.57,y*.72,-174-rnd(i*3.7)*8),
      new T.Vector3(x,y,-198-rnd(i*14.3)*10),
      new T.Vector3(x*.48,y*.64,-231-rnd(i*6.5)*11)
    ]);
    const beam=new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(126)),
      new T.LineBasicMaterial({color:i%3===0?gold:ice,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    const pulse=new T.Mesh(new T.OctahedronGeometry(.078,0),mat(i%3===0?gold:ice,.85));
    gallery.add(beam,pulse);
    return {curve,beam,pulse,i};
  });
  return time=>{
    gallery.visible=time>=30.65;
    if(!gallery.visible)return;
    dust.material.opacity=.64*ease(time,30.65,34);
    for(const {holder,glowBand,scan,x,y,z,angle,i} of panels){
      const reach=ease(time,31.1+i*.10,34.7+i*.14);
      holder.visible=reach>.004;
      holder.position.set(x+(x<0?-1:1)*(1-reach)*7,y+(1-reach)*3.5+.23*Math.sin(time*.69+i),z-(1-reach)*8);
      holder.rotation.set(.035*Math.cos(time*.4+i),angle+.34*(1-reach)+.037*Math.sin(time*.51+i),.019*Math.sin(time*.58+i));
      holder.scale.setScalar(mix(.82,1,reach));
      glowBand.material.opacity=.51+.31*Math.sin(time*1.8+i*.92);
      scan.material.uniforms.progress.value=((time-30.65)*.22+i*.137)%1;
    }
    for(const {curve,beam,pulse,i} of paths){
      const activation=ease(time,33.15+i*.17,35.6+i*.14);
      beam.material.opacity=activation*(i%3===0?.29:.16);
      const progress=((time-33)*.18+i*.111+2)%1;
      curve.getPoint(progress,pulse.position);
      pulse.material.opacity=activation*.84*ease(progress,0,.11)*(1-ease(progress,.88,1));
    }
  };
}

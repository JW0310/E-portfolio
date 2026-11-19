import {T, Batch, randomSource} from './geometry.mjs';
import {wallX} from './route.mjs';

const halfRoad = 4.07;
export const walkHeight = .155;
const tau = 2 * Math.PI;

function sidewalk(b, m, side, from, to, rng) {
  const d = to-from, mid=(to+from)/2;
  b.box(side*5.39,.074,mid,2.64,.148,d,m.paving,0xe3ded5,3.05);
  b.box(side*(halfRoad+.099),.077,mid,.198,.158,d,m.curb,0xc1baab,1.94);
  const joint = m.surface({color:0x4e4c48, roughness:1},true);
  const dark = m.surface({color:0x625b4f, roughness:.98},true);
  // Granite sections and a shallow gutter run separately from the sidewalk.
  for(let z=from+.55;z<to-.35;z+=.69) {
    b.flat(side*(halfRoad+.10),.1588,z,.195,.010,joint);
    b.flat(side*(halfRoad-.128),.0042,z,.229,.016,joint,0xa5a099);
  }
  for(let z=from+.28;z<to-.22;z+=.92) {
    for(let row=0;row<3;row++){
      const zz=z+(row%2)*.46;
      if(zz>to-.20)continue;
      b.flat(side*(4.43+row*.846),.1491,zz,.829,.009,joint,0x99958d);
    }
  }
  for(const x of [4.80,5.66,6.46]) b.flat(side*x,.1492,mid,.010,d-.023,joint,0xb2aaa0);
  b.flat(side*(halfRoad-.126),.0033,mid,.262,d,m.asphalt,0x70716c,1.1);
  for(let i=0;i<Math.ceil(d*2.8);i++) {
    const x=side*(4.42+rng()*2.13);
    const z=from+.18+rng()*(d-.36);
    b.flat(x,.1495,z,.022+rng()*.06,.012+rng()*.04,dark,0x9c9484);
  }
}

function sewer(b,m,x,z,shade) {
  b.post(x,.014,z,.289,.021,m.iron,0x9a8f81);
  b.post(x,.025,z,.250,.010,m.zinc,shade);
  for(let i=0;i<10;i++){
    const dx=(i-4.5)*.040, d=2*Math.sqrt(.221**2-dx**2);
    b.box(x+dx,.032,z,.011,.006,d,m.iron);
  }
}

function treeGrate(b,m,x,z,rng){
  b.flat(x,.155,z,1.12,1.12,m.dust,0x817261);
  for(const s of [-1,1]){
    b.box(x+s*.55,.163,z,.032,.026,1.12,m.iron);
    b.box(x,.163,z+s*.55,1.12,.026,.032,m.iron);
  }
  for(let j=0;j<20;j++){
    const a=j*tau/20;
    const s=Math.sin(a),c=Math.cos(a),r=.534/Math.max(Math.abs(s),Math.abs(c));
    b.line([x+s*.255,.170,z+c*.255],[x+s*r,.170,z+c*r],.010,m.iron);
  }
  for(const r of [.28,.38,.46]){
    for(let j=0;j<20;j++){
      const a=j*tau/20,n=(j+1)*tau/20;
      b.line([x+r*Math.cos(a),.172,z+r*Math.sin(a)],
        [x+r*Math.cos(n),.172,z+r*Math.sin(n)],.009,m.iron);
    }
  }
  const palette=[0x897145,0x64552f,0x9b8249,0x8f6939,0x73633a];
  for(let j=0;j<55;j++){
    const dx=(rng()-.5)*1.9,dz=(rng()-.5)*2.0;
    const px=x+dx;
    const y=Math.abs(px)>halfRoad+.19?.153:.0062;
    b.box(px,y,z+dz,.035+rng()*.051,.003,.022+rng()*.040,m.leaf,palette[j%5],0,rng()*tau);
  }
}

function leafCrown(parent,m,clusters,rng,quality) {
  const p=[],uv=[],color=[],idx=[];
  const palette=[0x384321,0x46552b,0x556239,0x62693a,0x767546,0x84814b,0x6d7040,0x596335]
    .map(v=>new T.Color(v));
  for(const [c,spread] of clusters){
    const count=Math.round(quality*(90+rng()*70));
    for(let i=0;i<count;i++){
      const r=Math.cbrt(rng())*spread, a=rng()*tau, d=2*rng()-1, s=Math.sqrt(1-d*d);
      const x=c[0]+Math.cos(a)*s*r, y=c[1]+d*r*.71, z=c[2]+Math.sin(a)*s*r;
      const w=(.088+rng()*.109)*(1.16-quality*.16), h=w*(.60+rng()*.55);
      const v=rng()*tau, slope=rng()*.9+.18, bend=(rng()-.46)*.12;
      const ca=Math.cos(v),sa=Math.sin(v),lift=Math.sin(slope),forward=Math.cos(slope);
      const start=p.length/3;
      const coords=[[0,-1,0],[-.68,-.2,0],[-.56,.49,0],[0,1,0],[.67,.4,0],[.72,-.26,0],[0,0,1]];
      const hue=palette[Math.floor(rng()*palette.length)];
      for(let j=0;j<7;j++){
        const [u,v,b]=coords[j];
        p.push(x+u*w*ca+v*h*sa*forward,y+v*h*lift+b*bend,z+u*w*sa-v*h*ca*forward);
        uv.push(u*.5+.5,v*.5+.5);
        const edge=j===6?1.12:(j%3===0?.83:1);
        color.push(hue.r*edge,hue.g*edge,hue.b*edge);
      }
      for(let j=0;j<6;j++)idx.push(start+j,start+(j+1)%6,start+6);
    }
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3));
  mesh.setIndex(idx);mesh.computeVertexNormals();
  const crown=new T.Mesh(mesh,m.leaf);
  crown.receiveShadow=true; crown.castShadow=quality>.54;
  parent.add(crown);
}

function platanus(scene,m,x,z,scale,seed,quality){
  const rng=randomSource(seed), group=new T.Group();
  group.name='Platane';
  group.position.set(x,walkHeight,z); group.scale.setScalar(scale);
  scene.add(group);
  const b=new Batch(group);
  const nodes=[[0,-.04,0],[.03,.47,-.024],[.075,1.51,.028],[.021,2.90,.051],[-.08,4.05,.12],[-.34,5.65,.13]];
  const radii=[.249,.218,.181,.157,.113,.065];
  for(let j=1;j<nodes.length;j++){
    b.line(nodes[j-1],nodes[j],radii[j-1],m.bark,0xc2b69c,radii[j]/radii[j-1]);
  }
  const clusters=[];
  for(let i=0;i<8;i++){
    const az=i*tau/8+(rng()-.5)*.54, ca=Math.cos(az),sa=Math.sin(az);
    const at=nodes[i%3===1?3:4];
    const fork=[ca*(.62+rng()*.31),4.31+rng()*1.34,sa*(.61+rng()*.25)];
    const top=[ca*(1.16+rng()*.68),5.54+rng()*1.87,sa*(1.15+rng()*.78)];
    const tip=[top[0]*1.20,top[1]+.62,top[2]*1.24];
    b.line(at,fork,.109,m.bark,0xb5a78a,.68);
    b.line(fork,top,.067,m.bark,0xb5a78a,.53);
    b.line(top,tip,.033,m.bark,0xb5a78a,.36);
    for(const s of [-1,1]){
      const branch=[top[0]+sa*.60*s,top[1]-.08+rng()*.76,top[2]-ca*.69*s];
      b.line(fork,branch,.037,m.bark,0xb5a78a,.31);
      clusters.push([branch, .62+rng()*.44]);
    }
    clusters.push([tip, .82+rng()*.37]);
  }
  clusters.push([[0,6.78,0],1.3]);
  b.finish(); leafCrown(group,m,clusters,rng,quality);
}

function lamp(b,m,scene,x,z,side,lights,withLight){
  const y=walkHeight;
  for(const [radius, h, base] of [[.151,.14,0],[.114,.49,.10],[.070,.28,.59],[.051,3.14,.76],[.092,.093,3.84]]){
    b.post(x,y+base+h/2,z,radius,h,m.iron,0x77796c);
  }
  const arm=[];
  for(let i=0;i<=14;i++){
    const t=i/14;
    arm.push([x-side*t*.68,y+3.85+.39*Math.sin(t*Math.PI*.86),z]);
    if(i)b.line(arm[i-1],arm[i],.037,m.iron);
  }
  const xx=x-side*.68, yy=y+3.65;
  b.post(xx,yy+.298,z,.17,.065,m.iron);
  b.post(xx,yy-.05,z,.107,.065,m.iron);
  b.post(xx,yy+.119,z,.098,.30,m.lamp);
  for(let i=0;i<6;i++){
    const a=i*tau/6,ca=Math.cos(a),sa=Math.sin(a);
    b.line([xx+ca*.104,yy-.040,z+sa*.104],[xx+ca*.157,yy+.287,z+sa*.157],.014,m.iron);
  }
  if(withLight){
    const point = new T.PointLight(0xffbd83,0,11.6,2);
    point.position.set(xx, yy+.03,z);
    scene.add(point);lights.push(point);
    b.flat(xx,.008,z,5.2,7.4,m.lightPool,0xffddae);
  }
}

function bollard(b,m,x,z){
  b.post(x,.203,z,.091,.105,m.iron);
  b.post(x,.494,z,.059,.65,m.iron);
  b.post(x,.816,z,.070,.043,m.iron);
  b.post(x,.865,z,.051,.066,m.iron);
}

function bike(b,m,x,z){
  const wheel=new T.TorusGeometry(.319,.023,8,30);
  // Wheels and frame lie in the YZ plane, parallel to the façade.
  const dark=m.surface({color:0x202424,roughness:.84});
  const steel=m.surface({color:0xa8aaa0,metalness:.69,roughness:.39});
  const paint=m.surface({color:0x53665a,metalness:.26,roughness:.54});
  for(const shift of [-.57,.57]){
    const zz=z+shift,y=.488;
    b.place(wheel,dark,x,y,zz,1,1,1,Math.PI/2);
    b.place(wheel,steel,x+.010,y,zz,.925,.925,.925,Math.PI/2);
    for(let j=0;j<14;j++){
      const a=j*tau/14;
      b.line([x,y,zz],[x,y+.29*Math.sin(a),zz+.29*Math.cos(a)],.0035,steel);
    }
  }
  const hubs=[[x,.488,z-.57],[x,.488,z+.57]];
  const crank=[x,.475,z+.03], seat=[x,.921,z-.27], stem=[x,.897,z+.39];
  for(const [a,c] of [[hubs[0],seat],[hubs[0],crank],[seat,crank],[crank,stem],[seat,stem],[stem,hubs[1]]])
    b.line(a,c,.022,paint);
  b.line(seat,[x,1.014,z-.30],.018,steel);
  b.box(x,1.026,z-.30,.13,.053,.19,dark);
  b.line(stem,[x,1.066,z+.43],.018,steel);
  b.box(x,1.072,z+.427,.41,.027,.032,steel);
  wheel.dispose();
}

function parking(b,m) {
  // Short groups with transverse end lines, not a second line of through traffic.
  const groups=[
    [1,[2.04,7.72]], [1,[-7.06,-1.26]], [1,[-27.77,-22.12,-16.64]],
    [-1,[-1.03,4.62,10.13]],[-1,[-24.43,-18.54,-12.86]],
    [1,[-62.8,-57.13,-51.42]],[-1,[-54.48,-48.71,-43.06]]
  ];
  const bayCenter=3.137, inside=2.211, outer=4.047;
  for(const [s,edges] of groups){
    const first=edges[0], last=edges.at(-1), span=last-first;
    b.flat(s*bayCenter,-.008,(first+last)/2,outer-inside+.035,span+.066,m.asphalt,0xe7e5dd,3.1);
    for(const z of edges){
      b.flat(s*bayCenter,.006,z,outer-inside,.082,m.paint,0xdfded1,1.02);
    }
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i]+.19,c=edges[i+1]-.19,n=Math.round((c-a)/.67),space=(c-a)/n;
      for(let j=0;j<n;j++)b.flat(s*inside,.006,a+space*(j+.5),.092,.374,m.paint,0xe1dfd2,.80);
    }
  }
  const P=m.panel(128,128,(ctx)=>{
    ctx.fillStyle='#285888';ctx.fillRect(0,0,128,128);
    ctx.strokeStyle='#f6eee1';ctx.lineWidth=5;ctx.strokeRect(8,8,112,112);
    ctx.fillStyle='#f9f3e9';ctx.font='800 86px DisplayManrope,sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',65,69);
  });
  const marker=m.surface({map:P,roughness:.53,emissiveMap:P,emissive:0xffffff,emissiveIntensity:.13},true);
  for(const [x,z] of [[4.36,2.39],[-4.36,-11.21],[4.36,-21.83]]){
    b.post(x,1.232,z,.026,2.168,m.zinc);
    b.box(x,2.47,z,.338,.345,.026,m.zinc);
    b.face(x,2.47,z+.016,.314,.321,marker);
  }
}

export function street(scene,m,low,treesModel) {
  const near=new T.Group();scene.add(near);
  const b=new Batch(near), rng=randomSource(1558), lamps=[];
  b.flat(0,-.012,-41,8.15,155,m.asphalt,0xd4d4d7,3.10);
  b.flat(0,-.009,-36.02,57,7.28,m.asphalt,0xc8c9c8,3.10);
  b.flat(0,-.008,-105.8,55,5.1,m.asphalt,0xbebfbd,3.10);
  for(const side of [-1,1]){
    sidewalk(b,m,side,-32.4,36,rng);
    sidewalk(b,m,side,-104.2,-39.7,rng);
    for(const z of [14,1.8,-24.3,-46.2]) sewer(b,m,side*(2.6+rng()*.93),z,0x7b7770);
    for(const z of [-32.02,-31.23,-40.05]) bollard(b,m,side*4.39,z);
  }
  for(let i=0;i<10;i++){
    const x=-3.51+i*.777;
    b.flat(x,.004,-34.23,.43,2.48,m.paint,0xe1ded1,.92);
  }
  for(const z of [-35.52,-36.22,-36.92,-37.62,-38.32]) {
    for(const s of [-1,1])b.flat(s*7.65,.004,z,2.59,.41,m.paint,0xc9c8c1,1.0);
  }
  for(let i=0;i<24;i++){
    const z=12-i*4.68;
    if(z>-38.9&&z<-31.9)continue;
    b.flat(0,.003,z,.082,1.81,m.paint,0xc1beb2,1.05);
  }
  parking(b,m);
  for(const [x,z,w,d] of [[-1.74,-3.1,1.68,2.08],[.40,7.8,.83,1.17],[1.8,-26.3,1.1,2.82],[-.85,-49.3,.73,2.47]]){
    b.flat(x,-.007,z,w,d,m.asphalt,0xa8a9a6,1.73);
  }
  const trees=[
    [-4.93,8.1,1.06,130], [4.54,1.05,.91,302], [-4.78,-13.7,.89,489], [4.56,-23.8,.94,563],
    [-4.82,-46.3,1.05,612], [4.71,-52.8,1.0,986], [-4.80,-71.3,.98,339]
  ];
  for(const [x,z,s,seed] of trees){
    treeGrate(b,m,x,z,rng);
    const quality=low?.43:(z>-27?1:.51);
    if(!treesModel?.place(scene,{x,y:walkHeight,z,scale:s,seed,quality,wallReach:wallX-.90-Math.abs(x)})){
      platanus(scene,m,x,z,s,seed,quality);
    }
    b.flat(x,walkHeight+.003,z,.85,.93,m.shade,0xffffff);
  }
  lamp(b,m,scene,-4.49,10.6,-1,lamps,true);
  lamp(b,m,scene,-4.43,-4.2,-1,lamps,!low);
  lamp(b,m,scene,4.45,-15.9,1,lamps,true);
  lamp(b,m,scene,-4.45,-27.8,-1,lamps,!low);
  lamp(b,m,scene,4.45,-45.0,1,lamps,!low);
  lamp(b,m,scene,-4.45,-57.4,-1,lamps,false);
  lamp(b,m,scene,4.45,-67.8,1,lamps,false);
  bike(b,m,6.17,-3.94);
  b.flat(6.11,.1555,-3.95,.74,1.91,m.shade);
  // French-style stop access with cast-iron bases and a pedestrian island sign.
  const border=m.surface({color:0xdfded5,roughness:.45}),blue=m.surface({color:0x354f75,roughness:.55});
  for(const [side,z] of [[1,-31.86],[-1,-39.87]]){
    const x=side*4.51;
    b.post(x,1.35,z,.029,2.39,m.zinc);
    b.box(x,2.54,z,.49,.49,.033,border);
    b.box(x,2.54,z+.02,.427,.427,.011,blue);
    b.box(x,2.54,z+.029,.245,.035,.008,border);
    b.box(x,2.43,z+.029,.213,.018,.008,border);
  }
  b.finish();
  return lamps;
}

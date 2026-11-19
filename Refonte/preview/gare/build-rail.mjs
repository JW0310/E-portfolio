import {T, Batch, randomSource} from '../projets/geometry.mjs';
import {levels, trainTrackX} from './plan.mjs';
import {PLAT_CEIL} from './build-city.mjs';

const PLAT=levels.platform;
const RAIL=PLAT-1.02;
export const platformZ0=-116, platformZ1=-204;

export function buildPlatform(parent, S, tex, own) {
  const b=new Batch(parent);
  const zc=(platformZ0+platformZ1)/2, len=platformZ0-platformZ1;
  const track=trainTrackX;
  // slabs: central island plus the neighbouring platform on each side
  b.flat(0,PLAT,zc,10,len,S.floorDark,0xffffff,2.4);
  b.flat(0,PLAT+.004,zc,4.8,len,S.floorLight,0xffffff,2.4);
  for(const sx of [-1,1]){
    b.flat(sx*4.5,PLAT+.006,zc,.62,len,S.tactile,0xffffff,.64);
    b.box(sx*5.1,PLAT-.55,zc,.2,1.1,len,S.concrete,0xffffff,2);
    b.flat(sx*11,PLAT,zc,5.6,len,S.floorDark,0xffffff,2.4);
    b.flat(sx*8.8,PLAT+.006,zc,.62,len,S.tactile,0xffffff,.64);
    b.box(sx*8.4,PLAT-.55,zc,.2,1.1,len,S.concrete,0xffffff,2);
    b.box(sx*14.3,(PLAT+PLAT_CEIL)/2,zc,.4,PLAT_CEIL-PLAT,len,S.tile,0xffffff,1.6);
  }
  // ceiling slab, hanging beams and tubes
  b.box(0,PLAT_CEIL+.45,zc,30,.9,len,S.ceil,0xffffff,5);
  for(let z=platformZ0-2;z>platformZ1;z-=6)b.box(0,PLAT_CEIL-.25,z,30,.5,.7,S.concrete,0xffffff,3);
  for(let z=platformZ0-2;z>platformZ1;z-=3.4)for(const x of [-6.7,-1.3,1.3,6.7,-11.6,11.6]){
    b.box(x,PLAT_CEIL-.1,z,.14,.08,2.2,S.tube);
  }
  // pillars with tile sleeves, benches in shelters and hanging screens
  for(let z=platformZ0-8,i=0;z>platformZ1+4;z-=8,i++){
    for(const x of [-2.4,2.4]){
      b.box(x,(PLAT+PLAT_CEIL)/2,z,.42,PLAT_CEIL-PLAT,.42,S.rubber);
      b.box(x,PLAT+.6,z,.5,1.2,.5,S.tile,0xffffff,.8);
    }
    if(i%2===0){
      for(const sx of [-1,1]){
        b.box(sx*2.4+sx*.55,PLAT+.45,z-1.4,.5,.06,1.6,S.steel);
        b.box(sx*2.4+sx*.78,PLAT+.8,z-1.4,.06,.7,1.6,S.steel);
        b.box(sx*2.4+sx*.4,PLAT+1.2,z-.2,.03,2.1,.03,S.steel);
        b.box(sx*2.4+sx*.4,PLAT+1.2,z-2.6,.03,2.1,.03,S.steel);
      }
    }
    b.box(0,PLAT_CEIL-.9,z-3,1.9,.62,.14,S.rubber);
    b.box(0,PLAT_CEIL-.9,z-3-.01,1.74,.5,.14,S.screen);
  }
  // tracks and ballast over a long run, with sleepers
  const tz0=-10, tz1=-330, tl=tz0-tz1;
  for(const sx of [-1,1]){
    const cx=sx*track;
    b.flat(cx,RAIL-.02,(tz0+tz1)/2,3.4,tl,S.ballast,0xffffff,1.6);
    for(const dx of [-.7175,.7175])b.box(cx+dx,RAIL+.08,(tz0+tz1)/2,.075,.16,tl,S.rail);
    for(let z=tz0;z>tz1;z-=.62)b.box(cx,RAIL+.02,z,2.4,.1,.22,S.sleeper);
  }
  // tunnel walls and ceiling beyond the platform, and the far end
  b.box(0,PLAT_CEIL+.45,-267,30,.9,126,S.ceil,0xffffff,5);
  b.box(0,PLAT_CEIL+.45,-60,30,.9,100,S.ceil,0xffffff,5);
  for(const sx of [-1,1]){
    b.box(sx*14.3,(PLAT+PLAT_CEIL)/2,-267,.4,PLAT_CEIL-PLAT,126,S.concrete,0xffffff,3);
    b.box(sx*10.5,(RAIL+PLAT_CEIL)/2,-60,.4,PLAT_CEIL-RAIL,100,S.concrete,0xffffff,3);
  }
  b.box(0,(PLAT+PLAT_CEIL)/2,-330,30,PLAT_CEIL-PLAT,.4,S.black);
  // tunnel lamps along the departure run
  for(let z=-12;z>-112;z-=9)for(const x of [-8,8])b.box(x,PLAT_CEIL-.15,z,.14,.1,1.6,S.tube);
  return {b};
}

// A two-car EMU in a stainless-steel livery with red doors. Local frame: cab front at z = 0, body towards -z.
export function buildTrain(parent, S, tex, own) {
  const root=new T.Group();
  parent.add(root);
  const b=new Batch(root);
  const W=2.9, floor=PLAT+.04, carLen=22, gap=.5, cars=2;
  const steelBody=own(new T.MeshStandardMaterial({map:tex.fluting,color:0xffffff,roughness:.38,metalness:.85,envMapIntensity:1.2}));
  const bodyMat=S.steel;
  const white=S.white;
  const blue=root.userData.blue=own(new T.MeshStandardMaterial({color:0x1d3f90,roughness:.45}));
  const red=own(new T.MeshStandardMaterial({color:0xd6231f,roughness:.4}));
  const dark=S.rubber;
  const glass=own(new T.MeshStandardMaterial({color:0x10161c,roughness:.12,metalness:.5,envMapIntensity:1.4}));
  const warmGlass=own(new T.MeshStandardMaterial({color:0x1b232b,roughness:.2,emissive:0xeaf0f6,emissiveIntensity:.5}));
  const seatMat=m=>0;
  const bodyBox=(mat,x,y,z,w,h,d)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z); root.add(mesh); return mesh;
  };
  const stdB=(mat,x,y,z,w,h,d,tint)=>b.box(x,y,z,w,h,d,mat,tint);
  const doorPairs=[];
  const wallH=2.55, sill=.95, head=1.98;
  for(let c=0;c<cars;c++){
    const zf=-c*(carLen+gap)-(c?0:1.2); // car front (cab occupies the first metres of car 1)
    const zb=zf-carLen+(c?0:1.2);
    const len=zf-zb, zc=(zf+zb)/2;
    // floor, roof, ceiling
    stdB(S.rubber,0,floor-.1,zc,W,.2,len);
    stdB(S.steel,0,floor+wallH+.12,zc,W-.1,.24,len);
    b.box(0,floor+wallH-.02,zc,W-.2,.06,len-.1,white);
    for(let i=0;i<5;i++)b.box(0,floor+wallH-.07,zf-2.4-i*4.2,.16,.06,3.2,S.tube);
    b.box(0,floor+.03,zc,W-.2,.04,len-.1,S.floorDark,0xffffff,2);
    // doors at fixed positions
    const doorZ=[zf-5.2,zf-16.6];
    // side walls with openings
    for(const sx of [-1,1]){
      const x=sx*(W/2-.05);
      const bounds=[zf];
      for(const dz of doorZ)bounds.push(dz+.8,dz-.8);
      bounds.push(zb);
      for(let i=0;i<bounds.length;i+=2){
        const a=bounds[i], d=bounds[i+1], l=a-d, cz=(a+d)/2;
        // fluted steel skirt, open window band with glass pane, white upper strip
        b.box(x,floor+sill/2,cz,.1,sill,l,S.fluted,0xffffff,.55);
        b.box(x,floor+head+(wallH-head)/2,cz,.1,wallH-head,l,white);
        const n=Math.max(1,Math.round(l/1.5));
        for(let k=0;k<=n;k++)b.box(x,floor+sill+(head-sill)/2,a-k*l/n,.1,head-sill,.07,S.steel);
        const pane=new T.Mesh(new T.PlaneGeometry(l,head-sill),S.glassPane);
        pane.rotation.y=Math.PI/2;
        pane.position.set(x,floor+sill+(head-sill)/2,cz);
        root.add(pane);
      }
      for(const dz of doorZ){
        b.box(x,floor+head+(wallH-head)/2,dz,.1,wallH-head,1.6,white);
        b.box(x,floor+.05,dz,.12,.12,1.6,S.rubber);
      }
    }
    for(const dz of doorZ)doorPairs.push(dz);
    // bulkheads at the car ends
    if(c===0)b.box(0,floor+wallH/2,zb,W-.2,wallH,.12,white);
    // seats along both walls
    const seatMatB=own(new T.MeshStandardMaterial({map:tex.seat,color:0xffffff,roughness:.9}));
    for(const sx of [-1,1]){
      for(let i=0;i<5;i++){
        const z=zf-7.8-i*2.15-(c?.0:0);
        if(Math.abs(z-doorZ[1])<1.6||Math.abs(z-doorZ[0])<1.6)continue;
        const x=sx*(W/2-.4);
        b.box(x,floor+.45,z,.5,.07,1.8,seatMatB===0?S.black:S.black);
      }
    }
  }
  // seats as separate small meshes with fabric
  const seatTex=own(new T.MeshStandardMaterial({map:tex.seat,color:0xffffff,roughness:.9}));
  const seatGeo=new T.BoxGeometry(.52,.1,1.7), backGeo=new T.BoxGeometry(.08,.78,1.7);
  for(let c=0;c<cars;c++){
    const zf=-c*(carLen+gap)-(c?0:1.2);
    const doorZ=[zf-5.2,zf-16.6];
    for(const sx of [-1,1])for(let i=0;i<6;i++){
      const z=zf-3-i*3.3;
      if(Math.abs(z-doorZ[0])<1.5||Math.abs(z-doorZ[1])<1.5)continue;
      const x=sx*(W/2-.38);
      const seat=new T.Mesh(seatGeo,seatTex); seat.position.set(x,floor+.46,z); root.add(seat);
      const back=new T.Mesh(backGeo,seatTex); back.position.set(x+sx*.22,floor+.88,z); root.add(back);
    }
  }
  // handrails
  for(const c of [0,1]){
    const zf=-c*(carLen+gap)-(c?0:1.2);
    for(const dz of [zf-5.2,zf-16.6]){
      b.post(-1.02,floor+1.28,dz,.025,2.5,S.steel);
    }
  }
  // sliding doors (red) animated by the page
  const doors=[];
  const doorMat=red;
  for(const dz of doorPairs){
    for(const sx of [-1,1]){
      const leaves=[];
      for(const side of [-1,1]){
        const leaf=bodyBox(doorMat,sx*(W/2-.07),floor+sill+(head-sill)/2-.45,dz+side*.4,.08,head+.05,.8);
        const strip=bodyBox(S.steel,sx*(W/2-.02),floor+1.2,dz+side*.4,.03,.9,.55);
        leaf.add(strip); strip.position.set(sx*.04,.35,0);
        strip.material=warmGlass;
        leaves.push({mesh:leaf,base:dz+side*.4,dir:side});
      }
      doors.push({leaves,sx});
    }
  }
  // cab
  const cabZ=-.55;
  b.box(0,floor+1.35,cabZ-.4,W-.1,2.7,1.3,white);
  b.box(0,floor+2.9,cabZ-1.5,W-.1,.7,5.6,S.steel);
  bodyBox(blue,0,floor+1.1,.06,W-.1,1.7,.18);
  bodyBox(S.steel,0,floor+.3,.1,W-.1,.5,.28);
  bodyBox(glass,-.62,floor+1.78,.16,1.0,.9,.06);
  bodyBox(glass,.62,floor+1.78,.16,1.0,.9,.06);
  bodyBox(blue,0,floor+2.55,.1,W-.1,.34,.14);
  const lamps=[];
  for(const sx of [-1,1]){
    const head=bodyBox(S.tube,sx*1.02,floor+.78,.2,.32,.2,.05);
    const tail=bodyBox(own(new T.MeshStandardMaterial({color:0x300303,emissive:0xff2a2a,emissiveIntensity:2.4})),sx*1.02,floor+.78-.28,.2,.2,.12,.05);
    lamps.push(head,tail);
  }
  b.finish();
  // line map strip on the wall across the aisle, drawn by the scene
  return {root,doors,doorZ:doorPairs,W,floor,carLen,sill,head};
}

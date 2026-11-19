import {T, canvasMap} from '../projets/geometry.mjs';
import {loadMaterials} from '../projets/materials.mjs';
import {mix, smooth} from '../projets/route.mjs';
import {loadLighting, updateLightCycle, updateCelestial, skySampling, celestialSampling} from '../../motion/atlas-vol/scene/lighting.mjs';
import {createTextures} from './textures.mjs';
import {surfaces, buildCity, escalator, HALL_CEIL} from './build-city.mjs';
import {buildPlatform, buildTrain} from './build-rail.mjs';
import {createFlapBoard} from './flap.mjs';
import {levels, destinations, poseAt, trainZ, trainStop, trainTrackX, doorsAt, cameraFollowsTrain, undergroundAt} from './plan.mjs';

const azimuth=-1.1;
const keyDusk=new T.Color(0xffc193), keyDay=new T.Color(0xfff0d6), keyDawn=new T.Color(0xffb584), keyNight=new T.Color(0x8ea8df);
const skyDusk=new T.Color(0xb9c8de), skyDay=new T.Color(0xd2e2fa), skyDawn=new T.Color(0xb6c3e1), skyNight=new T.Color(0x9eafdc);
const fogMix=new T.Color(), dark=new T.Color(0x07090c);

function addSky(scene,lighting){
  const mat=new T.ShaderMaterial({
    name:'Ciel de La Défense',side:T.BackSide,depthWrite:false,uniforms:lighting,
    vertexShader:`varying vec3 worldPosition;void main(){vec4 world=modelMatrix*vec4(position,1.);worldPosition=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;gl_Position.z=gl_Position.w;}`,
    fragmentShader:`varying vec3 worldPosition;${skySampling}${celestialSampling}
      void main(){vec3 ray=normalize(worldPosition-cameraPosition);vec3 sky=sampleSky(ray,0.);sky+=sampleCelestial(ray);
      sky=mix(horizonColor,sky,smoothstep(-.13,.035,ray.y));gl_FragColor=vec4(sky,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>}`
  });
  const sky=new T.Mesh(new T.SphereGeometry(400,36,20),mat);
  sky.frustumCulled=false; sky.renderOrder=-100;
  scene.add(sky);
  return sky;
}

function stepTexture(renderer,length){
  const t=canvasMap(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#9ea2a6'; ctx.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16){
      ctx.fillStyle='#2b2e31'; ctx.fillRect(0,y,w,5);
      ctx.fillStyle='#caced2'; ctx.fillRect(0,y+5,w,2);
      for(let x=4;x<w;x+=6){ctx.fillStyle='#55595d';ctx.fillRect(x,y+7,2,9);}
    }
    ctx.fillStyle='#e8d36a'; ctx.fillRect(0,0,5,h); ctx.fillRect(w-5,0,5,h);
  },renderer);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.repeat.set(1,length/.4/8);
  return t;
}

function lineMap(renderer){
  const stops=destinations;
  return canvasMap(2048,300,(ctx,w,h)=>{
    ctx.fillStyle='#f4f1e8'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#1c2638'; ctx.fillRect(0,0,w,64);
    ctx.fillStyle='#fff'; ctx.font='800 40px "DisplayManrope", system-ui, sans-serif';
    ctx.textBaseline='middle'; ctx.textAlign='left';
    ctx.fillText('LIGNE ATLAS',40,34);
    ctx.textAlign='right'; ctx.font='600 30px "DisplayManrope", system-ui, sans-serif';
    ctx.fillStyle='#ffb3ad'; ctx.fillText('La Défense  →  Contact',w-40,34);
    const x0=150,x1=w-150,y=170;
    ctx.strokeStyle='#e2231a'; ctx.lineWidth=16; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(x0-70,y); ctx.lineTo(x1+70,y); ctx.stroke();
    stops.forEach((s,i)=>{
      const x=x0+(x1-x0)*i/(stops.length-1);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x,y,30,0,7); ctx.fill();
      ctx.lineWidth=10; ctx.strokeStyle='#1c2638'; ctx.beginPath(); ctx.arc(x,y,30,0,7); ctx.stroke();
      ctx.fillStyle='#1c2638'; ctx.font='800 28px "DisplayManrope", system-ui, sans-serif'; ctx.textAlign='center';
      ctx.fillText(String(i+1),x,y+2);
      ctx.fillStyle='#1c2638'; ctx.font='700 38px "DisplayManrope", system-ui, sans-serif';
      ctx.fillText(s.label,x,y+84);
    });
  },renderer);
}

export async function createStation({low=false}={}) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.info.autoReset=false;
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{throw new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '));};
  const flags=new URLSearchParams(location.search);
  if(flags.has('noshadow'))renderer.shadowMap.enabled=false;
  if(flags.has('lowres'))renderer.setPixelRatio(.5);
  const scene=new T.Scene();
  scene.background=new T.Color(0x7893a1);
  scene.fog=new T.FogExp2(0x8297a2,.004);
  const camera=new T.PerspectiveCamera(62,1,.06,900);
  const owned=new Set();
  const own=material=>{owned.add(material);return material;};
  let lighting,m,tex,disposed=false,board;
  const root=new T.Group(); scene.add(root);
  function dispose(){
    if(disposed)return; disposed=true;
    board?.dispose();
    scene.traverse(o=>{
      o.geometry?.dispose();
      if(o.isLight&&o.shadow)o.shadow.dispose();
    });
    for(const mat of owned)mat.dispose();
    tex?.dispose(); m?.dispose();
    lighting?.photographedSky.value.dispose();
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }
  const sun=new T.DirectionalLight(0xffd6ad,2.4);
  sun.castShadow=true;
  sun.shadow.camera.left=-46; sun.shadow.camera.right=46; sun.shadow.camera.top=44; sun.shadow.camera.bottom=-44;
  sun.shadow.camera.near=10; sun.shadow.camera.far=260;
  sun.shadow.mapSize.setScalar(low?1024:2048);
  sun.shadow.normalBias=.05; sun.shadow.bias=-.0003;
  sun.shadow.autoUpdate=false; sun.shadow.needsUpdate=true;
  const hemi=new T.HemisphereLight(0xc3d0e6,0x8e8a80,1.3);
  scene.add(sun,sun.target,hemi);
  // Lamps that travel with the visitor: the station is lit by what is near.
  const rig=[0,1,2,3].map(()=>{const l=new T.PointLight(0xfff1dc,0,26,2);if(!flags.has('nolights'))scene.add(l);return l;});
  const headlight=new T.PointLight(0xfff4e0,0,60,2); if(!flags.has('nolights'))scene.add(headlight);

  let board0,lit=[],towerMat,steps=[],train,mapAnchors=[],boardAnchors=[],doorsApi;
  try{
    const resources=await Promise.allSettled([loadLighting(true),loadMaterials(renderer,low)]);
    lighting=resources[0].value; m=resources[1].value;
    const bad=resources.find(r=>r.status==='rejected'); if(bad)throw bad.reason;
    addSky(scene,lighting);
    scene.environment=lighting.photographedSky.value;
    scene.environment.mapping=T.EquirectangularReflectionMapping;
    tex=createTextures(renderer);
    const S=surfaces(m,tex,own);
    const city=buildCity(root,S,tex,own,low);
    lit=city.extras.lit; towerMat=city.extras.towerMat;
    city.b.finish();
    const {b:_}={b:null};
    // escalators: two flights from the canopy, one to the platforms
    const e1=escalator(root,S,own,0,{z:-30,y:0},{z:-38,y:-4.5},stepTexture(renderer,9.2));
    const e2=escalator(root,S,own,0,{z:-41,y:-4.5},{z:-49,y:-9},stepTexture(renderer,9.2));
    const e3=escalator(root,S,own,0,{z:-106,y:-9},{z:-116,y:-14},stepTexture(renderer,11.2));
    for(const e of [e1,e2,e3])steps.push(e.stepMat);
    for(const x of [-1.4,1.4]){
      escalator(root,S,own,x,{z:-30,y:0},{z:-38,y:-4.5},stepTexture(renderer,9.2));
      escalator(root,S,own,x,{z:-41,y:-4.5},{z:-49,y:-9},stepTexture(renderer,9.2));
    }
    // departure board
    board=createFlapBoard({rows:destinations.map((d,i)=>({n:String(i+1).padStart(2,'0'),dest:d.label,track:d.track,state:i===0?'IMMEDIAT':'A L HEURE'})),renderer});
    const bw=10.5, bh=4.4, bz=-103.2, by=levels.hall+4.6;
    const boardMesh=new T.Mesh(new T.PlaneGeometry(bw,bh),own(new T.MeshBasicMaterial({map:board.texture,toneMapped:false})));
    boardMesh.position.set(0,by,bz); root.add(boardMesh);
    const frame=new T.Mesh(new T.BoxGeometry(bw+.3,bh+.3,.2),S.black); frame.position.set(0,by,bz-.12); root.add(frame);
    for(const x of [-4.8,4.8]){
      const top=by+bh/2, cableLen=(HALL_CEIL-1.9)-top;
      const c=new T.Mesh(new T.CylinderGeometry(.04,.04,cableLen,6),S.steel);
      c.position.set(x,top+cableLen/2,bz); root.add(c);
    }
    // anchors on the board rows for the HTML links (top row starts at 19% of the height)
    const rowsTop=.19, rowsBottom=.95;
    destinations.forEach((d,i)=>{
      const v0=rowsTop+(rowsBottom-rowsTop)*i/destinations.length;
      const v1=rowsTop+(rowsBottom-rowsTop)*(i+1)/destinations.length;
      boardAnchors.push({id:d.id,
        a:new T.Vector3(-bw/2+.03*bw,by+bh/2-bh*v0,bz+.02),
        b:new T.Vector3(bw/2-.03*bw,by+bh/2-bh*v1,bz+.02)});
    });
    const plat=buildPlatform(root,S,tex,own);
    plat.b.finish();
    train=buildTrain(root,S,tex,own);
    // line map in the train, on the wall across the aisle from the doors
    const mapW=3.6, mapH=.52, mz=train.doorZ[0];
    const mapMat=own(new T.MeshBasicMaterial({map:lineMap(renderer),toneMapped:false}));
    const mapMesh=new T.Mesh(new T.PlaneGeometry(mapW,mapH),mapMat);
    mapMesh.position.set(train.W/2-.135,train.floor+2.26,mz);
    mapMesh.rotation.y=-Math.PI/2;
    train.root.add(mapMesh);
    const spanA=(150/2048)*mapW-mapW/2, spanB=(1-150/2048)*mapW-mapW/2;
    destinations.forEach((d,i)=>{
      const f=i/(destinations.length-1);
      const u=mix(spanA,spanB,f);
      mapAnchors.push({id:d.id,local:new T.Vector3(train.W/2-.135,train.floor+2.26+.02,mz+u)});
    });
    mapAnchors.mapH=mapH;
    // interior fill of the train
    const trainLight=new T.PointLight(0xf1f4ff,0,10,2);
    trainLight.position.set(trainTrackX,levels.platform+2.2,trainStop-9);
    if(!flags.has('nolights'))scene.add(trainLight);
    scene.userData.trainLight=trainLight;
  }catch(error){dispose();throw error;}

  const vec=new T.Vector3(), tmp=new T.Vector3();
  let timing=0, lastShadow=new T.Vector3(), current={}, viewport={width:0,height:0};
  function resize(width,height,ratio){
    if(width<=0||height<=0)return;
    camera.aspect=width/height;
    camera.fov=width/height<.78?72:62;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio); renderer.setSize(width,height,false);
    Object.assign(viewport,{width,height});
  }
  function evaluate(light,elapsed,progress,under){
    updateLightCycle(lighting,light);
    updateCelestial(lighting,light,azimuth);
    const {x:night,y:day,z:dawn}=lighting.lightCycle.value;
    const {x:solar,y:lunar}=lighting.celestialVisibility.value;
    const moon=smooth(night,.12,.8)*lunar;
    vec.copy(lighting.sunDirection.value).lerp(lighting.moonDirection.value,moon);
    vec.y=Math.max(.07,vec.y); vec.normalize();
    if(lastShadow.dot(vec)<.99998){
      sun.position.copy(vec).multiplyScalar(120);
      sun.shadow.needsUpdate=true; lastShadow.copy(vec);
    }
    const out=1-under;
    sun.intensity=mix((1.9+day*.8-dawn*.2)*mix(.22,1,solar),.14+.14*moon,night)*(.04+.96*out);
    sun.color.copy(keyDusk).lerp(keyDay,day).lerp(keyDawn,dawn).lerp(keyNight,night);
    hemi.color.copy(skyDusk).lerp(skyDay,day).lerp(skyDawn,dawn).lerp(skyNight,night);
    hemi.intensity=mix(1.15+.2*day,.36,night)*(.1+.9*out);
    scene.environmentIntensity=mix(.45+.3*day,.07,night)*(.28+.72*out);
    fogMix.copy(lighting.horizonColor.value);
    scene.fog.color.copy(fogMix).lerp(dark,under*.92);
    scene.fog.density=mix(.0042,.0075,under);
    scene.background.copy(fogMix).lerp(dark,under);
    renderer.toneMappingExposure=mix(1.1,1.28,under);
    // night windows on the towers
    if(towerMat)towerMat.emissiveIntensity=smooth(night+.2*(1-day),.15,.8)*.95;
    const lamp=.35+.65*smooth(night+.2*(1-day),.1,.8);
    for(const mat of lit)mat.emissiveIntensity=1.1+.5*under;
    return {night,day,under};
  }
  function renderAt(progress,light,elapsed){
    if(renderer.getContext().isContextLost())throw new Error('Contexte WebGL perdu');
    const p=poseAt(progress);
    if(flags.has('cam')){const [x,y,z,yaw,pitch]=flags.get('cam').split(',').map(Number);Object.assign(p,{x,y,z,yaw,pitch});}
    const follow=cameraFollowsTrain(progress);
    const tz=trainZ(progress);
    p.z+=follow*(tz-trainStop);
    camera.position.set(p.x,p.y,p.z);
    if(camera.fov!==p.fov&&viewport.width/viewport.height>=.78){camera.fov=p.fov;camera.updateProjectionMatrix();}
    const c=Math.cos(p.pitch);
    camera.lookAt(vec.set(Math.sin(p.yaw)*c,Math.sin(p.pitch),-Math.cos(p.yaw)*c).add(camera.position));
    const under=undergroundAt(progress);
    const {night}=evaluate(light,elapsed,progress,under);
    // travelling lamps
    const fx=Math.sin(p.yaw), fz=-Math.cos(p.yaw);
    const indoor=under;
    const level=p.y<-11?levels.platform:p.y<-5?levels.hall:p.y;
    const ceilingY=p.y<-11?-9.85:p.y<-1?-.7:6;
    const spots=[[2.5,1],[9,1],[17,.8],[-4,.8]];
    rig.forEach((lamp,i)=>{
      const [d,k]=spots[i];
      lamp.position.set(p.x+fx*d,Math.min(ceilingY-.5,p.y+1.2)+(p.y<-1?0:.3),p.z+fz*d);
      lamp.intensity=indoor*k*(p.y<-11?46:78);
      lamp.distance=p.y<-11?20:26;
    });
    // the train
    train.root.position.set(trainTrackX,0,tz);
    const open=doorsAt(progress);
    for(const door of train.doors)for(const leaf of door.leaves){
      leaf.mesh.position.z=leaf.base+leaf.dir*1.15*(door.sx<0?open:0);
    }
    scene.userData.trainLight.intensity=(progress>.6?1:0)*34;
    scene.userData.trainLight.position.z=tz-9;
    headlight.position.set(trainTrackX,levels.platform+.9,tz+1.4);
    headlight.intensity=progress>.62&&progress<.85?70*(1-smooth(progress,.74,.82)):0;
    for(const mat of steps){mat.map.offset.y=(elapsed*.5)%1;}
    board.update(smooth(progress,.44,.56));
    renderer.info.reset();
    const t0=performance.now();
    renderer.render(scene,camera);
    if(globalThis.__gareTiming){renderer.getContext().finish();timing=performance.now()-t0;}
    current={pose:p,under,level};
  }
  function toScreen(point){
    tmp.copy(point).project(camera);
    return {x:(tmp.x+1)*viewport.width/2,y:(1-tmp.y)*viewport.height/2,z:tmp.z};
  }
  function hotspots(progress){
    const out=[];
    // departure board rows
    const showBoard=progress>.44&&progress<.66;
    if(showBoard)for(const row of boardAnchors){
      const a=toScreen(row.a), c=toScreen(row.b);
      out.push({id:row.id,zone:'board',x:Math.min(a.x,c.x),y:Math.min(a.y,c.y),w:Math.abs(c.x-a.x),h:Math.abs(c.y-a.y),visible:a.z<1&&c.z<1});
    }
    const showMap=progress>.86;
    if(showMap){
      const mz=trainZ(progress);
      for(const anchor of mapAnchors){
        const world=anchor.local.clone().add(new T.Vector3(trainTrackX,0,mz));
        const p0=toScreen(world);
        const p1=toScreen(world.clone().add(new T.Vector3(0,0,-.2)));
        out.push({id:anchor.id,zone:'map',x:p0.x,y:p0.y,w:Math.abs(p1.x-p0.x)*1.5,h:Math.abs(p1.x-p0.x)*1.5,visible:p0.z<1,center:true});
      }
    }
    return out;
  }
  const snapshot=()=>({camera:current.pose,under:current.under,renderMs:timing,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,viewport:{...viewport}});
  return {canvas:renderer.domElement,resize,renderAt,dispose,hotspots,snapshot};
}

import {T} from './geometry.mjs';
import {loadMaterials} from './materials.mjs';
import {architecture} from './architecture.mjs';
import {street} from './street.mjs';
import {createTraffic} from './traffic.mjs';
import {loadTrees} from './vegetation.mjs';
import {dashboardAction} from './dashboard.mjs';
import {createInterior} from './interior.mjs';
import {doorAt, innerDoorDepth, mix, poseAt, smooth, wallX} from './route.mjs';
import {
  loadLighting, updateLightCycle, updateCelestial, skySampling, celestialSampling
} from '../../motion/atlas-vol/scene/lighting.mjs';

const azimuth = -1.73; // The same orbits, rotated to the fictitious street's axis.
const fog = new T.Color();
const keyDusk = new T.Color(0xffc193), keyDay = new T.Color(0xfff0d6);
const keyDawn = new T.Color(0xffb584), keyNight = new T.Color(0x8ea8df);
const skyDusk = new T.Color(0xb9c8de), skyDay = new T.Color(0xd2e2fa);
const skyDawn = new T.Color(0xb6c3e1), skyNight = new T.Color(0x9eafdc);

function addSky(scene,lighting){
  const mat=new T.ShaderMaterial({
    name:'Ciel Atlas à hauteur de rue',side:T.BackSide,depthWrite:false,
    uniforms:lighting,
    vertexShader:`
      varying vec3 worldPosition;
      void main() {
        vec4 world = modelMatrix * vec4(position,1.);
        worldPosition = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
        gl_Position.z = gl_Position.w;
      }
    `,
    fragmentShader:`
      varying vec3 worldPosition;
      ${skySampling}
      ${celestialSampling}
      void main(){
        vec3 ray = normalize(worldPosition - cameraPosition);
        vec3 sky = sampleSky(ray,0.);
        sky += sampleCelestial(ray);
        sky = mix(horizonColor,sky,smoothstep(-.13,.035,ray.y));
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const sky=new T.Mesh(new T.SphereGeometry(166,36,20),mat);
  sky.position.z=-37;
  sky.frustumCulled=false;sky.renderOrder=-100;
  scene.add(sky);
  return sky;
}

function addLights(scene,low){
  const sun=new T.DirectionalLight(0xffd6ad,2.4);
  const center=new T.Vector3(0,2,-12);
  sun.target.position.copy(center);
  sun.castShadow=true;
  sun.shadow.camera.left=-38;
  sun.shadow.camera.right=38;
  sun.shadow.camera.top=35;
  sun.shadow.camera.bottom=-37;
  sun.shadow.camera.near=16;
  sun.shadow.camera.far=129;
  sun.shadow.mapSize.setScalar(low?1024:2048);
  sun.shadow.normalBias=.047;
  sun.shadow.bias=-.00029;
  sun.shadow.radius=2;
  sun.shadow.autoUpdate=false;
  sun.shadow.needsUpdate=true;
  const sky=new T.HemisphereLight(0xc3d0e6,0xaaa08e,1.44);
  const bounce=new T.DirectionalLight(0xb8c5d9,.25);
  bounce.position.set(-7,12,5);
  scene.add(sun,sun.target,sky,bounce);
  return {sun,center,sky,bounce};
}

export async function createStreet({low=false,dashboard,initialProgress=0,chapter}={}) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,
    powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.10;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.info.autoReset=false;
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    throw new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '));
  };
  const scene=new T.Scene();
  scene.background=new T.Color(0x7893a1);
  scene.fog=new T.FogExp2(0x8297a2,.0096);
  const camera=new T.PerspectiveCamera(51,1,.065,172);
  let lighting,m,shops,streetLamps,cars,treesModel,interior,disposed=false;
  const streetGroup=new T.Group();
  streetGroup.name='Rue et vitrines';
  scene.add(streetGroup);
  const seen=new Set();
  const cameraPose=chapter?.poseAt??poseAt;
  const doorPose=chapter?.doorAt??doorAt;
  const shadowInterval=chapter?.shadowInterval??(low?.38:.18);
  const reflectionInterval=chapter?.reflectionInterval??.19;
  const reflectionOnMotion=chapter?.reflectionOnMotion??0;
  function dispose(){
    if(disposed)return;
    disposed=true;
    treesModel?.dispose?.();
    interior?.dispose();
    scene.traverse(o=>{
      if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}
      if(o.isReflector)o.dispose();
      if(o.isLight&&o.shadow)o.shadow.dispose();
      if(o.material?.isShaderMaterial&&!o.isReflector)o.material.dispose();
    });
    seen.clear();
    shops?.disposeBoard();
    cars?.dispose?.();
    m?.dispose();
    lighting?.photographedSky.value.dispose();
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }
  const lights=addLights(scene,low);
  try {
    const resources=await Promise.allSettled([loadLighting(true),loadMaterials(renderer,low),loadTrees(low)]);
    lighting=resources[0].value;m=resources[1].value;treesModel=resources[2].value;
    const failure=resources.find(item=>item.status==='rejected');
    if(failure)throw failure.reason;
    addSky(scene,lighting);
    scene.environment=lighting.photographedSky.value;
    scene.environment.mapping=T.EquirectangularReflectionMapping;
    if(chapter){
      const area=await chapter.build(streetGroup,m,low,treesModel);
      ({shops,lamps:streetLamps}=area);
    }else{
      shops=architecture(streetGroup,m,low,dashboard);
      interior=createInterior(shops.atelierGroup,m,low,shops.enamel);
      streetLamps=street(streetGroup,m,low,treesModel);
      const [traffic,preparation]=await Promise.allSettled([
        createTraffic(streetGroup,m),
        initialProgress>=.65?interior.prepare():null
      ]);
      if(traffic.status==='rejected')throw traffic.reason;
      cars=traffic.value;
      if(preparation.status==='rejected')throw preparation.reason;
      scene.attach(shops.atelierGroup);
    }
  } catch(error){dispose();throw error;}

  let portrait=false, lastShadowClock=-Infinity, lastMirrorClock=-Infinity, lastLight=-Infinity, lastDoorShadow=0;
  let lastMirrorX=0,lastMirrorZ=0,lastMirrorYaw=0, current={},currentProgress=0;
  const dir=new T.Vector3(), previousDir=new T.Vector3(), aim=new T.Vector3();
  const ray=new T.Raycaster(), pointer=new T.Vector2();
  const viewport={width:0,height:0,ratio:0};
  function resize(width,height,ratio){
    if(width<=0||height<=0)return;
    portrait=width/height<.78;
    camera.aspect=width/height;
    camera.fov=portrait?61:51;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width,height,false);
    Object.assign(viewport,{width,height,ratio});
  }

  function evaluateLighting(t,elapsed,progress){
    updateLightCycle(lighting,t);
    updateCelestial(lighting,t,azimuth);
    const {sun,sky,bounce,center}=lights;
    const {x:dark,y:day,z:dawn}=lighting.lightCycle.value;
    const {x:solar,y:lunar}=lighting.celestialVisibility.value;
    const moon=smooth(dark,.12,.80)*lunar;
    dir.copy(lighting.sunDirection.value).lerp(lighting.moonDirection.value,moon);
    dir.y=Math.max(.067,dir.y);dir.normalize();
    if(Math.abs(elapsed-lastShadowClock)>shadowInterval && previousDir.dot(dir)<.999985){
      sun.position.copy(dir).multiplyScalar(73).add(center);
      sun.shadow.needsUpdate=true;
      lastShadowClock=elapsed;
      previousDir.copy(dir);
    }
    const inside=chapter?.insideAt?.(progress)??smooth(progress,.649,.825);
    sun.intensity=mix((1.92+day*.78-dawn*.24)*mix(.22,1,solar),.16+.15*moon,dark)*mix(1,.41,inside);
    sun.color.copy(keyDusk).lerp(keyDay,day).lerp(keyDawn,dawn).lerp(keyNight,dark);
    sun.shadow.intensity=mix(.54,.90,Math.max(solar,moon));
    sky.color.copy(skyDusk).lerp(skyDay,day).lerp(skyDawn,dawn).lerp(skyNight,dark);
    sky.intensity=mix(1.12+.16*day,.36,dark)*mix(1,.58,inside);
    bounce.intensity=mix(.25+.17*day,.095,dark)*mix(1,.35,inside);
    fog.copy(lighting.horizonColor.value);
    scene.fog.color.copy(fog);
    scene.environmentIntensity=mix(.45+.30*day,.065,dark)*mix(1,.55,inside);
    const switched=smooth(dark+.16*(1-day),.10,.79);
    for(const lamp of streetLamps)lamp.intensity=(chapter?.lampPower??46)*switched;
    m.lamp.emissiveIntensity=.04+switched*1.52;
    m.warmGlass.emissiveIntensity=.035+switched*.66;
    m.litCurtain.emissiveIntensity=.035+switched*.53;
    m.lightPool.opacity=switched*.092;
    if(shops.inside)shops.inside.intensity=9+switched*20;
    shops.sign.emissiveIntensity=.095+switched*.12;
    shops.board?.material.color.setScalar(.97-.24*switched);
    shops.light?.(dark,day,switched);
    interior?.light(dark,day);
  }

  function renderAt(progress,lightSeconds,elapsed,preset){
    if(renderer.getContext().isContextLost())throw new Error('Contexte WebGL perdu');
    const p=cameraPose(progress,portrait);
    // Once the camera has crossed the inner door, the street is behind it.
    const streetVisible=Boolean(chapter)||p.x<wallX+innerDoorDepth+.12;
    if(streetGroup.visible!==streetVisible){
      streetGroup.visible=streetVisible;
      lights.sun.shadow.needsUpdate=true;
    }
    if(shops.mirror){
      const visible=streetVisible&&(chapter?.mirrorVisible?.(p)??true);
      if(visible&&!shops.mirror.visible)shops.mirror.userData.refresh=true;
      shops.mirror.visible=visible;
    }
    if(camera.fov!==p.fov){
      camera.fov=p.fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(p.x,p.y,p.z);
    const pitch=Math.cos(p.pitch);
    aim.set(Math.sin(p.yaw)*pitch,Math.sin(p.pitch),-Math.cos(p.yaw)*pitch);
    camera.lookAt(aim.add(camera.position));
    evaluateLighting(lightSeconds,elapsed,progress);
    if(streetVisible)cars?.update(elapsed,lighting,preset);
    shops.update?.(progress);
    interior?.update(progress,performance.now());
    if(shops.door){
      const doorYaw=doorPose(progress);
      shops.door.rotation.y=doorYaw;
      if(Math.abs(doorYaw-lastDoorShadow)>.062||(doorYaw===0&&lastDoorShadow!==0)){
        lights.sun.shadow.needsUpdate=true;
        lastDoorShadow=doorYaw;
      }
    }
    if(shops.mirror?.visible){
      const moved=Math.abs(p.x-lastMirrorX)+Math.abs(p.z-lastMirrorZ)+Math.abs(p.yaw-lastMirrorYaw)*3;
      const timeSinceReflection=Math.abs(elapsed-lastMirrorClock);
      if((moved>.15&&timeSinceReflection>=reflectionOnMotion)||timeSinceReflection>reflectionInterval||Math.abs(lightSeconds-lastLight)>1){
        shops.mirror.userData.refresh=true;
        lastMirrorClock=elapsed;
        lastLight=lightSeconds;lastMirrorX=p.x;lastMirrorZ=p.z;lastMirrorYaw=p.yaw;
      }
    }
    renderer.info.reset();
    if(chapter?.render)chapter.render(renderer,scene,camera,progress);
    else renderer.render(scene,camera);
    current=p;
    currentProgress=progress;
  }

  const hits=[];
  function screenRay(x,y){
    const {left,top,width,height}=renderer.domElement.getBoundingClientRect();
    if(!width||!height)return null;
    pointer.set(2*(x-left)/width-1,1-2*(y-top)/height);
    ray.setFromCamera(pointer,camera);
    return ray;
  }
  function hitProject(x,y){
    const pointerRay=screenRay(x,y);
    return pointerRay?interior?.hit(pointerRay,currentProgress)??null:null;
  }
  function hitDashboard(x,y) {
    if(!shops.board||!current.x||current.x>6.5||!screenRay(x,y))return null;
    hits.length=0;
    ray.intersectObject(shops.board,false,hits);
    return hits[0]?.distance<7?dashboardAction(hits[0].uv,dashboard):null;
  }
  function screenPoint(u,v){
    const p=shops.board.geometry.parameters;
    const ndc=shops.board.localToWorld(new T.Vector3((u-.5)*p.width,(v-.5)*p.height,0)).project(camera);
    return {x:(ndc.x+1)*viewport.width/2,y:(1-ndc.y)*viewport.height/2};
  }
  function projectPoint(id){
    const object=interior?.target(id);
    if(!object)return null;
    const point=object.getWorldPosition(new T.Vector3()).project(camera);
    return {x:(point.x+1)*viewport.width/2,y:(1-point.y)*viewport.height/2};
  }
  const snapshot=()=>({
    camera:current, doorYaw:shops.door?.rotation.y, lighting:lighting.lightCycle.value.toArray(),
    interior:interior?.snapshot(),
    demonstration:shops.snapshot?.(),
    celestial:lighting.celestialVisibility.value.toArray(),
    cars:cars?.count()??0, carsZ:cars?.sample()??[],
    calls:renderer.info.render.calls, triangles:renderer.info.render.triangles,
    textures:renderer.info.memory.textures,
    backend:renderer.getContext().getParameter(renderer.getContext().RENDERER),
    viewport:{...viewport}, quality:low?'réduite':'bureau'
  });
  return {
    canvas:renderer.domElement,resize,renderAt,dispose,hitDashboard,hoverDashboard:shops.hoverBoard,
    hitProject,selectProject:interior?.select,hoverProject:interior?.hover,projectPoint,screenPoint,snapshot
  };
}

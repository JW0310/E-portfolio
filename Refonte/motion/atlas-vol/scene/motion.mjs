import * as T from './vendor/three.module.min.js';
import { buildCity, grandeArche, loadCityData, local } from './city.mjs';
import { celestialSampling, loadLighting, skySampling, updateCelestial, updateLightCycle } from './lighting.mjs';

const WIDTH = 1920, HEIGHT = 1080;
const INTRO = 8.5, STEP = 5.1, TRAVEL = 4.35, DURATION = 46;
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => {const p=clamp(x);return p*p*(3-2*p);};
const mix = (a,b,t) => a+(b-a)*t;
const RED = 0xff302b;

class MinQueue {
  items = [];
  push(item) {
    let index = this.items.length;
    this.items.push(item);
    while(index>0) {
      const parent=(index-1)>>1;
      if(this.items[parent][0]<=item[0])break;
      this.items[index]=this.items[parent];
      index=parent;
    }
    this.items[index]=item;
  }
  pop() {
    const top=this.items[0], tail=this.items.pop();
    if(this.items.length) {
      let index=0;
      for (;;) {
        let child=index*2+1;
        if(child>=this.items.length)break;
        if(child+1<this.items.length&&this.items[child+1][0]<this.items[child][0])child++;
        if(this.items[child][0]>=tail[0])break;
        this.items[index]=this.items[child];
        index=child;
      }
      this.items[index]=tail;
    }
    return top;
  }
}

function connectRoads(lines) {
  const nodes=[], byKey=new Map();
  const node=(x,z,y)=>{
    const key=Math.round(x*.65)+':'+Math.round(z*.65);
    let index=byKey.get(key);
    if(index===undefined){
      index=nodes.length;byKey.set(key,index);
      nodes.push({point:new T.Vector3(x,y,z),links:[]});
    }
    return index;
  };
  for(const {line,height,path} of lines) {
    const ids=line.map(([x,z])=>node(x,z,height));
    for(let i=1;i<ids.length;i++){
      const a=ids[i-1],b=ids[i];
      if(a===b)continue;
      const distance=nodes[a].point.distanceTo(nodes[b].point)*(path?1.09:1);
      nodes[a].links.push([b,distance]); nodes[b].links.push([a,distance]);
    }
  }
  const seen=new Uint8Array(nodes.length);
  let connected=[];
  nodes.forEach((_,seed)=>{
    if(seen[seed])return;
    const group=[seed];seen[seed]=1;
    for(let i=0;i<group.length;i++){
      for(const [next] of nodes[group[i]].links)if(!seen[next]){
        group.push(next);seen[next]=1;
      }
    }
    if(group.length>connected.length)connected=group;
  });
  const closest=point=>{
    let best=Infinity, id=connected[0];
    for(const candidate of connected) {
      const distance=nodes[candidate].point.distanceToSquared(point);
      if(distance<best){best=distance;id=candidate;}
    }
    return id;
  };
  const used=new Set();
  const key=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
  function route(from,to) {
    const cost=new Float64Array(nodes.length).fill(Infinity);
    const parent=new Int32Array(nodes.length).fill(-1);
    const queue=new MinQueue();cost[from]=0;queue.push([0,from]);
    while(queue.items.length){
      const [score,id]=queue.pop();
      if(id===to)break;
      if(score>cost[id])continue;
      for(const [next,distance] of nodes[id].links){
        const value=score+distance*(used.has(key(id,next))?2.1:1);
        if(value<cost[next]){cost[next]=value;parent[next]=id;queue.push([value,next]);}
      }
    }
    if(!Number.isFinite(cost[to]))throw new Error('Étape déconnectée du réseau');
    const ids=[];
    for(let id=to;id!==-1;id=parent[id])ids.unshift(id);
    for(let i=1;i<ids.length;i++)used.add(key(ids[i-1],ids[i]));
    return ids.map(id=>nodes[id].point.clone());
  }
  return {closest,route};
}

function roundedRoad(points) {
  const curve=new T.CurvePath();
  let tail=points[0];
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1], b=points[i], c=points[i+1];
    const radius=Math.min(7,a.distanceTo(b)*.25,b.distanceTo(c)*.25);
    const entry=b.clone().add(a.clone().sub(b).normalize().multiplyScalar(radius));
    const exit=b.clone().add(c.clone().sub(b).normalize().multiplyScalar(radius));
    if(tail.distanceTo(entry)>.01)curve.add(new T.LineCurve3(tail,entry));
    if(entry.distanceTo(exit)>.01)curve.add(new T.QuadraticBezierCurve3(entry,b,exit));
    tail=exit;
  }
  curve.add(new T.LineCurve3(tail,points.at(-1)));
  curve.arcLengthDivisions=1000;
  return curve;
}

function itinerary(scene, roads, relief) {
  const graph=connectRoads(roads);
  const destinations=[
    [[2.23685,48.89253],[2.2287,48.8922],[2.2257,48.8898]],
    // Passions: chemin à l'ouest de la piste bleue du stade Jean-Guimier.
    [[2.22261,48.89002]],
    [[2.2241,48.8960],[2.2285,48.8984],[2.2367,48.89825]],
    [[2.2411,48.9019],[2.2463,48.9006],[2.2502,48.8979]],
    [[2.2527,48.8985],[2.2547,48.8975],[2.2576,48.8947]],
    [[2.2546,48.8937],[2.2560,48.8917],[2.2546,48.8897]],
    [[2.2512,48.8872],[2.2477,48.8854],[2.2460,48.8881]]
  ];
  const centerline=[], legs=[];
  let current=graph.closest(local(...destinations[0][0]));
  for(const [index, waypoints] of destinations.entries()){
    let route=[];
    for(const waypoint of (index===0?waypoints.slice(1):waypoints)){
      const next=graph.closest(local(...waypoint));
      if(next===current)continue;
      const part=graph.route(current,next);
      route.push(...(route.length?part.slice(1):part));
      current=next;
    }
    if(route.length<2)throw new Error('Parcours vide à l’étape '+(index+1));
    centerline.push(...route);
    const curve=roundedRoad(route);
    const length=curve.getLength(), segments=Math.ceil(length/3.4);
    const radial=6;
    const meshes=[
      [2.8,new T.MeshBasicMaterial({color:0xff3e34,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})],
      [4.1,new T.MeshBasicMaterial({color:0x5e161c,transparent:true,opacity:.67,depthTest:false,depthWrite:false,toneMapped:false})],
      [6.2,new T.MeshBasicMaterial({color:0xff3532,transparent:true,opacity:.12,depthTest:false,depthWrite:false,toneMapped:false})]
    ].map(([size,material],i)=>{
      const geo=new T.TubeGeometry(curve,segments,size,radial,false);
      const position=geo.attributes.position;
      for(let p=0;p<position.count;p++){
        position.setY(p,position.getY(p)+relief.heightAt(position.getX(p),position.getZ(p)));
      }
      const mesh=new T.Mesh(geo,material);
      mesh.renderOrder=3-i;
      geo.setDrawRange(0,0);
      scene.add(mesh);
      return mesh;
    });
    legs.push({curve,route,meshes,segments,radial,length});
  }
  const stops=[legs[0].route[0],...legs.map(leg=>leg.route.at(-1))];
  const overview=new T.Box3().setFromPoints(centerline);
  const stopMarkers=stops.map(p=>{
    const group=new T.Group();group.position.copy(p);group.position.y+=relief.heightAt(p.x,p.z)+1.5;
    const disk=new T.Mesh(new T.CircleGeometry(12,36),new T.MeshBasicMaterial({color:0x231624,toneMapped:false,depthTest:false}));
    disk.rotation.x=-Math.PI/2;disk.renderOrder=5;
    const ring=new T.Mesh(new T.RingGeometry(9.4,12.6,40),new T.MeshBasicMaterial({color:RED,toneMapped:false,depthTest:false}));
    ring.rotation.x=-Math.PI/2;ring.renderOrder=6;
    const center=new T.Mesh(new T.CircleGeometry(3.3,28),new T.MeshBasicMaterial({color:0xffc7ba,toneMapped:false,depthTest:false}));
    center.rotation.x=-Math.PI/2;center.renderOrder=7;
    group.add(disk,ring,center);scene.add(group);
    return group;
  });
  const movingDot=new T.Mesh(new T.SphereGeometry(5.5,20,12),
    new T.MeshBasicMaterial({color:0xffa295,toneMapped:false,depthTest:false}));
  movingDot.renderOrder=8;scene.add(movingDot);
  const pulse=new T.Mesh(new T.RingGeometry(14,15.3,56),
    new T.MeshBasicMaterial({color:RED,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
  pulse.rotation.x=-Math.PI/2;pulse.renderOrder=7;scene.add(pulse);
  return {legs,stops,stopMarkers,overview,movingDot,pulse};
}

export async function createAtlasScene({live=false}={}) {
  const scene=new T.Scene();
  const fog=new T.FogExp2(0x667d8b,.00029);
  fog.color.setRGB(.145,.22,.29);
  scene.fog=fog;
  const renderer=new T.WebGLRenderer({
    antialias:true,alpha:false,preserveDrawingBuffer:!live,
    failIfMajorPerformanceCaveat:live,powerPreference:'high-performance'
  });
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  if(live)renderer.debug.onShaderError=(gl,program)=>{
    throw new Error(gl.getProgramInfoLog(program)||'Shader de la scène indisponible');
  };

  // Nothing in the flight approaches the lens; a farther near plane improves
  // depth precision for the thin layers in the satellite view.
  const camera=new T.PerspectiveCamera(37,WIDTH/HEIGHT,45,18000);
  const sun=new T.DirectionalLight(0xffdeb7,2.24);
  sun.position.set(-1550,880,-820);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(live?2048:4096);
  sun.shadow.camera.left=-3250;sun.shadow.camera.right=3250;
  sun.shadow.camera.top=2600;sun.shadow.camera.bottom=-2600;
  sun.shadow.camera.near=live?650:50;sun.shadow.camera.far=live?11300:6500;
  sun.shadow.normalBias=.72;sun.shadow.bias=-.00019;
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
  const bounce=new T.DirectionalLight(0xc3ddff,.52);
  bounce.position.set(1580,1050,1660);
  const hemisphere=new T.HemisphereLight(0xb1ccea,0x837d71,1.52);
  scene.add(sun,bounce,hemisphere);
  const sunsetSun=sun.color.clone(), daySun=new T.Color(0xfff1d6);
  const dawnSun=new T.Color(0xffb58b), nightSun=new T.Color(0x839fde);
  const sunsetSky=hemisphere.color.clone(), daySky=new T.Color(0xcbe3ff), nightSky=new T.Color(0x90a8d9);

  let lighting,data;
  try {
    [lighting,data]=await Promise.all([loadLighting(live),loadCityData(live)]);
  } catch (error) {
    releaseRenderer();
    throw error;
  }
  const sky=new T.Mesh(new T.SphereGeometry(8500,32,20),new T.ShaderMaterial({
    defines:live?{ATLAS_LIVE:1}:{},
    uniforms:lighting,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;void main(){
      ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
      varying vec3 ray;
      ${skySampling}
      ${celestialSampling}
      void main(){
        vec3 d=normalize(ray);
        vec3 color=sampleSky(d,0.);
        #ifndef ATLAS_LIVE
          color=mix(horizonColor,color,smoothstep(-.024,.043,d.y));
        #else
          vec3 celestial=sampleCelestial(d);
          color+=celestial;
        #endif
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #ifdef ATLAS_LIVE
          // Three.js applies the city's fog after tone mapping.
          float disc=smoothstep(.007,.22,max(celestial.r,max(celestial.g,celestial.b)));
          gl_FragColor.rgb=mix(horizonColor,gl_FragColor.rgb,max(disc,smoothstep(0.,.091,d.y)));
        #endif
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  scene.add(sky);

  const city=buildCity(scene,lighting,data,{live});
  data=null;
  const course=itinerary(scene,city.roadGraph,city.relief);
  const openingAim=local(2.2410,48.8913,104);
  const openingYaw=1.10,openingElevation=.006,openingDistance=1680;
  const openingOffset=Math.cos(openingElevation)*openingDistance;
  const arch=local(...grandeArche);
  const archAzimuth=Math.atan2(arch.x-openingAim.x-Math.sin(openingYaw)*openingOffset,
    arch.z-openingAim.z-Math.cos(openingYaw)*openingOffset);
  const shadowDirection=new T.Vector3(),lastShadowDirection=new T.Vector3();
  if(live)city.waterUniforms.keyDirection.value=shadowDirection;
  const panorama=course.overview.getCenter(new T.Vector3());panorama.y=0;panorama.x+=125;
  const routeBounds=course.overview.getSize(new T.Vector3());
  const panoramaHeight=(Math.max(routeBounds.z/2,routeBounds.x*HEIGHT/WIDTH/2)*1.075+100)/Math.tan(22.5*Math.PI/180);
  const poseHeights=[1690,1750,1630,1760,1830,1700,1870,1900];

  let lastStoryTime;
  let lastFov=37;
  let lastReflection=-Infinity;

  function resize(width,height,pixelRatio) {
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    frameCamera(lastFov);
    lastStoryTime=undefined;
  }

  function frameCamera(fov) {
    lastFov=fov;
    // Match the centre crop of the 16:9 reference film on wider screens.
    const crop=Math.min(1,(WIDTH/HEIGHT)/camera.aspect);
    camera.fov=2*Math.atan(crop*Math.tan(fov*Math.PI/360))*180/Math.PI;
    camera.updateProjectionMatrix();
  }

  function look(target,yaw,elevation,distance,fov){
    const sine=Math.sin(elevation), cosine=Math.cos(elevation);
    camera.position.copy(target).add(new T.Vector3(
      Math.sin(yaw)*cosine*distance,sine*distance,Math.cos(yaw)*cosine*distance));
    camera.up.set(-Math.sin(yaw)*sine,cosine,-Math.cos(yaw)*sine);
    camera.lookAt(target);frameCamera(fov);
    sky.position.copy(camera.position);
  }

  function setStoryTime(t) {
    const flight=smooth((t-.55)/(INTRO-.55));
    const phase=Math.max(0,t-INTRO);
    const stage=Math.min(7,Math.floor(phase/STEP));
    const age=phase-stage*STEP;
    const leg=course.legs[stage];
    const travel=leg?smooth((age-.42)/TRAVEL):0;
    const end=smooth((t-(INTRO+7*STEP))/(DURATION-(INTRO+7*STEP)));
    const current=course.stops[stage];
    const next=course.stops[Math.min(7,stage+1)];
    if(t<INTRO){
      const aim=openingAim.clone().lerp(course.stops[0].clone().setY(0),flight);
      look(aim,mix(openingYaw,0,flight),mix(openingElevation,Math.PI/2,flight),
        mix(openingDistance,poseHeights[0],flight),mix(30.8,45,flight));
    }else{
      const aim=current.clone().lerp(next,travel);
      if(leg)aim.lerp(leg.curve.getPointAt(travel),.67*Math.sin(Math.PI*travel)**2);
      aim.setY(0).lerp(panorama,end);
      const height=mix(poseHeights[stage],poseHeights[Math.min(7,stage+1)],travel);
      look(aim,0,Math.PI/2,mix(height,panoramaHeight,end),45);
    }
    fog.density=mix(.00030,.000024,flight);
    renderer.toneMappingExposure=mix(.99,1.19,flight);
    lighting.skylineWeight.value=1-smooth((flight-.16)/.66);
    city.waterUniforms.haze.value=fog.density;
    city.updateBanks();
    course.legs.forEach((item,i)=>{
      const fraction=t<INTRO?0:i<stage?1:i===stage?travel:0;
      const count=Math.floor(item.segments*fraction)*item.radial*6;
      item.meshes.forEach(mesh=>mesh.geometry.setDrawRange(0,count));
    });
    course.stopMarkers.forEach((marker,i)=>{
      const open = smooth((t-(INTRO-.55+i*STEP))/.62);
      marker.visible=open>0;
      marker.scale.setScalar((.55+.45*open)*(1+.43*end));
    });
    const pulseAge=t-(INTRO-.55+stage*STEP);
    const ringProgress=clamp(pulseAge/1.6);
    course.pulse.visible=pulseAge>=0&&ringProgress<1;
    course.pulse.position.copy(current).add(new T.Vector3(0,2+city.relief.heightAt(current.x,current.z),0));
    course.pulse.scale.setScalar(1+2.1*smooth(ringProgress));
    course.pulse.material.opacity=.62*(1-ringProgress);
    course.movingDot.visible=t>=INTRO&&Boolean(leg)&&travel>.001&&travel<.999;
    if(leg){
      const p=leg.curve.getPointAt(travel);
      course.movingDot.position.set(p.x,p.y+1.4+city.relief.heightAt(p.x,p.z),p.z);
    }
  }

  // Free camera for the street-level dive: the itinerary stays at the end of the
  // opening flight while the caller drives position, heading and field of view.
  const POSE=-1;
  function placePose({x,y,z,yaw,pitch,fov,near=12}) {
    const tilt=Math.max(-1.55,Math.min(1.5,pitch)), flat=Math.cos(tilt);
    camera.position.set(x,y,z);
    camera.up.set(0,1,0);
    camera.lookAt(x+Math.sin(yaw)*flat,y+Math.sin(tilt),z-Math.cos(yaw)*flat);
    if(camera.near!==near){camera.near=near;}
    frameCamera(fov);
    sky.position.copy(camera.position);
  }

  function renderAt(seconds,ambientSeconds=0,pose) {
    if(renderer.getContext().isContextLost())throw new Error('Contexte WebGL perdu');
    const t=Math.max(0,Math.min(DURATION,Number(seconds)||0));
    let storyChanged;
    if(pose) {
      if(lastStoryTime!==POSE){setStoryTime(INTRO);lastStoryTime=POSE;}
      placePose(pose);
      storyChanged=true;
    } else {
      storyChanged=t!==lastStoryTime;
      if(storyChanged) {
        if(camera.near!==45){camera.near=45;camera.updateProjectionMatrix();}
        setStoryTime(t);
        lastStoryTime=t;
      }
    }
    const skyline=lighting.skylineWeight.value;
    const clock=live?ambientSeconds:t;
    if(live){
      updateLightCycle(lighting,clock);
      updateCelestial(lighting,clock,archAzimuth);
      const {x:night,y:day,z:dawn}=lighting.lightCycle.value;
      const lunarWeight=smooth((night-.14)/.72);
      const {x:solarDisc,y:lunarDisc}=lighting.celestialVisibility.value;
      const lunarLight=lunarDisc*lunarWeight;
      const keyVisibility=solarDisc*(1-lunarWeight)+lunarLight;
      if(keyVisibility>.002||lastShadowDirection.lengthSq()===0){
        shadowDirection.copy(lighting.sunDirection.value)
          .lerp(lighting.moonDirection.value,keyVisibility>0?lunarLight/keyVisibility:0);
        shadowDirection.y=Math.max(.058,shadowDirection.y);
        shadowDirection.normalize();
      }
      // Refresh the depth map only after the source has crossed a visible angle.
      if(lastShadowDirection.dot(shadowDirection)<.999984){
        lastShadowDirection.copy(shadowDirection);
        sun.position.copy(shadowDirection).multiplyScalar(6000);
        sun.shadow.needsUpdate=true;
      }
      sun.shadow.intensity=mix(.05,1,keyVisibility)*mix(1,.64,lunarWeight);
      city.waterUniforms.keyStrength.value=keyVisibility;
      // Leave the aerial photograph enough ambient light to read the itinerary.
      const darkness=night*mix(.73,1,skyline);
      const directSun=(2.24+.68*day-.42*dawn)*mix(.24,1,solarDisc);
      sun.intensity=mix(directSun,.15,darkness);
      sun.color.copy(sunsetSun).lerp(daySun,day).lerp(dawnSun,dawn).lerp(nightSun,night);
      bounce.intensity=mix(.52+.13*day,.19,darkness);
      hemisphere.intensity=mix(1.52+.24*day-.20*dawn,.56,darkness);
      hemisphere.color.copy(sunsetSky).lerp(daySky,day).lerp(nightSky,night);
      fog.color.copy(lighting.horizonColor.value);
    }
    // Both ends of the boat's 400-second route are outside the skyline frame.
    const boatTime=live?((clock+205)%400)-205:clock;
    city.waterUniforms.clock.value=clock;
    city.updateBarge(boatTime);
    city.animateTraffic(clock,lighting.lightCycle.value.x);
    lighting.windowClock.value=ambientSeconds;
    lighting.windowLife.value=live?smooth(ambientSeconds/4):0;
    // Refresh the lighting in the mirror at a lower cadence when the camera is still.
    const reflect=!live||storyChanged||Math.abs(clock-lastReflection)>=.17;
    city.refreshReflection(reflect);
    if(reflect)lastReflection=clock;
    renderer.render(scene,camera);
  }

  function dispose() {
    scene.traverse(object=>{
      object.geometry?.dispose();
      object.dispose?.();
      if(!object.isReflector)object.material?.dispose();
    });
    sun.shadow.dispose();
    city.textures.forEach(texture=>texture.dispose());
    lighting.photographedSky.value.dispose();
    releaseRenderer();
  }

  function releaseRenderer() {
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }

  return {
    canvas:renderer.domElement,resize,renderAt,dispose,
    info:{
      buildings:city.buildingCount,
      legs:course.legs.map(leg=>Math.round(leg.length)),
      bounds:course.overview.getSize(new T.Vector3()).toArray(),
      stops:course.stops.map(point=>point.toArray()),
      introSeconds:INTRO
    }
  };
}

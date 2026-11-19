import {T} from '../projets/geometry.mjs';
import {mix, smooth} from '../projets/route.mjs';
import {chapter as accueil} from '../accueil/workshop.mjs';
import {poseAt} from '../accueil/route.mjs';

// The street turns into a stack of tracing sheets. A wave travels from the far
// end of the street towards the walker, then recedes before the atelier door.
export const calqueAt = p => smooth(p,.02,.19)*(1-smooth(p,.285,.372));
const FAR = 172, SKY = 95;
export const waveAt = p => mix(105,1.1,calqueAt(p));

const vertex = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const fragment = `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uNear, uFar, uWave, uTime;
varying vec2 vUv;
float lin(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
float zAt(vec2 uv){return lin(texture2D(tDepth,uv).x);}
float lum(vec2 uv){return log(1.+4.*dot(texture2D(tColor,uv).rgb,vec3(.299,.587,.114)));}
void main(){
  vec3 col=texture2D(tColor,vUv).rgb;
  float raw=texture2D(tDepth,vUv).x;
  float z=raw>.99995?95.:zAt(vUv);
  vec2 px=1./uRes;
  vec2 ex=vec2(px.x,0.), ey=vec2(0.,px.y);
  float zs=max(z,.6);
  float de=(abs(zAt(vUv-ex)-z)+abs(zAt(vUv+ex)-z)+abs(zAt(vUv-ey)-z)+abs(zAt(vUv+ey)-z))/zs;
  float depthEdge=smoothstep(.05,.22,de);
  float L=lum(vUv);
  float le=abs(lum(vUv-ex)-L)+abs(lum(vUv+ex)-L)+abs(lum(vUv-ey)-L)+abs(lum(vUv+ey)-L);
  float ink=max(depthEdge,smoothstep(.05,.28,le)*.8);

  float oct=log2(zs)*1.25;
  float band=floor(oct), fb=fract(oct);
  // each depth band reads as one sheet: darker rim on its near edge, soft shadow behind it
  float rim=smoothstep(.05,0.,fb);
  float shade=smoothstep(.0,.35,fb)*.07;
  vec3 cream=vec3(1.38,1.24,1.0), blue=vec3(1.1,1.27,1.42);
  vec3 paper=mix(cream,blue,clamp((band-1.)/6.,0.,1.));
  vec3 grid=vec3(0.);
  vec2 g=abs(fract(gl_FragCoord.xy/56.)-.5);
  float line=1.-smoothstep(.0,.02,min(g.x,g.y)-.48+.02);
  paper*=1.-.045*line;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  paper*=.985+.03*grain;
  vec3 inkColor=vec3(.035,.075,.105);
  float Lin=dot(col,vec3(.299,.587,.114));
  float dark=1.-smoothstep(.03,.5,Lin);
  vec2 hp=gl_FragCoord.xy;
  float hatch=abs(fract((hp.x+hp.y)/5.5)-.5);
  float isSky=step(.99995,raw);
  float hatchInk=(1.-smoothstep(.0,.14+.2*dark,hatch))*smoothstep(.3,.7,dark)*.55*(1.-isSky);
  float brickLines=abs(fract(Lin*14.)-.5);
  vec3 wash=mix(vec3(1.),clamp(col*2.6,vec3(.30),vec3(1.4)),.78);
  wash=mix(wash,vec3(.84,.93,1.0),isSky);
  vec3 sheetTone=mix(paper,paper*vec3(.86,.93,1.0),clamp((band-2.)/5.,0.,1.));
  vec3 drawing=mix(sheetTone*wash*(1.-shade),inkColor,clamp(ink*.95+rim*.55+hatchInk,0.,1.));

  float soft=max(2.2,uWave*.11);
  float calque=smoothstep(uWave-soft,uWave+soft,z);
  float front=exp(-pow((z-uWave)/(soft*.05+.04),2.));
  float route=smoothstep(.55,1.1,col.r-max(col.g,col.b)*2.2);
  drawing=mix(drawing,mix(vec3(1.5,1.42,1.28),vec3(1.2,1.36,1.5),smoothstep(1.,0.,vUv.y)),isSky*.85);
  vec3 outc=mix(col,drawing,calque*(1.-route));
  outc+=vec3(1.2,.03,.02)*front*1.1*step(.5,uWave-1.2)*(1.-calque*.4);
  gl_FragColor=vec4(outc,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function ribbon(parent) {
  const points=[];
  for(let p=0;p<=.383;p+=.004){
    const {x,z}=poseAt(p,false);
    points.push([x,z]);
  }
  const positions=[], width=.095;
  for(let i=0;i<points.length;i++){
    const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)];
    let dx=b[0]-a[0], dz=b[1]-a[1];
    const len=Math.hypot(dx,dz)||1;
    dx/=len; dz/=len;
    const [x,z]=points[i];
    positions.push(x-dz*width,.14,z+dx*width, x+dz*width,.14,z-dx*width);
  }
  const index=[];
  for(let i=0;i<points.length-1;i++){
    const k=i*2;
    index.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(index);
  const material=new T.MeshBasicMaterial({color:new T.Color(1.15,.02,.015),toneMapped:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new T.Mesh(geo,material);
  mesh.name='Itinéraire rouge';
  mesh.frustumCulled=false;
  mesh.renderOrder=2;
  parent.add(mesh);
  return {mesh,count:index.length};
}

function createPost(){
  let target;
  const size=new T.Vector2();
  const quadScene=new T.Scene();
  const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({
    uniforms:{tColor:{value:null},tDepth:{value:null},uRes:{value:new T.Vector2(1,1)},
      uNear:{value:.065},uFar:{value:FAR},uWave:{value:FAR},uTime:{value:0}},
    vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;
  quadScene.add(quad);
  function ensure(renderer){
    renderer.getDrawingBufferSize(size);
    if(target&&target.width===size.x&&target.height===size.y)return;
    target?.dispose();
    target?.depthTexture?.dispose();
    target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:4});
    target.depthTexture=new T.DepthTexture(size.x,size.y,T.FloatType);
    material.uniforms.tColor.value=target.texture;
    material.uniforms.tDepth.value=target.depthTexture;
    material.uniforms.uRes.value.set(size.x,size.y);
  }
  return {
    render(renderer,scene,camera,wave){
      ensure(renderer);
      material.uniforms.uNear.value=camera.near;
      material.uniforms.uFar.value=camera.far;
      material.uniforms.uWave.value=wave;
      material.uniforms.uTime.value=performance.now()/1000;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(quadScene,quadCamera);
    },
    dispose(){target?.dispose();target?.depthTexture?.dispose();material.dispose();quad.geometry.dispose();}
  };
}

export function createCalqueChapter(){
  const post=createPost();
  let route;
  return {
    ...accueil,
    build:async(parent,m,low,trees)=>{
      const area=await accueil.build(parent,m,low,trees);
      route=ribbon(parent);
      return area;
    },
    render(renderer,scene,camera,p){
      if(route){
        const reach=Math.min(1,(p+.17)/.383);
        route.mesh.geometry.setDrawRange(0,Math.max(0,Math.floor(reach*route.count/6)*6));
        route.mesh.visible=p<.372;
      }
      if(calqueAt(p)<.003)renderer.render(scene,camera);
      else post.render(renderer,scene,camera,waveAt(p));
    },
    dispose:()=>post.dispose()
  };
}

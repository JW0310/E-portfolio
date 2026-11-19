import * as T from './vendor/three.module.min.js';
import {RGBELoader} from './vendor/RGBELoader.mjs';

export const skySampling=`
uniform sampler2D photographedSky;
uniform float skylineWeight;
uniform vec3 lightCycle;
uniform vec3 horizonColor;
uniform float liveSky;
vec3 sampleSky(vec3 ray, float lod){
  vec3 d=normalize(ray);
  // The sun in the source is at u=.599976 and an elevation of 6 degrees.
  vec2 uv=vec2(fract(atan(d.z,d.x)*.1591549431+.5+.5187),asin(clamp(d.y,-1.,1.))*.3183098862+.5);
  vec3 raw=texture2D(photographedSky,uv,lod).rgb;
  vec3 radiance=raw*.089*vec3(.80,.94,1.16);
  float luma=dot(radiance,vec3(.2126,.7152,.0722));
  radiance=min(mix(radiance,vec3(luma),.32),vec3(28.));
  if(liveSky>.5){
    // Suppress the HDR sun so the animated disc is the only bright source.
    float bakedSun=smoothstep(.993,.9996,dot(d,normalize(vec3(-.868,.105,-.483))));
    radiance/=1.+bakedSun*2.1*max(radiance.r,max(radiance.g,radiance.b));
  }
  float night=lightCycle.x, day=lightCycle.y, dawn=lightCycle.z;
  if(night+day+dawn>.0001){
    // Keep the photographed clouds while suppressing the sunset's fixed sun.
    float peak=max(radiance.r,max(radiance.g,radiance.b));
    radiance/=1.+1.5*peak*max(night,max(day,dawn));
    float altitude=smoothstep(-.02,.55,d.y);
    float cloud=smoothstep(.08,.54,luma);
    vec3 daylight=mix(vec3(.55,.75,.95),vec3(.17,.40,.78),altitude);
    daylight=mix(daylight,vec3(.92,.96,1.04),cloud*.73);
    vec3 morning=mix(vec3(.40,.17,.105),vec3(.12,.23,.45),altitude);
    morning=mix(morning,vec3(.64,.31,.18),cloud*(1.-altitude)*.62);
    vec3 midnight=mix(vec3(.013,.022,.048),vec3(.0025,.005,.016),altitude);
    midnight+=vec3(.013,.015,.024)*cloud*(1.-.70*altitude);
    radiance=mix(mix(mix(radiance,daylight,day),morning,dawn),midnight,night);
  }
  return radiance;
}
`;

export const celestialSampling=`
uniform vec3 sunDirection,moonDirection;
uniform vec2 celestialVisibility;
vec3 sampleCelestial(vec3 ray){
  vec3 color=vec3(0.);
  if(celestialVisibility.x>.001){
    float separation=length(ray-sunDirection);
    float disc=1.-smoothstep(.010,.0115,separation);
    float halo=exp(-separation*separation/.0032)*.28+exp(-separation*separation/.00027)*.33;
    vec3 tint=mix(vec3(1.,.46,.17),vec3(1.,.85,.62),lightCycle.y);
    color+=tint*(disc*7.+halo)*celestialVisibility.x;
  }
  if(celestialVisibility.y>.001){
    float separation=length(ray-moonDirection);
    float disc=1.-smoothstep(.009,.0105,separation);
    float halo=exp(-separation*separation/.00085)*.045;
    if(disc>0.){
      vec3 right=normalize(cross(vec3(0.,1.,0.),moonDirection));
      vec3 up=cross(moonDirection,right);
      vec2 uv=vec2(dot(ray,right),dot(ray,up))/.010;
      float maria=exp(-dot(uv-vec2(-.27,.25),uv-vec2(-.27,.25))*8.);
      maria+=.66*exp(-dot(uv-vec2(.33,-.18),uv-vec2(.33,-.18))*12.);
      disc*=.76-.33*maria+.12*sqrt(max(0.,1.-dot(uv,uv)));
    }
    color+=vec3(.72,.82,1.)*(disc+halo)*celestialVisibility.y;
  }
  return color;
}
`;

// The preview opens in the same evening light as the film poster.
const cycleSeconds=120;
// Second, darkness, daylight, dawn, and share of potential traffic departures.
const phases=[
  [0,0,0,0,.84],       // Sunset
  [10,.34,0,0,.60],   // Blue hour
  [32,1,0,0,.18],     // Night
  [52,1,0,0,.23],
  [64,.63,0,.45,.48], // First light
  [74,0,.18,.85,.83], // Dawn
  [87,0,1,0,.98],     // Day
  [105,0,.82,0,.85],
  [cycleSeconds,0,0,0,.84]
];

const sunsetHaze=new T.Color().setRGB(.145,.22,.29);
const dayHaze=new T.Color().setRGB(.43,.59,.74);
const dawnHaze=new T.Color().setRGB(.32,.20,.24);
const nightHaze=new T.Color().setRGB(.012,.020,.039);

function cycleTime(seconds){
  return ((seconds%cycleSeconds)+cycleSeconds)%cycleSeconds;
}

function sampleCycle(seconds){
  const time=cycleTime(seconds);
  const index=phases.findIndex(([end])=>end>time);
  const from=phases[index-1],to=phases[index];
  const progress=(time-from[0])/(to[0]-from[0]);
  const eased=progress*progress*(3-2*progress);
  return [from,to,eased];
}

function orbit(direction,seconds,risetime,duration,archAzimuth,height,arc,curve=1){
  const elapsed=cycleTime(seconds-risetime);
  const progress=Math.min(1,elapsed/duration);
  const elevation=Math.pow(Math.sin(Math.PI*progress),curve)*height-.029;
  const returnUnderHorizon=T.MathUtils.smoothstep(elapsed,duration,cycleSeconds);
  const azimuth=archAzimuth-.008+(Math.pow(progress,1.36)-returnUnderHorizon)*arc;
  direction.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation));
  return T.MathUtils.smoothstep(elevation,-.015,.019);
}

export function updateCelestial(lighting,seconds,archAzimuth){
  const elapsed=cycleTime(seconds-73);
  const dayProgress=Math.min(1,elapsed/52);
  const elevation=Math.pow(Math.sin(Math.PI*dayProgress),1.22)*.60-.029;
  const daylightArc=T.MathUtils.smoothstep(dayProgress,0,1);
  const hiddenArc=T.MathUtils.smoothstep(elapsed,52,cycleSeconds);
  const azimuth=archAzimuth-.008-Math.PI*(daylightArc+hiddenArc);
  lighting.sunDirection.value.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),
    Math.cos(azimuth)*Math.cos(elevation));
  const sun=T.MathUtils.smoothstep(elevation,-.015,.019);
  const moon=orbit(lighting.moonDirection.value,seconds,13,58,archAzimuth,.30,.74);
  lighting.celestialVisibility.value.set(sun,moon);
}

export function trafficDensityAt(seconds){
  const [from,to,eased]=sampleCycle(seconds);
  return T.MathUtils.lerp(from[4],to[4],eased);
}

export function updateLightCycle(lighting,seconds){
  const [from,to,eased]=sampleCycle(seconds);
  const night=T.MathUtils.lerp(from[1],to[1],eased);
  const day=T.MathUtils.lerp(from[2],to[2],eased);
  const dawn=T.MathUtils.lerp(from[3],to[3],eased);
  lighting.lightCycle.value.set(night,day,dawn);
  lighting.horizonColor.value.copy(sunsetHaze).lerp(dayHaze,day).lerp(dawnHaze,dawn).lerp(nightHaze,night);
}

export async function loadLighting(live=false){
  const sky=live?'qwantani_sunset_puresky_2k.hdr':'qwantani_sunset_puresky_4k.bin';
  const url=new URL('data/sky/'+sky,import.meta.url);
  const texture=await new RGBELoader().loadAsync(url.href);
  texture.wrapS=T.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;
  return {
    photographedSky:{value:texture},skylineWeight:{value:1},windowClock:{value:0},windowLife:{value:0},
    lightCycle:{value:new T.Vector3()},horizonColor:{value:sunsetHaze.clone()},liveSky:{value:Number(live)},
    sunDirection:{value:new T.Vector3()},moonDirection:{value:new T.Vector3()},celestialVisibility:{value:new T.Vector2()}
  };
}

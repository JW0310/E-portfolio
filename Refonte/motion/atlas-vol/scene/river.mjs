import * as T from './vendor/three.module.min.js';

export function createRiverMask(polygons, bounds) {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 2832;
  const context = canvas.getContext('2d', { alpha: false });
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  for (const rings of polygons) {
    context.beginPath();
    for (const ring of rings) {
      ring.forEach(([x, z], index) => {
        const u = (x - bounds.x) * bounds.z * canvas.width;
        const v = (z - bounds.y) * bounds.w * canvas.height;
        if (index === 0) context.moveTo(u, v);
        else context.lineTo(u, v);
      });
      context.closePath();
    }
    context.fill('evenodd');
  }
  const texture = new T.CanvasTexture(canvas);
  texture.minFilter = T.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export const riverFragment = `
  uniform float clock,riverLevel,skylineWeight,haze;
  uniform vec3 lightCycle,horizonColor;
  uniform vec3 keyDirection;
  uniform float keyStrength;
  uniform sampler2D tDiffuse,aerialPhoto;
  uniform vec4 aerialBounds;
  uniform vec2 boatPosition,boatDirection;
  varying vec3 p;
  varying vec4 mirrorUV;

  vec2 waveSlope(vec2 point,vec2 direction,float period,float speed,float steepness) {
    float phase=dot(point,direction)*(6.2831853/period)-clock*speed;
    phase+=5.1*noise21(point*.074+direction*31.);
    phase+=2.4*noise21(point*.19-direction*18.-clock*.055);
    float pixelSpan=length(fwidth(point))/period;
    return direction*cos(phase)*steepness*(1.-smoothstep(.28,1.10,pixelSpan));
  }
  vec3 reflectCity(vec2 uv,vec2 displacement) {
    vec2 ripple=uv+displacement;
    vec3 reflected=texture2D(tDiffuse,ripple).rgb*.48;
    reflected+=texture2D(tDiffuse,ripple+vec2(.0018,.0011)).rgb*.26;
    reflected+=texture2D(tDiffuse,ripple-vec2(.0018,.0011)).rgb*.26;
    return reflected/(vec3(1.)+reflected*.55);
  }
  float boatWake(vec2 point) {
    vec2 offset=point-boatPosition;
    float along=-dot(offset,boatDirection)-15.;
    float across=abs(dot(offset,vec2(-boatDirection.y,boatDirection.x)));
    float band=abs(across-(2.+along*.22));
    float crest=exp(-band*band*.65)*(.62+.38*cos(along*1.8-clock*2.4));
    float trail=exp(-across*across/(2.8+.12*max(0.,along)));
    return (crest+.48*trail)*smoothstep(0.,6.,along)*(1.-smoothstep(19.,76.,along));
  }
  void main() {
    vec3 toCamera=cameraPosition-p;
    vec3 view=normalize(toCamera);
    vec2 point=p.xz;
    vec2 slope=waveSlope(point,vec2(.62,-.785),14.7,.74,.040);
    slope+=waveSlope(point,vec2(.91,-.415),6.6,1.11,.036);
    slope+=waveSlope(point,vec2(-.38,.925),3.65,1.46,.030);
    slope+=waveSlope(point,vec2(.77,.638),1.8,2.2,.022);
    slope+=waveSlope(point,vec2(.29,-.957),.94,3.27,.017);
    vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
    float cosine=clamp(dot(view,normal),0.,1.);
    float fresnel=.025+.975*pow(1.-cosine,5.);
    vec3 halfVector=normalize(view+keyDirection);
    float sparkle=pow(max(dot(normal,halfVector),0.),265.);
    float broadLight=pow(max(dot(normal,halfVector),0.),45.);
    float night=lightCycle.x;
    vec3 waterColor=vec3(.028,.052,.050)*(1.+.12*noise21(point*.024));
    waterColor+=mix(vec3(.23,.125,.062),vec3(.15,.24,.41),night)*broadLight*fresnel*.53*keyStrength;
    waterColor+=mix(vec3(.39,.255,.12),vec3(.31,.42,.64),night)*sparkle*fresnel*keyStrength;
    waterColor*=mix(vec3(1.),vec3(.18,.28,.46),night);
    float river=1.-smoothstep(1.3,2.6,abs(p.y-riverLevel));
    if(skylineWeight>.0001&&river>.001&&mirrorUV.w>0.){
      vec2 uv=mirrorUV.xy/mirrorUV.w;
      float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
      vec3 reflection=reflectCity(uv,vec2(slope.x*.105,slope.y*.058));
      float blend=(.11+.79*fresnel)*skylineWeight*river*smoothstep(.003,.038,edge);
      waterColor=mix(waterColor,reflection*vec3(.73,.86,.91),blend);
    }
    vec2 photoUV=(point-aerialBounds.xy)*aerialBounds.zw;
    vec2 edgeMeters=min(photoUV,1.-photoUV)/aerialBounds.zw;
    float coverage=smoothstep(0.,135.,min(edgeMeters.x,edgeMeters.y));
    float overhead=smoothstep(.27,.82,view.y);
    vec3 photo=texture2D(aerialPhoto,vec2(photoUV.x,1.-photoUV.y)).rgb;
    float luma=dot(photo,vec3(.2126,.7152,.0722));
    // Use the registered aerial image at the top of the flight, including
    // bank shadows and boats, with the same colour grading as the terrain.
    photo=mix(photo,vec3(luma),.18)*vec3(.78,.89,.99);
    photo*=mix(vec3(1.),vec3(.45,.54,.69),night);
    float aerialMix=coverage*overhead*.965;
    waterColor=mix(waterColor,photo,aerialMix);
    float wake=boatWake(point)*river;
    waterColor+=vec3(.105,.129,.128)*wake*mix(.85,.39,overhead)*(1.-.68*night);
    float aerial=haze*length(toCamera);
    waterColor=mix(waterColor,horizonColor,(1.-exp(-aerial*aerial))*skylineWeight);
    gl_FragColor=vec4(waterColor,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

import * as T from './vendor/three.module.min.js';
import {loadReality} from './reality.mjs';
import {skySampling,trafficDensityAt} from './lighting.mjs';
import {bridgeTraffic} from './traffic.mjs';
import {Reflector} from './vendor/Reflector.mjs';
import {createRiverMask, riverFragment} from './river.mjs';

const radius = 6378137;
const lat0 = 48.8901;
const lon0 = 2.2455;
const factor = Math.cos(lat0 * Math.PI / 180);
const origin = [radius * lon0 * Math.PI / 180, radius * Math.asinh(Math.tan(lat0 * Math.PI / 180))];
const rng = (i) => {
  const v = Math.sin(i * 127.1 + 39.2) * 43758.5453;
  return v - Math.floor(v);
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const coords = ([x, y]) => [(x - origin[0]) * factor, (origin[1] - y) * factor];
export const local = (longitude, latitude, altitude = 0) => {
  const [x, z] = coords([radius * longitude * Math.PI / 180, radius * Math.asinh(Math.tan(latitude * Math.PI / 180))]);
  return new T.Vector3(x, altitude, z);
};

export const grandeArche = [2.23639,48.89251];

class Batch {
  positions = [];
  colors = [];
  uvs = [];

  triangle(a, b, c, color, uvs = [[0,0],[0,0],[0,0]]) {
    [a,b,c].forEach((point, i) => {
      this.positions.push(...point);
      this.colors.push(color.r, color.g, color.b);
      this.uvs.push(...uvs[i]);
    });
  }

  quad(a, b, c, d, color, uvs = [[0,0],[1,0],[1,1],[0,1]]) {
    this.triangle(a,b,c,color,[uvs[0],uvs[1],uvs[2]]);
    this.triangle(a,c,d,color,[uvs[0],uvs[2],uvs[3]]);
  }

  mesh(material, name) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2));
    geometry.computeVertexNormals();
    const result = new T.Mesh(geometry, material);
    result.name = name;
    result.receiveShadow = true;
    return result;
  }
}

const palette = hexes => hexes.map(hex => new T.Color(hex));
const stone = palette([0xb2a294,0xa89f94,0xc4b7a3,0x929695,0xcac1b2,0x988d82,0xb4b5ac]);
const glazing = palette([0x637d8e,0x5d7389,0x8b9ca8,0x718d9b,0x536778,0x77858d]);
const roofs = palette([0x858c8f,0x8b8783,0x777d81,0x9a9690,0x797477,0xaba69c,0x937c6d]);
const green = palette([0x374e39,0x42583e,0x4e6540,0x5c6446,0x394b3c,0x58684c]);

const hashGLSL = `
float hash21(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise21(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
}
`;

function surfaceMaterial(type, photo=null, amount=0, lighting=null) {
  const mat = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
  mat.onBeforeCompile = shader => {
    const varyings='varying vec2 vCityUv; varying vec3 vCityPosition; varying vec3 vCityNormal;\n';
    shader.vertexShader = varyings + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvCityUv = uv; vCityPosition = position; vCityNormal = normal;');
    shader.fragmentShader = varyings+hashGLSL+shader.fragmentShader;
    if (type === 'wall') {
      Object.assign(shader.uniforms,lighting);
      shader.fragmentShader = `
        ${skySampling}
        uniform float windowClock,windowLife;
        float integralPane(float p,float a,float b){return floor(p)*(b-a)+clamp(fract(p)-a,0.,b-a);}
        float filteredPane(float p,float w,float a,float b){
          return (integralPane(p+w*.5,a,b)-integralPane(p-w*.5,a,b))/w;
        }
      ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        vec2 uv=vCityUv;
        vec2 aa=max(fwidth(uv),vec2(.002));
        float tower=step(256.,uv.y);
        float pane=filteredPane(uv.x,aa.x,mix(.24,.075,tower),mix(.78,.925,tower));
        pane*=filteredPane(uv.y,aa.y,mix(.22,.105,tower),mix(.77,.90,tower));
        float clarity=1.-smoothstep(.30,1.06,max(aa.x,aa.y));
        vec2 grid=floor(uv);
        float room=hash21(grid);
        float band=hash21(vec2(floor(uv.x*.20),floor(uv.y*.43)));
        float roomTone=mix(.5,room,clarity);
        vec3 view=normalize(cameraPosition-vCityPosition);
        vec3 n=normalize(vCityNormal);
        if(dot(n,view)<0.)n=-n;
        vec3 reflected=reflect(-view,n);
        float skyHeight=smoothstep(-.09,.43,reflected.y);
        float sunSide=pow(max(dot(reflected,normalize(vec3(-.75,.28,-.42))),0.),8.);
        vec3 glass=mix(vec3(.047,.072,.101),vec3(.122,.216,.28),skyHeight);
        float reflectedHaze=exp(-abs(reflected.y+.005)*9.);
        glass+=sunSide*vec3(.095,.061,.033)+reflectedHaze*vec3(.023,.039,.047);
        glass*=.67+.31*roomTone+.14*band;
        float strip=filteredPane(uv.y,aa.y,.925,.98);
        float aging=noise21(vCityPosition.xz*.061+vCityPosition.y*.023);
        if(skylineWeight>.0001){
          float fresnel=pow(1.-abs(dot(n,view)),3.1);
          vec3 cloud=sampleSky(vec3(reflected.x,max(reflected.y,.016),reflected.z),2.8);
          cloud=cloud/(vec3(1.)+cloud*.43);
          float windowDim=.55+.32*roomTone+.13*band;
          vec3 glassSky=cloud*vec3(.53,.72,.91)*windowDim;
          glass=mix(glass,glassSky,skylineWeight*(.34+.52*fresnel)*mix(.42,1.,tower));
          float edge=filteredPane(uv.x,aa.x,.076,.11)+filteredPane(uv.y,aa.y,.105,.142);
          glass*=1.+edge*.24*skylineWeight*clarity;
        }
        diffuseColor.rgb*=.78+.26*aging+.11*strip;
        diffuseColor.rgb=mix(diffuseColor.rgb,glass,pane*mix(.82,.95,tower));
        float glow=clarity*pane*smoothstep(.85,.96,room*.77+band*.23);
        if(windowLife>.001){
          // Each room has its own twilight threshold and a slow dimming rhythm.
          float phase=windowClock*(.09+.22*band)+room*37.+band*12.;
          float activity=smoothstep(-.44,.58,sin(phase));
          float threshold=mix(.17,.86,hash21(grid+vec2(19.,41.)));
          float switchOn=smoothstep(threshold-.10,threshold+.10,lightCycle.x);
          float deepNight=smoothstep(.34,.88,lightCycle.x);
          float eveningOccupancy=smoothstep(.46,.86,room*.73+band*.27);
          // Late at night, leave scattered offices lit in a few groups of rooms.
          float lateOccupancy=smoothstep(.71,.93,room*.54+band*.46);
          float occupancy=mix(eveningOccupancy,lateOccupancy,deepNight);
          float interior=clarity*pane*occupancy*switchOn*mix(.58,1.16,activity)*(1.-.36*deepNight);
          float twilight=clarity*pane*smoothstep(.74,.94,room*.77+band*.23)*activity*.23;
          float baseGlow=(glow*.82+twilight)*(1.-.58*deepNight)*(1.-.96*lightCycle.y);
          glow=mix(glow,baseGlow+interior,windowLife);
        }
        vec3 lightColor=mix(vec3(.62,.32,.125),vec3(.68,.60,.47),step(.71,band));
      `);
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=lightColor*glow*(.95-.18*skylineWeight)+
          glass*pane*tower*(.115+.17*skylineWeight)*(1.-.83*lightCycle.x);
      `);
    } else {
      let aerial='';
      if(photo){
        shader.uniforms.atlasAerial={value:photo.texture};
        shader.uniforms.atlasBounds={value:photo.bounds};
        shader.uniforms.atlasStrength={value:amount};
        shader.fragmentShader='uniform sampler2D atlasAerial; uniform vec4 atlasBounds; uniform float atlasStrength;\n'+shader.fragmentShader;
        aerial=`
          vec2 atlasUV=(vCityPosition.xz-atlasBounds.xy)*atlasBounds.zw;
          vec2 edgeMeters=min(atlasUV,1.-atlasUV)/atlasBounds.zw;
          float edge=smoothstep(0.,260.,min(edgeMeters.x,edgeMeters.y));
          vec3 aerial=texture2D(atlasAerial,vec2(atlasUV.x,1.-atlasUV.y)).rgb;
          float grey=dot(aerial,vec3(.2126,.7152,.0722));
          aerial=mix(aerial,vec3(grey),.18)*vec3(.78,.89,.99);
          float top=smoothstep(.06,.85,normalize(cameraPosition-vCityPosition).y);
          float strength=edge*atlasStrength*mix(.54,1.,top);
          ${type==='roof'?'strength*=1.-.86*smoothstep(24.,73.,vCityUv.x);':''}
          diffuseColor.rgb=mix(diffuseColor.rgb,aerial,strength);
        `;
      }
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        float grain=noise21(vCityPosition.xz*.48)+.55*noise21(vCityPosition.xz*.046);
        float fine=clamp(length(fwidth(vCityPosition.xz))*.12,0.,1.);
        diffuseColor.rgb*=mix(.83+.23*grain,1.,fine);
        ${aerial}
      `);
    }
  };
  mat.customProgramCacheKey = () => 'atlas-city-' + type + (photo?'-aerial':'');
  return mat;
}

function polygons(feature) {
  const {type,coordinates} = feature.geometry;
  return type === 'Polygon' ? [coordinates] : type === 'MultiPolygon' ? coordinates : [];
}

function ringsFor(polygon) {
  return polygon.map(ring => {
    const points = ring.slice(0, -1).map(coords);
    return points.filter((p,i) => i === 0 || Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]) > .23);
  }).filter(ring => ring.length >= 3);
}

function area(ring) {
  return Math.abs(ring.reduce((acc,p,i) => {
    const q=ring[(i+1)%ring.length];
    return acc + p[0]*q[1] - q[0]*p[1];
  },0))*.5;
}

function cap(batch, rings, altitude, color, h=0) {
  const flat = rings.flat();
  const vectors = rings.map(ring => ring.map(([x,z]) => new T.Vector2(x,z)));
  for (const face of T.ShapeUtils.triangulateShape(vectors[0],vectors.slice(1))) {
    const points = face.map(i => flat[i]);
    const a=points[0], b=points[1], c=points[2];
    const order = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]) < 0 ? [a,b,c] : [a,c,b];
    batch.triangle(...order.map(([x,z])=>[x,altitude,z]),color,[[h,0],[h,0],[h,0]]);
  }
}

function facades(batch, rings, height, color, glass, seed, base = .25) {
  const spacing = glass ? 1.85+rng(seed+71)*.85 : 2.1+rng(seed+74)*1.10;
  const rows = Math.max(1,Math.round((height-base)/(glass?3.6:3.05)));
  rings.forEach(ring => {
    const signed = ring.reduce((a,p,i) => {const q=ring[(i+1)%ring.length];return a+p[0]*q[1]-p[1]*q[0];},0);
    ring.forEach(([x,z],i) => {
      const [nx,nz]=ring[(i+1)%ring.length], length=Math.hypot(nx-x,nz-z);
      if (length < .18) return;
      const columns=Math.max(1,Math.round(length/spacing));
      const u0=(seed*7)%173, v0=seed%59+(glass?256:0);
      const vertices=[[x,base,z],[nx,base,nz],[nx,height,nz],[x,height,z]];
      const uv=[[u0,v0],[u0+columns,v0],[u0+columns,v0+rows],[u0,v0+rows]];
      if (signed < 0) { vertices.reverse(); uv.reverse(); }
      batch.quad(...vertices,color,uv);
    });
  });
}

function box(batch, x, z, width, depth, base, height, color) {
  const ring = [[x-width/2,z-depth/2],[x+width/2,z-depth/2],[x+width/2,z+depth/2],[x-width/2,z+depth/2]];
  facades(batch,[ring],height,color,false,0,base);
  cap(batch,[ring],height,color);
}

function pitchedRoof(batch,ring,top,h,color) {
  // Restrict the ridge to near-rectangular residential footprints.
  if(ring.length!==4)return false;
  const edge=i=>ring[(i+1)%4].map((x,j)=>x-ring[i][j]);
  const len=i=>Math.hypot(...edge(i));
  const start=len(0)>len(1)?0:1;
  const points=Array.from({length:4},(_,i)=>ring[(i+start)%4]);
  const a=edge(start),b=edge((start+1)%4),width=Math.hypot(...b);
  if(width<4||width>22||Math.abs(a[0]*b[0]+a[1]*b[1])>Math.hypot(...a)*width*.21)return false;
  const p=points.map(([x,z])=>[x,top,z]);
  const ridge=Math.min(3.2,width*.25);
  const e=[(p[0][0]+p[3][0])/2,top+ridge,(p[0][2]+p[3][2])/2];
  const f=[(p[1][0]+p[2][0])/2,top+ridge,(p[1][2]+p[2][2])/2];
  const uv=[h,0],uv3=[uv,uv,uv],uv4=[uv,uv,uv,uv];
  batch.quad(p[0],p[1],f,e,color,uv4);
  batch.quad(p[2],p[3],e,f,color,uv4);
  batch.triangle(p[3],p[0],e,color,uv3);
  batch.triangle(p[1],p[2],f,color,uv3);
  return true;
}

function firstCrown(walls,roof,outline,center,base,top,seed,color,roofColor) {
  const body=base+(top-base)*.69;
  facades(walls,[outline],body,color,true,seed,base);
  const slices=[[0,1,0,0],[.36,.999,.019,0],[.71,.976,.041,.55],[1,.928,.068,1.5]]
    .map(([t,scale,angle,shift])=>outline.map(([x,z])=>{
      const u=x-center[0],v=z-center[1];
      const fall=clamp((35-(u*.82-v*.58))*.43,0,28)*t*t;
      return [center[0]+(u*Math.cos(angle)-v*Math.sin(angle))*scale+shift,
        body+(top-body)*t-fall,center[1]+(u*Math.sin(angle)+v*Math.cos(angle))*scale+shift*.35];
    }));
  for(let j=1;j<slices.length;j++){
    const lo=slices[j-1],hi=slices[j];
    const floorAt=y=>256+(seed%41)+(y-base)/3.75;
    for(let i=0;i<outline.length;i++){
      const k=(i+1)%outline.length;
      const u0=(i*11+seed)%149,u1=u0+Math.max(1,Math.round(Math.hypot(lo[k][0]-lo[i][0],lo[k][2]-lo[i][2])/2.1));
      walls.quad(lo[i],lo[k],hi[k],hi[i],color,[[u0,floorAt(lo[i][1])],[u1,floorAt(lo[k][1])],
        [u1,floorAt(hi[k][1])],[u0,floorAt(hi[i][1])]]);
    }
  }
  const crown=slices.at(-1);
  const uv=[top-base,0];
  for(const face of T.ShapeUtils.triangulateShape(crown.map(([x,,z])=>new T.Vector2(x,z)),[])){
    roof.triangle(...face.map(i=>crown[i]),roofColor,[uv,uv,uv]);
  }
}

function linkBridges(walls,roof,wings) {
  if(wings.length!==2)return;
  const [a,b]=wings;
  const delta=b.center.map((v,i)=>v-a.center[i]),len=Math.hypot(...delta);
  const along=delta.map(v=>v/len);
  const across=[-along[1],along[0]];
  const point=(d,w)=>a.center.map((v,i)=>v+along[i]*d+across[i]*w);
  const ring=[point(4,-4.3),point(len-4,-4.3),point(len-4,4.3),point(4,4.3)];
  const foot=Math.max(a.base,b.base)+19;
  const tip=Math.min(a.top,b.top)-7;
  for(let i=0;i<30;i++){
    const level=foot+(tip-foot)*i/29;
    facades(walls,[ring],level+2.72,new T.Color(0x8dada9),true,237+i,level+.45);
    facades(walls,[ring],level+.45,new T.Color(0xc2c3b4),false,990+i,level);
    cap(roof,[ring],level+2.72,new T.Color(i%2?0x647365:0x495a4c),200);
  }
}

function addBuildings(scene, features, relief, photo, lighting) {
  const walls = new Batch(), roof = new Batch(), details = new Batch();
  const towerBases = new Batch();
  const arch = local(...grandeArche);
  const archLevel=relief.heightAt(arch.x,arch.z);
  const first=local(2.25169,48.88880);
  const link=local(2.24789,48.88725);
  const wings=[];
  let count=0;
  features.forEach((feature, i) => {
    const h=clamp(Number(feature.properties.hauteur)||5+rng(i)*8,2.2,250);
    const modern=h>45||feature.properties.usage_1==='Commercial et services';
    for (const polygon of polygons(feature)) {
      const rings=ringsFor(polygon);
      if (!rings.length) continue;
      const surface=area(rings[0]);
      if (surface<28 && h<35) continue;
      if (!rings[0].every(p=>p.every(Number.isFinite))) continue;
      const colorSet=modern?glazing:stone;
      const wallColor=colorSet[Math.floor(rng(i+2)*colorSet.length)].clone().multiplyScalar(.86+.25*rng(i+4));
      const roofColor=roofs[Math.floor(rng(i+6)*roofs.length)].clone().multiplyScalar(.85+.28*rng(i+5));
      const [firstX,firstZ] = rings[0][0];
      // Rebuild the arch as two piers and a lintel instead of extruding its full roof.
      if (h > 110 && h < 122 && Math.hypot(firstX-arch.x, firstZ-arch.z) < 125 && surface > 3000) continue;
      const outline=rings[0];
      const center=outline.reduce((acc,[x,z])=>[acc[0]+x/outline.length,acc[1]+z/outline.length],[0,0]);
      const sample=outline.map(p=>relief.heightAt(...p));
      const median=sample.slice().sort((a,b)=>a-b)[Math.floor(sample.length/2)];
      const stored=Number(feature.properties.altitude_minimale_sol);
      const survey=stored>12?relief.fromAbsolute(stored):median;
      const base=Math.min(...sample)-.40;
      const top=median+h+clamp(survey-median,-4,4)*.35;
      if(h>221&&h<238&&Math.hypot(center[0]-first.x,center[1]-first.z)<22&&rings.length===1){
        firstCrown(walls,roof,outline,center,base,top,i,new T.Color(0x9baab4),roofColor);
        count++;
        continue;
      }
      if((h>239||h>160&&h<168)&&Math.hypot(center[0]-link.x,center[1]-link.z)<30){
        wings.push({center,base,top});
      }
      facades(walls,rings,top,wallColor,modern,i,base);
      const pitch=!modern && rings.length===1 && surface<380 && h>5 && h<18 && rng(i+70)>.36
        && pitchedRoof(roof,outline,top,h,roofColor);
      if(!pitch)cap(roof,rings,top,roofColor,h);
      if (surface>430 && h>10 && inside(...center,outline) && !rings.slice(1).some(r=>inside(...center,r))) {
        const boxSide=clamp(Math.sqrt(surface)*.22,3,19);
        box(details,center[0],center[1],boxSide,boxSide*.64,top-.06,top+(modern?3.2:1.35),roofColor.clone().multiplyScalar(.77));
        if(h>85&&surface>850){
          const x=center[0]+boxSide*.76,z=center[1];
          if(inside(x,z,outline))box(details,x,z,boxSide*.28,boxSide*.39,top-.05,top+1.75,roofColor.clone().multiplyScalar(1.35));
        }
      }
      if (h>75) {
        outline.forEach(([x,z],index)=>{
          const [nx,nz]=outline[(index+1)%outline.length];
          towerBases.quad([x,top-1.3,z],[nx,top-1.3,nz],[nx,top+.16,nz],[x,top+.16,z],roofColor.clone().multiplyScalar(1.28));
        });
      }
      count++;
    }
  });
  const archStone=new T.Color(0xc2b8a4);
  const angle=.41;
  function archVolume(length,width,offset,bottom,top,color) {
    const ring=[[-length/2,offset-width/2],[length/2,offset-width/2],
      [length/2,offset+width/2],[-length/2,offset+width/2]]
      .map(([u,v])=>[arch.x+u*Math.cos(angle)-v*Math.sin(angle),arch.z+u*Math.sin(angle)+v*Math.cos(angle)]);
    facades(walls,[ring],archLevel+top,color,false,77,archLevel+bottom);
    cap(roof,[ring],archLevel+top,color,top);
  }
  archVolume(113,112,0,.1,4.5,archStone.clone().multiplyScalar(.82));
  archVolume(105,18.5,-44.4,4.5,96,archStone);
  archVolume(105,18.5,44.4,4.5,96,archStone);
  archVolume(105,107,0,91,111,archStone);
  linkBridges(walls,roof,wings);
  const crownMaterial=surfaceMaterial('surface');
  crownMaterial.polygonOffset=true;
  crownMaterial.polygonOffsetUnits=-2;
  for (const mesh of [walls.mesh(surfaceMaterial('wall',null,0,lighting),'Façades — fenêtres et vitrages'),
    roof.mesh(surfaceMaterial('roof',photo,.84),'Toitures'), details.mesh(surfaceMaterial('surface'),'Installations en toiture'),
    towerBases.mesh(crownMaterial,'Couronnements des tours')]) {
    mesh.castShadow=true;
    scene.add(mesh);
  }
  return count;
}

function addDistantBlocks(scene,relief) {
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),6000);
  const marker=new T.Object3D();
  const west=local(2.198,48.89).x,east=local(2.289,48.89).x;
  const north=local(2.245,48.909).z,south=local(2.245,48.871).z;
  let count=0;
  for(let row=0;row<80;row++)for(let column=0;column<98;column++){
    const seed=row*127+column;
    const x=-5800+column*116+48*rng(seed),z=-4900+row*123+47*rng(seed+1);
    if(x>west&&x<east&&z>north&&z<south || count>=mesh.count)continue;
    const height=6+21*rng(seed+3);
    marker.position.set(x,relief.heightAt(x,z)+height*.5,z);
    marker.scale.set(17+30*rng(seed+4),height,16+27*rng(seed+5));
    marker.rotation.y=(rng(seed+6)-.5)*.9;
    marker.updateMatrix();
    mesh.setMatrixAt(count,marker.matrix);
    mesh.setColorAt(count,stone[seed%stone.length].clone().multiplyScalar(.76+.15*rng(seed+7)));
    count++;
  }
  mesh.count=count;
  mesh.name='Silhouettes du lointain';
  scene.add(mesh);
}

function strip(batch, line, width, height, color, relief) {
  const edges = line.map(([x,z,deck],i)=>{
    const a=line[Math.max(0,i-1)], b=line[Math.min(i+1,line.length-1)];
    const dx=b[0]-a[0], dz=b[1]-a[1], d=Math.hypot(dx,dz)||1;
    const edge=(ox,oz)=>{
      const ground=relief.heightAt(x+ox,z+oz);
      return [x+ox,(deck===undefined?ground:Math.max(deck,ground+.05))+height,z+oz];
    };
    return [edge(-dz/d*width/2,dx/d*width/2),edge(dz/d*width/2,-dx/d*width/2)];
  });
  for (let i=1;i<edges.length;i++) batch.quad(edges[i-1][0],edges[i][0],edges[i][1],edges[i-1][1],color);
}

function bridgeSides(batch,line,width,relief) {
  const edges=line.map(([x,z,deck],i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
    const p=(side)=>{
      const u=x-dz/d*width*side/2,v=z+dx/d*width*side/2;
      const y=Math.max(deck??-Infinity,relief.heightAt(u,v)+.05);
      return [[u,y-.95,v],[u,y+.82,v]];
    };
    return [p(-1),p(1)];
  });
  const color=new T.Color(0x9a9c95);
  for(let i=1;i<edges.length;i++)for(let side=0;side<2;side++){
    const [a,b]=edges[i-1][side],[c,d]=edges[i][side];
    batch.quad(a,c,d,b,color);
  }
}

// Junctions on the two riverbanks, in the same local coordinates as BD TOPO.
// Following whole chains keeps cars moving through the short road fragments.
const quayChains=[
  [[343,630],[437,506],[458,476],[552,330],[651,179],[686,137],[737,78],[793,14]],
  [[701,573],[725,527],[767,440],[810,349],[848,285],[895,224],[1001,105]],
  [[463,672],[567,567],[614,470],[634,427],[681,334]]
];
// The two separated RN13 carriageways, from tunnel mouth to tunnel mouth.
const neuillyBridgeChains=[
  [[411,276],[458,297],[538,334],[555,344],[600,366],[661,395],[769,447],[776,451],[832,478]],
  [[838,460],[778,432],[742,414],[670,376],[609,347],[564,325],[550,320],[469,280],[421,256]]
];

function connectTrafficRoads(roads,chains,bridge=false) {
  const key=([x,z])=>Math.round(x)+':'+Math.round(z);
  const byJunction=new Map();
  for(const road of roads){
    const start=key(road.line[0]),end=key(road.line.at(-1));
    byJunction.set(start+'/'+end,{road,reverse:false});
    byJunction.set(end+'/'+start,{road,reverse:true});
  }
  const used=new Set(),links=[];
  for(const [index,junctions] of chains.entries()){
    const keys=junctions.map(key);
    const parts=keys.slice(1).map((end,i)=>byJunction.get(keys[i]+'/'+end));
    if(parts.some(part=>!part))continue;
    const line=[],ages=[0];
    for(const {road,reverse} of parts){
      const points=reverse?road.line.slice().reverse():road.line;
      line.push(...(line.length?points.slice(1):points));
      used.add(road);
    }
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      ages.push(ages.at(-1)+Math.hypot(u-x,v-z));
    }
    links.push({line,ages,length:ages.at(-1),height:parts[0].road.height,
      width:Math.min(...parts.map(({road})=>road.width)),quay:!bridge,
      ...(bridge?{towardParis:index===0}:{directions:index===0?[1]:[1,-1]})});
  }
  return {links,used};
}

function addHeadlightBeams(scene,count){
  const geometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5);
  const material=new T.ShaderMaterial({
    uniforms:{strength:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 beamUV;
      void main(){
        beamUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec2 beamUV;
      void main(){
        float ahead=1.-beamUV.y;
        float across=abs(beamUV.x-.5);
        float width=mix(.10,.27,ahead);
        float pair=1.-smoothstep(width*.27,width,abs(across-.16));
        float falloff=smoothstep(0.,.12,ahead)*(1.-smoothstep(.18,1.,ahead));
        gl_FragColor=vec4(.90,.84,.67,pair*falloff*strength*.46);
      }`
  });
  const beams=new T.InstancedMesh(geometry,material,count);
  beams.name='Faisceaux des phares sur la chaussée';
  beams.frustumCulled=false;
  beams.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(beams);
  return beams;
}

function carBodyGeometry(){
  const batch=new Batch();
  const paint=new T.Color(0xe1e5ea), roof=new T.Color(0xf0f2f3);
  const glass=new T.Color(0x52677a), tires=new T.Color(0x252729);
  const ring=(z,width,base,top)=>[[-width*.88,base,z],[width*.88,base,z],[width,top,z],[-width,top,z]];
  const body=[ring(-.50,.37,-.23,.06),ring(-.42,.46,-.28,.17),ring(.30,.47,-.28,.15),ring(.50,.36,-.22,.09)];
  for(let i=1;i<body.length;i++){
    for(let side=0;side<4;side++){
      const next=(side+1)%4;
      batch.quad(body[i-1][side],body[i-1][next],body[i][next],body[i][side],paint);
    }
  }
  batch.quad(...body[0].slice().reverse(),paint);
  batch.quad(...body.at(-1),paint);
  const back=[[-.40,.16,-.35],[.40,.16,-.35]];
  const front=[[-.40,.15,.26],[.40,.15,.26]];
  const rearRoof=[[-.34,.51,-.19],[.34,.51,-.19]];
  const frontRoof=[[-.32,.49,.09],[.32,.49,.09]];
  batch.quad(rearRoof[0],frontRoof[0],frontRoof[1],rearRoof[1],roof);
  batch.quad(back[1],back[0],rearRoof[0],rearRoof[1],glass);
  batch.quad(front[0],front[1],frontRoof[1],frontRoof[0],glass);
  batch.quad(back[0],front[0],frontRoof[0],rearRoof[0],glass);
  batch.quad(front[1],back[1],rearRoof[1],frontRoof[1],glass);
  for(const side of [-1,1]){
    for(const axle of [-.29,.30]){
      for(let i=0;i<8;i++){
        const wheel=(step,x)=>[x,-.30+Math.cos(step*Math.PI/4)*.19,axle+Math.sin(step*Math.PI/4)*.062];
        const outer=side*.497,inner=side*.37;
        const tread=[wheel(i,inner),wheel(i+1,inner),wheel(i+1,outer),wheel(i,outer)];
        batch.quad(...(side>0?tread:tread.reverse()),tires);
        const face=[[outer,-.30,axle],wheel(i,outer),wheel(i+1,outer)];
        batch.triangle(...(side>0?face:face.reverse()),tires);
      }
    }
  }
  const material=new T.MeshLambertMaterial({vertexColors:true});
  return batch.mesh(material,'Carrosserie et vitrages');
}

function addTraffic(scene,links,relief,live){
  const cars=links.flatMap((link,i)=>{
    if(link.towardParis!==undefined){
      return [0,1].flatMap(lane=>{
        const flow=bridgeTraffic(link.length,link.towardParis,lane);
        return Array.from({length:flow.count},(_,slot)=>({link,direction:1,flow,slot,lane,seed:slot+i*83+lane*41}));
      });
    }
    const count=link.quay?Math.ceil(link.length/64):Math.min(7,Math.ceil(link.length/40));
    return (link.directions??[1]).flatMap(direction=>Array.from({length:count},(_,j)=>{
      const seed=i*19+j+(direction<0?283:0);
      return {link,direction,seed,alwaysActive:j===0,
        offset:(j+.34*rng(i*17+j)+(direction<0?.44:0))/count,
        speed:live?10.5+2.7*rng(i*11+direction):10+4*rng(seed+72)};
    }));
  });
  const model=live?carBodyGeometry():new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial());
  const car=new T.InstancedMesh(model.geometry,model.material,cars.length);
  const hues=palette([0xc3c4c3,0x6d727e,0xb39489,0xe1dad1,0x363d45,0x7c8583,0xbbb4a1]);
  const obj=new T.Object3D();
  car.instanceMatrix.setUsage(T.DynamicDrawUsage);
  car.frustumCulled=false;
  car.name='Circulation sur les grands axes';
  cars.forEach(({seed},i)=>car.setColorAt(i,hues[seed%hues.length]));
  scene.add(car);
  let lightMaterial,beams,brakes;
  if(live){
    const bulbs=new Batch();
    for(const x of [-.32,.32]){
      box(bulbs,x,.508,.24,.025,.04,.28,new T.Color(0xfff1cf));
      box(bulbs,x,-.508,.24,.025,.04,.27,new T.Color(0xff3a28));
    }
    lightMaterial=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
    const mesh=bulbs.mesh(lightMaterial,'Feux de circulation');
    brakes=new T.InstancedBufferAttribute(new Float32Array(cars.length),1);
    brakes.setUsage(T.DynamicDrawUsage);
    mesh.geometry.setAttribute('brakeStrength',brakes);
    lightMaterial.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float brakeStrength; varying float tailBrake;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ntailBrake=brakeStrength*(1.-step(0.,position.z));');
      shader.fragmentShader='varying float tailBrake;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.038,.014),tailBrake*.86);');
    };
    const lights=new T.InstancedMesh(mesh.geometry,mesh.material,cars.length);
    lights.instanceMatrix=car.instanceMatrix;
    lights.frustumCulled=false;
    scene.add(lights);
    beams=addHeadlightBeams(scene,cars.length);
  }
  const hiddenMatrix=new T.Matrix4().makeScale(0,0,0);
  const beamMatrix=new T.Matrix4();
  const queueSample={distance:0,speed:0};
  return (t,night)=>{
    const headlights=T.MathUtils.smoothstep(night,.12,.71);
    lightMaterial?.color.setScalar(.28+1.12*headlights);
    if(beams){
      beams.visible=headlights>.001;
      beams.material.uniforms.strength.value=headlights;
    }
    cars.forEach((vehicle,i)=>{
      const {link,direction,seed,offset,speed,alwaysActive,flow,slot,lane}=vehicle;
      let travelled,brake=0;
      if(flow){
        flow.sample(t,slot,queueSample);
        travelled=queueSample.distance;
        brake=1-T.MathUtils.smoothstep(queueSample.speed,2.3,8.5);
      }else{
        const trip=offset+t*speed/link.length;
        const pass=Math.floor(trip);
        if(live&&pass!==vehicle.pass){
          // Decide at the start of a trip so traffic density never hides a car mid-road.
          const departure=(pass-offset)*link.length/speed;
          vehicle.pass=pass;
          vehicle.driving=alwaysActive||rng(seed+337*pass+87)<trafficDensityAt(departure);
        }
        travelled=live&&!vehicle.driving?-1:(trip-pass)*link.length;
      }
      brakes?.setX(i,brake);
      if(travelled<0){
        car.setMatrixAt(i,hiddenMatrix);
        if(beams?.visible)beams.setMatrixAt(i,hiddenMatrix);
        return;
      }
      const distance=direction===1?travelled:link.length-travelled;
      let j=1;
      while(j<link.ages.length-1&&link.ages[j]<distance)j++;
      const a=link.line[j-1],b=link.line[j];
      const length=link.ages[j]-link.ages[j-1]||1;
      const p=(distance-link.ages[j-1])/length;
      const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const side=flow?(lane===0?-1:1)*1.75:
        link.quay?-direction*Math.min(2.25,link.width*.25):link.width*(seed%2?.19:.32);
      const cosine=Math.cos(yaw),sine=Math.sin(yaw);
      const x=a[0]+(b[0]-a[0])*p+cosine*side,z=a[1]+(b[1]-a[1])*p-sine*side;
      const base=relief.heightAt(x,z);
      const deck=a[2]===undefined||b[2]===undefined?base:a[2]+(b[2]-a[2])*p;
      const roadY=Math.max(base,deck)+link.height;
      obj.position.set(x,roadY+.68,z);
      obj.rotation.y=yaw+(direction<0?Math.PI:0);
      obj.scale.set(1.75+.22*rng(seed+31),1.1+.35*rng(seed+19),3.8+1.4*rng(seed+3));
      const entrance=live?clamp(Math.min(distance,link.length-distance)/8,0,1):1;
      obj.scale.multiplyScalar(entrance);
      obj.updateMatrix();
      car.setMatrixAt(i,obj.matrix);
      if(beams?.visible){
        const forwardX=sine*direction,forwardZ=cosine*direction;
        const reach=Math.min(12*entrance,Math.max(0,link.length-travelled-2));
        const beamWidth=Math.min(4.8,link.width*.84)*entrance;
        const front=obj.scale.z*.48;
        const grade=a[2]!==undefined&&b[2]!==undefined&&deck>=base
          ?(b[2]-a[2])/length*direction
          :(relief.heightAt(x+forwardX*12,z+forwardZ*12)-base)/12;
        beamMatrix.set(
          forwardZ*beamWidth,0,forwardX*reach,x+forwardX*front,
          0,1,grade*reach,roadY+.14+grade*front,
          -forwardX*beamWidth,0,forwardZ*reach,z+forwardZ*front,
          0,0,0,1
        );
        beams.setMatrixAt(i,beamMatrix);
      }
    });
    car.instanceMatrix.needsUpdate=true;
    if(brakes)brakes.needsUpdate=true;
    if(beams?.visible)beams.instanceMatrix.needsUpdate=true;
  };
}

function addStreetLightPools(scene,positions){
  const geometry=new T.CircleGeometry(1,20).rotateX(-Math.PI/2);
  const material=new T.ShaderMaterial({
    uniforms:{night:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 localUV;
      void main(){
        localUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float night;
      varying vec2 localUV;
      void main(){
        float edge=1.-smoothstep(.05,.50,length(localUV-.5));
        gl_FragColor=vec4(.83,.47,.21,edge*edge*night*.37);
      }`
  });
  const pool=new T.InstancedMesh(geometry,material,positions.length);
  pool.name='Lumière sur les quais et le pont';
  const transform=new T.Object3D();
  transform.scale.set(7,1,6);
  positions.forEach(([x,y,z],index)=>{
    transform.position.set(x,y,z);
    transform.updateMatrix();
    pool.setMatrixAt(index,transform.matrix);
  });
  scene.add(pool);
  return night=>{
    material.uniforms.night.value=night;
    pool.visible=night>.001;
  };
}

function addRoads(scene, features, routeFeatureCount, relief, photo, live) {
  const curb=new Batch(), asphalt=new Batch(), marks=new Batch();
  const bridge=new Batch(),graphLines=[],trafficLinks=[];
  const fixtures=new Batch(),lampHeads=new Batch(),lampPositions=[],lightPools=[];
  const axis=local(2.2556,48.8882);
  const quayRoads=[];
  for (const [index,feature] of features.entries()) {
    const p=feature.properties, level=Number(p.position_par_rapport_au_sol)||0;
    if (level<0 || feature.geometry.type!=='LineString') continue;
    const line=feature.geometry.coordinates.map(coords);
    if(line.length<2) continue;
    const nature=p.nature||'';
    const major=Number(p.importance)<=3;
    const path=/sentier|escalier/i.test(nature);
    const width=clamp(Number(p.largeur)|| (path?2.2:major?11:5.6),1.5,19);
    const raw=feature.geometry.coordinates;
    const surveyed=raw.every(point=>point[2]>15&&point[2]<160);
    const lifted=level>0&&surveyed;
    const approach=level===0&&Number(p.importance)===1&&surveyed&&
      line.some(([x,z])=>Math.hypot(x-axis.x,z-axis.z)<440);
    const height=(lifted||approach) ? .12 : level>0 ? Math.min(3,level)*2.4 : .34;
    const deck=(lifted||approach) ? raw.map(point=>relief.fromAbsolute(point[2])) : null;
    const draped=[[...line[0],deck?.[0]]];
    const ages=[0];
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      const count=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/15));
      const size=Math.hypot(u-x,v-z)/count;
      for(let j=1;j<=count;j++){
        draped.push([x+(u-x)*j/count,z+(v-z)*j/count,deck?deck[i-1]+(deck[i]-deck[i-1])*j/count:undefined]);
        ages.push(ages.at(-1)+size);
      }
    }
    strip(curb,draped,width+1.7,height-.06,new T.Color(path?0x877d68:0x96938b),relief);
    strip(asphalt,draped,width,height,new T.Color(path?0x797668:major?0x575b60:0x65696b),relief);
    if (!path && major) {
      strip(marks,draped,.26,height+.11,new T.Color(0xaaa695),relief);
    }
    if(lifted&&major&&ages.at(-1)>28){
      bridgeSides(bridge,draped,width+1.52,relief);
      let lastPier=-12;
      for(let i=1;i<draped.length-1;i++){
        if(ages[i]-lastPier<49||ages.at(-1)-ages[i]<15)continue;
        const [x,z,y]=draped[i];
        const ground=relief.heightAt(x,z);
        if(y-ground<5.4||y-ground>17)continue;
        box(bridge,x,z,width*.46,2.65,ground-.22,y-.55,new T.Color(0x9a9c95));
        lastPier=ages[i];
      }
      if(Number(p.importance)===1&&line.some(([x,z])=>Math.hypot(x-axis.x,z-axis.z)<430)){
        for(let i=1;i<draped.length-1;i++){
          const [x,z,y]=draped[i];
          if(y-relief.heightAt(x,z)<3)continue;
          const a=draped[i-1],b=draped[i+1];
          const length=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
          const nx=(b[1]-a[1])/length,nz=(a[0]-b[0])/length;
          const px=x+nx*(width*.5+.43),pz=z+nz*(width*.5+.43);
          if(lampPositions.some(([u,v])=>Math.hypot(px-u,pz-v)<27))continue;
          lampPositions.push([px,pz]);
          if(live)lightPools.push([x+nx*width*.23,y+height+.17,z+nz*width*.23]);
          box(fixtures,px,pz,.17,.17,y+.17,y+6.25,new T.Color(0x9b9d96));
          box(lampHeads,px-nx*.21,pz-nz*.21,.55,.48,y+6.12,y+6.31,new T.Color(0xe1d7ba));
        }
      }
    }
    const length=ages.at(-1);
    const nearBridge=Math.hypot(line[0][0]-axis.x,line[0][1]-axis.z)<950;
    const arterial=live&&major&&length>175&&/^(Autoroute|Route à )/.test(nature)&&
      line.some(([x,z])=>x>-2300&&x<1800&&z>-1800&&z<1550);
    if(nearBridge||arterial){
      const road={line:draped,ages,length,width,height};
      if(live&&nearBridge&&!path&&length>0)quayRoads.push(road);
      if(arterial)trafficLinks.push(road);
      else if(nearBridge&&Number(p.importance)<=2&&length>65&&trafficLinks.length<34)trafficLinks.push(road);
    }
    if(index<routeFeatureCount && !/autoroute/i.test(nature)) graphLines.push({line,height:(level>0?Math.min(3,level)*2.4:.16)+1.4,path});
  }
  // The surfaces are only centimetres apart. Reserve distinct depth values so
  // the pavement cannot flash through the asphalt in the overhead shot.
  [[curb,'Trottoirs',-2,.78],[asphalt,'Rues',-6,.86],[marks,'Marquage',-10,.72]].forEach(([batch,name,bias,amount])=>{
    const material=surfaceMaterial('surface',photo,amount);
    material.polygonOffset=true;
    material.polygonOffsetUnits=bias;
    scene.add(batch.mesh(material,name));
  });
  scene.add(bridge.mesh(surfaceMaterial('surface'),'Rives des ponts'));
  scene.add(fixtures.mesh(surfaceMaterial('surface'),'Mâts sur le pont'));
  const lampMaterial=new T.MeshBasicMaterial({vertexColors:true});
  scene.add(lampHeads.mesh(lampMaterial,'Luminaires du pont'));
  const quays=connectTrafficRoads(quayRoads,quayChains);
  const bridgeFlows=connectTrafficRoads(quayRoads,neuillyBridgeChains,true);
  for(const link of quays.links){
    let previous=-20;
    link.line.forEach(([x,z,deck],index)=>{
      if(link.ages[index]-previous<32)return;
      previous=link.ages[index];
      lightPools.push([x,Math.max(deck??-Infinity,relief.heightAt(x,z))+link.height+.20,z]);
    });
  }
  const updatePools=live?addStreetLightPools(scene,lightPools):null;
  const traffic=[...quays.links,...bridgeFlows.links,
    ...trafficLinks.filter(road=>!quays.used.has(road)&&!bridgeFlows.used.has(road))];
  const animateCars=addTraffic(scene,traffic,relief,live);
  return {graphLines,animateTraffic(t,night){
    if(live)lampMaterial.color.setScalar(.85+2.45*night);
    updatePools?.(night);
    animateCars(t,night);
  }};
}

function inside(x,z,ring) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const a=ring[i],b=ring[j];
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
}

function addParks(scene, features, relief, lighting, photo) {
  const trees=[];
  features.forEach((f,index)=>{
    polygons(f).forEach(p=>{
      const rings=ringsFor(p);
      if(!rings.length) return;
      const ring=rings[0], surface=area(ring);
      if(surface<12) return;
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
      const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
      const attempts=clamp(Math.ceil(surface/48),3,640);
      for(let j=0;j<attempts && trees.length<11500;j++){
        const seed=index*971+j*3;
        const x=x0+w*rng(seed), z=z0+d*rng(seed+1);
        if(inside(x,z,ring)&&!rings.slice(1).some(hole=>inside(x,z,hole))) trees.push([x,z,2.2+3.2*rng(seed+2)]);
      }
    });
  });
  const crown=new T.IcosahedronGeometry(1,1);
  const vertices=crown.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const shape=1+.13*Math.sin(13*x+9*z)*Math.cos(11*y-5*z);
    vertices.setXYZ(i,x*shape,y*shape,z*shape);
  }
  crown.computeVertexNormals();
  const instances=new T.InstancedMesh(crown,new T.MeshLambertMaterial(),trees.length);
  const dummy=new T.Object3D();
  trees.forEach(([x,z,r],i)=>{
    dummy.position.set(x,relief.heightAt(x,z)+r*(.87+.34*rng(i+32)),z);
    dummy.scale.set(r*(.76+.35*rng(i+11)),r*(.75+.59*rng(i)),r*.92);
    dummy.rotation.y=rng(i+30)*6.28;
    dummy.updateMatrix();
    instances.setMatrixAt(i,dummy.matrix);
    instances.setColorAt(i,green[i%green.length].clone().multiplyScalar(.8+.44*rng(i+2)));
  });
  instances.castShadow=true; instances.receiveShadow=true; instances.name='Canopée';
  scene.add(instances);
  // Supplement the original canopy around the two visible Seine banks only.
  // These small crowns scale out by the time the camera is vertical.
  const shoreline=local(2.259,48.8876);
  const near=trees.flatMap(([x,z,r],i)=>Math.hypot(x-shoreline.x,z-shoreline.z)<940&&r>2.85
    ?[{x,z,r,i}]:[]);
  const colourAtlas=document.createElement('canvas');
  colourAtlas.width=1536;
  colourAtlas.height=1064;
  const colourContext=colourAtlas.getContext('2d');
  colourContext.drawImage(photo.texture.image,0,0,colourAtlas.width,colourAtlas.height);
  const pixels=colourContext.getImageData(0,0,colourAtlas.width,colourAtlas.height).data;
  const aerialGreen=(x,z,fallback)=>{
    const {bounds}=photo;
    const u=Math.floor((x-bounds.x)*bounds.z*colourAtlas.width);
    const v=Math.floor((z-bounds.y)*bounds.w*colourAtlas.height);
    if(u<0||u>=colourAtlas.width||v<0||v>=colourAtlas.height)return fallback;
    const index=(v*colourAtlas.width+u)*4;
    const [r,g,b]=pixels.subarray(index,index+3);
    if(g<30||g<r*.96||g<b*1.07)return fallback;
    const observed=new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
    return fallback.lerp(observed,.44);
  };
  const leaf=new T.IcosahedronGeometry(1,2);
  const leafPos=leaf.attributes.position, leafNormal=leaf.attributes.normal;
  for(let i=0;i<leafPos.count;i++){
    const x=leafPos.getX(i),y=leafPos.getY(i),z=leafPos.getZ(i);
    const profile=1+.10*Math.sin(7*x+11*z)*Math.cos(9*y-6*z)
      +.15*Math.sin(23*x+11*z)*Math.cos(21*y-14*z);
    leafPos.setXYZ(i,x*profile,y*profile,z*profile);
    leafNormal.setXYZ(i,x,y,z);
  }
  function detailMaterial(foliage){
    const material=new T.MeshLambertMaterial();
    material.onBeforeCompile=shader=>{
      shader.uniforms.skylineWeight=lighting.skylineWeight;
      shader.vertexShader='uniform float skylineWeight; varying vec3 crownPosition;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ncrownPosition=position; transformed *= skylineWeight;');
      if(foliage){
        shader.fragmentShader='varying vec3 crownPosition;\n'+hashGLSL+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 leafUV=crownPosition.xz*9.+crownPosition.y*vec2(4.3,7.6);
          float detail=1.-smoothstep(.35,1.8,length(fwidth(leafUV)));
          float leafLight=mix(.88,.54+.83*noise21(leafUV),detail);
          float crownShade=mix(.61,1.20,smoothstep(-.73,.76,crownPosition.y));
          diffuseColor.rgb*=leafLight*crownShade;
        `);
      }
    };
    material.customProgramCacheKey=()=> foliage?'atlas-near-shore-foliage':'atlas-near-shore-bark';
    return material;
  }
  const lobes=9;
  const clusters=new T.InstancedMesh(leaf,detailMaterial(true),near.length*lobes);
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.17,.34,1,6),detailMaterial(false),near.length);
  near.forEach(({x,z,r,i},index)=>{
    const ground=relief.heightAt(x,z);
    dummy.position.set(x,ground+r*.62,z);
    dummy.rotation.set(0,rng(i+57)*6.28,(rng(i+58)-.5)*.07);
    dummy.scale.set(r*.52,r*1.25,r*.52);
    dummy.updateMatrix();
    trunks.setMatrixAt(index,dummy.matrix);
    trunks.setColorAt(index,new T.Color(0x68635a));
    const crownColor=aerialGreen(x,z,green[i%green.length].clone());
    for(let j=0;j<lobes;j++){
      const seed=i*37+j,azimuth=j*2.4+rng(i+7),edge=.36+.49*rng(seed);
      dummy.position.set(x+Math.cos(azimuth)*r*edge,
        ground+r*(.94+.79*rng(seed+2)),z+Math.sin(azimuth)*r*edge);
      dummy.rotation.set(0,rng(seed+3)*6.28,0);
      const bulk=r*(.33+.26*rng(seed+1));
      dummy.scale.set(bulk,bulk*(.82+.33*rng(seed+5)),bulk*.94);
      dummy.updateMatrix();
      clusters.setMatrixAt(index*lobes+j,dummy.matrix);
      clusters.setColorAt(index*lobes+j,crownColor.clone().multiplyScalar(.76+.56*rng(seed+9)));
    }
  });
  clusters.name='Feuillages sur les berges';
  trunks.name='Troncs sur les berges';
  clusters.receiveShadow=trunks.receiveShadow=true;
  scene.add(clusters,trunks);
  return ()=>{clusters.visible=trunks.visible=lighting.skylineWeight.value>.001;};
}

function addShore(bank, rings, waterHeight, relief, photo) {
  const {bounds}=photo;
  const east=bounds.x+1/bounds.z;
  const south=bounds.y+1/bounds.w;
  for(const ring of rings) {
    for(let i=0;i<ring.length;i++) {
      const [x,z]=ring[i], [u,v]=ring[(i+1)%ring.length];
      if(Math.max(x,u)<bounds.x||Math.min(x,u)>east||
        Math.max(z,v)<bounds.y||Math.min(z,v)>south)continue;
      const pieces=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/8));
      const point=t=>{
        const xx=x+(u-x)*t, zz=z+(v-z)*t;
        const height=relief.heightAt(xx,zz);
        return [xx,Math.max(waterHeight-.24,height+.035),zz];
      };
      for(let j=0;j<pieces;j++){
        const a=point(j/pieces),b=point((j+1)/pieces);
        if(Math.max(a[1],b[1])<=waterHeight)continue;
        const dark=new T.Color(0x514f43);
        const bankStone=new T.Color(0x77736a).multiplyScalar(.89+.16*rng(i*31+j));
        const wet=(q,y)=>[q[0],Math.min(q[1],y),q[2]];
        const bottomA=[a[0],waterHeight-.4,a[2]],bottomB=[b[0],waterHeight-.4,b[2]];
        const wetA=wet(a,waterHeight+.54),wetB=wet(b,waterHeight+.54);
        bank.quad(bottomA,bottomB,wetB,wetA,dark);
        bank.quad(wetA,wetB,b,a,bankStone);
      }
    }
  }
}

function addBarge(scene, waterHeight) {
  const barge=new T.Group();
  const hull=new Batch();
  const deck=[[-2.65,-15],[2.65,-15],[3.1,-12],[3.1,9],[2.7,13],[0,16],[-2.7,13],[-3.1,9],[-3.1,-12]];
  const paint=new T.Color(0x3d4848);
  const stripe=new T.Color(0xb7b4a1);
  for(let i=0;i<deck.length;i++){
    const [x,z]=deck[i], [u,v]=deck[(i+1)%deck.length];
    hull.quad([x*.83,-.55,z*.98],[u*.83,-.55,v*.98],[u,.65,v],[x,.65,z],paint);
    hull.quad([x,.65,z],[u,.65,v],[u,.81,v],[x,.81,z],stripe);
  }
  cap(hull,[deck],.82,new T.Color(0x6e7066));
  barge.add(hull.mesh(surfaceMaterial('surface'),'Coque'));
  function component(name,size,position,color){
    const mesh=new T.Mesh(new T.BoxGeometry(...size),new T.MeshLambertMaterial({color}));
    mesh.name=name;
    mesh.position.set(...position);
    barge.add(mesh);
  }
  component('Timonerie',[4.55,1.65,4.2],[0,1.62,-10.8],0xbcb8a9);
  component('Vitrages',[4.62,.57,4.26],[0,2.1,-10.8],0x374a4e);
  component('Toit de la timonerie',[4.82,.17,4.45],[0,2.52,-10.8],0x777c75);
  component('Écoutille',[4.5,.45,16.4],[0,1.04,1.7],0x536866);
  for(let i=0;i<5;i++){
    component('Traverse',[4.55,.1,.09],[0,1.30,-4.9+i*3.25],0x809085);
  }
  for(const side of [-1,1]){
    component('Bitte avant',[.22,.33,.22],[side*1.46,.99,12.5],0x333b3c);
    component('Bitte arrière',[.22,.33,.22],[side*2.18,.99,-13.8],0x333b3c);
  }
  const direction=new T.Vector2(.61,-.79).normalize();
  const position=new T.Vector2();
  barge.rotation.y=Math.atan2(direction.x,direction.y);
  scene.add(barge);
  const update=t=>{
    position.set(623+direction.x*t*2.3,329+direction.y*t*2.3);
    barge.position.set(position.x,waterHeight+.06*Math.sin(t*1.4),position.y);
    barge.rotation.z=.011*Math.sin(t*.98+.4);
  };
  update(0);
  return {position,direction,update};
}

function addWater(scene, features, relief, lighting, photo, live) {
  const water=new Batch();
  const bank=new Batch();
  const riverPolygons=[];
  features.forEach(feature=>polygons(feature).forEach(polygon=>{
    const rings=ringsFor(polygon);
    if(!rings.length)return;
    const heights=polygon[0].map(v=>v[2]).filter(v=>v>15&&v<150).sort((a,b)=>a-b);
    const recorded=heights[Math.floor(heights.length/2)];
    const [x,z]=rings[0][0];
    const level=Number.isFinite(recorded)?relief.fromAbsolute(recorded):relief.heightAt(x,z);
    const surface=level+.28;
    cap(water,rings,surface,new T.Color(0xffffff));
    if(feature.properties.nature==='Ecoulement naturel'){
      riverPolygons.push(rings);
      addShore(bank,rings,surface,relief,photo);
    }
  }));
  scene.add(bank.mesh(surfaceMaterial('surface',photo,.30),'Berges et ligne humide'));
  const mask=createRiverMask(riverPolygons,photo.bounds);
  const riverLevel=relief.fromAbsolute(24.9)+.28;
  const barge=addBarge(scene,relief.fromAbsolute(25.5)+.28);
  const geometry=water.mesh(new T.MeshBasicMaterial(),'Eau').geometry;
  // Reflector's local +Z is the normal; rotate the geometry and the mesh in
  // opposite directions so the surveyed shores stay exactly where they were.
  geometry.translate(0,-riverLevel,0);
  geometry.rotateX(Math.PI/2);
  const shader={
    uniforms:{
      color:{value:new T.Color()},tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()},
      clock:{value:0},riverLevel:{value:riverLevel},skylineWeight:{value:1},haze:{value:.00030},
      keyDirection:{value:new T.Vector3(-.75,.112,-.42).normalize()},keyStrength:{value:1},
      aerialPhoto:{value:null},aerialBounds:{value:photo.bounds},
      boatPosition:{value:barge.position},boatDirection:{value:barge.direction}
    },
    vertexShader:`uniform mat4 textureMatrix; varying vec3 p; varying vec4 mirrorUV;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        mirrorUV=textureMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:hashGLSL+riverFragment
  };
  const reflector=new Reflector(geometry,{
    clipBias:.001,textureWidth:live?640:960,textureHeight:live?360:540,multisample:live?0:2,shader
  });
  reflector.material.side=T.DoubleSide;
  reflector.material.uniforms.skylineWeight=lighting.skylineWeight;
  reflector.material.uniforms.lightCycle=lighting.lightCycle;
  reflector.material.uniforms.horizonColor=lighting.horizonColor;
  reflector.material.uniforms.aerialPhoto.value=photo.texture;
  reflector.material.uniforms.boatPosition.value=barge.position;
  reflector.rotation.x=-Math.PI/2;
  reflector.position.y=riverLevel;
  reflector.name='Seine et bassins';
  const updateReflection=reflector.onBeforeRender;
  let reflectionDirty=true;
  reflector.onBeforeRender=function(...args){
    if(reflectionDirty&&lighting.skylineWeight.value>.0001)updateReflection.apply(this,args);
  };
  scene.add(reflector);
  return {mask,uniforms:reflector.material.uniforms,updateBarge:barge.update,
    refreshReflection:dirty=>{reflectionDirty=dirty;}};
}

async function getData(name) {
  const result=await fetch(new URL('data/'+name+'.json',import.meta.url));
  if(!result.ok) throw new Error('Donnée manquante : '+name);
  return result.json();
}

async function loadLayers(live) {
  if(live&&typeof DecompressionStream==='function'){
    const result=await fetch(new URL('data/bd-topo.json.gz',import.meta.url));
    if(!result.ok||!result.body)throw new Error('Archive BD TOPO indisponible');
    if(result.headers.get('Content-Encoding')==='gzip')return result.json();
    return new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).json();
  }
  const layers=['batiment','troncon_de_route','surface_hydrographique','zone_de_vegetation'];
  return Promise.all([
    Promise.all(layers.map(getData)),
    Promise.all(layers.map(layer=>getData(layer+'-ouest')))
  ]);
}

export async function loadCityData(live=false) {
  const [layers,reality]=await Promise.all([loadLayers(live),loadReality()]);
  return [...layers,reality];
}

export function buildCity(scene,lighting,data,{live=false}={}) {
  const [[buildings,roads,water,parks],[westBuildings,westRoads,westWater,westParks],{relief,photo}]=data;
  const {mask,uniforms:waterUniforms,updateBarge,refreshReflection}=
    addWater(scene,water.concat(westWater),relief,lighting,photo,live);
  const groundMaterial=surfaceMaterial('surface',photo,.97);
  const configureGround=groundMaterial.onBeforeCompile;
  groundMaterial.onBeforeCompile=shader=>{
    configureGround(shader);
    shader.uniforms.riverMask={value:mask};
    shader.fragmentShader='uniform sampler2D riverMask;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      vec2 shoreUV=(vCityPosition.xz-atlasBounds.xy)*atlasBounds.zw;
      if(all(greaterThan(shoreUV,vec2(0.)))&&all(lessThan(shoreUV,vec2(1.)))&&
        texture2D(riverMask,vec2(shoreUV.x,1.-shoreUV.y)).r>.54)discard;
    `);
  };
  groundMaterial.customProgramCacheKey=()=> 'atlas-ground-with-river';
  const base=new T.Mesh(relief.mesh(),groundMaterial);
  base.receiveShadow=true; base.name='Sol';
  scene.add(base);
  addDistantBlocks(scene,relief);
  const updateBanks=addParks(scene,parks.concat(westParks),relief,lighting,photo);
  const {graphLines:roadGraph,animateTraffic}=addRoads(scene,roads.concat(westRoads),roads.length,relief,photo,live);
  const buildingCount=addBuildings(scene,buildings.concat(westBuildings),relief,photo,lighting);
  return {roadGraph,waterUniforms,buildingCount,relief,animateTraffic,updateBanks,updateBarge,
    refreshReflection,textures:[mask,photo.texture]};
}

import * as T from './vendor/three.module.min.js';

async function read(url){
  const result=await fetch(new URL(url,import.meta.url));
  if(!result.ok)throw Error('Ressource manquante : '+url);
  return result.json();
}
const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
const mix=(a,b,k)=>a+(b-a)*k;
const ALTIMETRY_ORIGIN=47;

function elevation(data){
  const {x0,z0,step,columns,rows,values}=data;
  if(values.length!==columns*rows||!values.every(Number.isFinite))throw Error('Grille altimétrique invalide');
  const x1=x0+(columns-1)*step,z1=z0+(rows-1)*step;
  const heightAt=(x,z)=>{
    const fx=Math.max(0,Math.min(columns-1,(x-x0)/step));
    const fz=Math.max(0,Math.min(rows-1,(z-z0)/step));
    const i=Math.min(columns-2,Math.floor(fx)),j=Math.min(rows-2,Math.floor(fz));
    const u=fx-i,v=fz-j,n=j*columns+i;
    // Sample the same two triangles as the ground mesh so surfaces land on it.
    const a=values[n],b=values[n+1],c=values[n+columns],d=values[n+columns+1];
    const raw=u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
    const outer=Math.max(0,x0-x,x-x1,z0-z,z-z1);
    return mix(raw-ALTIMETRY_ORIGIN,-8,smooth(outer/2100));
  };
  function mesh(){
    const pad=116;
    const nx=columns-1+2*pad,nz=rows-1+2*pad;
    const g=new T.PlaneGeometry(nx*step,nz*step,nx,nz);
    g.rotateX(-Math.PI/2);
    g.translate((x0+x1)/2,0,(z0+z1)/2);
    const a=g.attributes.position;
    const color=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      a.setY(i,heightAt(a.getX(i),a.getZ(i)));
      color.set([.145,.159,.157],i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(color,3));
    g.computeVertexNormals();
    return g;
  }
  return {heightAt,fromAbsolute:h=>h-ALTIMETRY_ORIGIN,mesh};
}

async function imagery(data){
  const {nx,ny,w,h,files,west,east,north,south}=data;
  const canvas=document.createElement('canvas');
  canvas.width=nx*w;canvas.height=ny*h;
  const context=canvas.getContext('2d',{alpha:false});
  if(!context||files.length!==nx*ny)throw Error('Atlas aérien invalide');
  await Promise.all(files.map(async({name,x,y})=>{
    const img=new Image();
    img.src=new URL('data/imagery/'+name,import.meta.url).href;
    await img.decode();
    if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('Dalle aérienne invalide : '+name);
    context.drawImage(img,x*w,y*h);
  }));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.anisotropy=8;
  return {texture,bounds:new T.Vector4(west,north,1/(east-west),1/(south-north))};
}

export async function loadReality(){
  const [relief,photo]=await Promise.all([
    read('data/elevation.json').then(elevation),
    read('data/imagery/atlas.json').then(imagery)
  ]);
  return {relief,photo};
}

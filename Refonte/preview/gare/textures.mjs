import {T, canvasMap, randomSource} from '../projets/geometry.mjs';

// Procedural surfaces for the station. Everything is drawn here: no photograph
// of the real station is embedded.
export function createTextures(renderer) {
  const made=[];
  const make=(w,h,draw,{repeat=true,color=true}={})=>{
    const tex=canvasMap(w,h,draw,renderer);
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    if(!color)tex.colorSpace=T.NoColorSpace;
    made.push(tex);
    return tex;
  };
  const noise=(ctx,w,h,seed,count,a,b,alpha)=>{
    const rng=randomSource(seed);
    for(let i=0;i<count;i++){
      const s=rng()*2.2+.3;
      ctx.fillStyle=rng()<.5?a:b;
      ctx.globalAlpha=alpha*rng();
      ctx.fillRect(rng()*w,rng()*h,s,s);
    }
    ctx.globalAlpha=1;
  };
  const concrete=make(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#8f8d89'; ctx.fillRect(0,0,w,h);
    noise(ctx,w,h,17,5200,'#3d3c3a','#d4d1ca',.5);
    const rng=randomSource(5);
    for(let i=0;i<22;i++){
      ctx.fillStyle='rgba(40,38,35,'+(.03+rng()*.05)+')';
      ctx.fillRect(rng()*w,0,2+rng()*9,h);
    }
  });
  const concreteDark=make(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#5a5956'; ctx.fillRect(0,0,w,h);
    noise(ctx,w,h,23,6000,'#1f1f1e','#8a8883',.45);
  });
  const floorDark=make(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#2c3034'; ctx.fillRect(0,0,w,h);
    noise(ctx,w,h,31,5000,'#15181a','#5a6066',.35);
    ctx.strokeStyle='rgba(8,10,12,.55)'; ctx.lineWidth=2;
    ctx.strokeRect(1,1,w-2,h-2);
  });
  const floorLight=make(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#bcb9b2'; ctx.fillRect(0,0,w,h);
    noise(ctx,w,h,41,4500,'#8d8a83','#e7e4dc',.45);
    ctx.strokeStyle='rgba(80,78,72,.7)'; ctx.lineWidth=3;
    ctx.strokeRect(1.5,1.5,w-3,h-3);
  });
  const tileWhite=make(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#e9e6dd'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#b8b4a9'; ctx.lineWidth=2;
    for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(i*w/4,0);ctx.lineTo(i*w/4,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*h/4);ctx.lineTo(w,i*h/4);ctx.stroke();}
    noise(ctx,w,h,53,600,'#cfcabd','#fbf9f2',.4);
  });
  const terracotta=make(256,128,(ctx,w,h)=>{
    ctx.fillStyle='#a8573a'; ctx.fillRect(0,0,w,h);
    const rng=randomSource(61);
    for(let r=0;r<4;r++)for(let c=0;c<8;c++){
      const x=c*32+(r%2?16:0), y=r*32;
      ctx.fillStyle='hsl('+(14+rng()*8)+',48%,'+(36+rng()*8)+'%)';
      ctx.fillRect(x+1,y+1,30,30);
    }
  });
  const tactile=make(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#c9b98d'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#8f815c';
    for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill();}
  });
  const fluting=make(256,64,(ctx,w,h)=>{
    ctx.fillStyle='#b9bcc0'; ctx.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=8){
      const g=ctx.createLinearGradient(x,0,x+8,0);
      g.addColorStop(0,'#8e9296'); g.addColorStop(.5,'#d6d9dc'); g.addColorStop(1,'#8a8e92');
      ctx.fillStyle=g; ctx.fillRect(x,0,8,h);
    }
  });
  const seat=make(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#233f7a'; ctx.fillRect(0,0,w,h);
    const rng=randomSource(71);
    for(let i=0;i<260;i++){ctx.fillStyle=rng()<.5?'#2e4d92':'#1a2f5d';ctx.fillRect(rng()*w,rng()*h,5,2);}
  });
  const windowTower=make(256,512,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#41596b'); g.addColorStop(1,'#5b7587');
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    const rng=randomSource(83);
    for(let y=0;y<16;y++)for(let x=0;x<8;x++){
      const v=rng();
      ctx.fillStyle='hsl('+(200+v*12)+','+(14+v*10)+'%,'+(40+v*18)+'%)';
      ctx.fillRect(x*32+1,y*32+2,30,27);
      ctx.fillStyle='rgba(255,255,255,'+(.04+v*.06)+')';
      ctx.fillRect(x*32+1,y*32+2,30,8);
    }
    ctx.fillStyle='#1d2a33';
    for(let y=0;y<=16;y++)ctx.fillRect(0,y*32-1,w,3);
  });
  const windowGlow=make(256,512,(ctx,w,h)=>{
    ctx.fillStyle='#000'; ctx.fillRect(0,0,w,h);
    const rng=randomSource(89);
    for(let y=0;y<16;y++)for(let x=0;x<8;x++){
      if(rng()<.42){ctx.fillStyle='hsl('+(38+rng()*14)+',90%,'+(55+rng()*20)+'%)';ctx.fillRect(x*32+2,y*32+3,28,24);}
    }
  });
  const ad=(seed,hue)=>make(256,384,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'hsl('+hue+',70%,38%)'); g.addColorStop(1,'hsl('+(hue+40)+',70%,62%)');
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    const rng=randomSource(seed);
    for(let i=0;i<7;i++){
      ctx.fillStyle='rgba(255,255,255,'+(.08+rng()*.22)+')';
      ctx.beginPath(); ctx.arc(rng()*w,rng()*h,18+rng()*70,0,7); ctx.fill();
    }
  },{repeat:false});
  function sign(width,height,draw){return make(width,height,draw,{repeat:false});}
  return {concrete,concreteDark,floorDark,floorLight,tileWhite,terracotta,tactile,fluting,seat,windowTower,windowGlow,ad,sign,
    dispose(){for(const t of made)t.dispose();}};
}

export function roundel(ctx,x,y,r,fill,text,textColor='#fff'){
  ctx.fillStyle=fill; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
  ctx.fillStyle=textColor; ctx.font='800 '+Math.floor(r*1.15)+'px "DisplayManrope", system-ui, sans-serif';
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,x,y+r*.05);
}

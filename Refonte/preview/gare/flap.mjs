import {T} from '../projets/geometry.mjs';

// Split-flap departure board drawn on a canvas. Each cell cycles through the
// alphabet until it reaches its target, like the mechanical boards in stations.
const ALPHABET=' ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈ0123456789-.:';
const clean=text=>text.toUpperCase().normalize('NFC');

export function createFlapBoard({rows, width=1536, height=768, renderer, title='DÉPARTS'}) {
  const canvas=document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const columns=[{key:'n',len:2,x:.03},{key:'dest',len:13,x:.11},{key:'track',len:2,x:.74},{key:'state',len:9,x:.82}];
  const targets=rows.map(row=>Object.fromEntries(columns.map(c=>[c.key,clean(String(row[c.key]??'')).padEnd(c.len,' ').slice(0,c.len)])));
  const current=targets.map(row=>Object.fromEntries(columns.map(c=>[c.key,[...row[c.key]].map(()=>0)])));
  const start=targets.map(()=>0);
  let lastDraw=-1, settled=false;

  const top=height*.19, rowH=(height-top-height*.05)/rows.length;
  const cellW=width*.0256, cellH=rowH*.74;
  function glyph(x,y,w,h,char,flip){
    ctx.save();
    ctx.fillStyle='#0d0f11';
    ctx.fillRect(x,y,w,h);
    const g=ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,'#24282c'); g.addColorStop(.49,'#181b1e'); g.addColorStop(.51,'#101214'); g.addColorStop(1,'#1d2024');
    ctx.fillStyle=g;
    ctx.fillRect(x+1,y+1,w-2,h-2);
    ctx.fillStyle=flip?'#9aa0a6':'#f1ede2';
    ctx.font='700 '+Math.floor(h*.78)+'px "DisplayManrope", system-ui, sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(char,x+w/2,y+h*.54);
    ctx.fillStyle='#050607';
    ctx.fillRect(x,y+h/2-1,w,2);
    ctx.restore();
  }
  function draw(time){
    ctx.fillStyle='#0a0c0e';
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#f1ede2';
    ctx.font='800 '+Math.floor(height*.085)+'px "DisplayManrope", system-ui, sans-serif';
    ctx.textBaseline='middle'; ctx.textAlign='left';
    ctx.fillText(title,width*.03,height*.095);
    ctx.fillStyle='#ff554d';
    ctx.fillRect(width*.03,height*.165,width*.94,3);
    ctx.font='600 '+Math.floor(height*.034)+'px "DisplayManrope", system-ui, sans-serif';
    ctx.fillStyle='#b9bfc4';
    ctx.textAlign='right';
    ctx.fillText('VOIE',width*.77,height*.095);
    ctx.fillText('ÉTAT',width*.965,height*.095);
    let moving=false;
    rows.forEach((row,i)=>{
      const y=top+i*rowH+(rowH-cellH)/2;
      const age=Math.max(0,time-start[i]);
      for(const c of columns){
        for(let k=0;k<c.len;k++){
          const target=Math.max(0,ALPHABET.indexOf(targets[i][c.key][k]));
          const steps=Math.floor(Math.max(0,age*22-k*.9-i*.7));
          const shown=Math.min(target,steps);
          const flipping=shown<target;
          if(flipping)moving=true;
          current[i][c.key][k]=shown;
          const ch=ALPHABET[flipping?shown:target];
          glyph(width*c.x+k*(cellW+3),y,cellW,cellH,ch===' '?'':ch,flipping&&(steps%2===0));
        }
      }
    });
    texture.needsUpdate=true;
    settled=!moving;
  }
  rows.forEach((row,i)=>{start[i]=i*.22;});
  draw(0);
  return {
    texture,
    // 0..1 reveal: rows start flipping one after another.
    update(reveal){
      const time=reveal*7.5, step=Math.floor(time*24);
      if(step===lastDraw)return;
      lastDraw=step;
      draw(time);
    },
    dispose(){texture.dispose();}
  };
}

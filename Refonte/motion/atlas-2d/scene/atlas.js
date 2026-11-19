/* Original 2D cartography. No images, text, icons, 3D engine or remote assets.
   Every frame is reconstructed from absolute time. Coordinates are logical 1920×1080. */
(() => {
  'use strict';
  const W=1920,H=1080,DURATION=48,TAU=Math.PI*2;
  const P=[{x:0,y:0},{x:920,y:-320},{x:1830,y:190},{x:2760,y:-190},{x:3660,y:260},{x:4590,y:-300},{x:5510,y:160},{x:6440,y:-70}];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function catmull(a,b,c,d,t){const t2=t*t,t3=t2*t;return{x:.5*(2*b.x+(c.x-a.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3),y:.5*(2*b.y+(c.y-a.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)};}
  function route(q){if(q<0){const u=q+1;return{x:mix(-650,0,u),y:mix(170,0,ease(u))};}const i=Math.min(6,Math.floor(q)),u=q>=7?1:q-i;return catmull(P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(7,i+2)],u);}
  const routePoints=[];for(let i=0;i<=1600;i++){const q=-1+i/200;routePoints.push({...route(q),q});}

  // A continuous scalar landscape: marching squares produces genuine contour lines,
  // rather than a succession of concentric circles or three-dimensional objects.
  function field(x,y){
    let f=.46*Math.sin(x*.0021+y*.0014)+.38*Math.cos(y*.0041-x*.00063)+.24*Math.sin(x*.0046-y*.0026)+.12*Math.sin(y*.008+x*.0015);
    for(let k=0;k<P.length;k++){
      const c=P[k],side=k%2?1:-1,dx=(x-c.x-170)/420,dy=(y-c.y-side*430)/300;
      if(Math.abs(dx)<3.2&&Math.abs(dy)<3.2)f+=.8*Math.exp(-dx*dx-dy*dy);
    }
    return f;
  }
  function createTerrain(){
    const x0=-1450,y0=-1260,width=9300,height=2520,step=14;
    const map=document.createElement('canvas');map.width=width;map.height=height;
    const c=map.getContext('2d',{alpha:true});
    const nx=Math.ceil(width/step)+1,ny=Math.ceil(height/step)+1,values=new Float32Array(nx*ny);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)values[j*nx+i]=field(x0+i*step,y0+j*step);
    const paths=[];
    for(let level=-1.12,index=0;level<1.62;level+=.092,index++){
      const path=new Path2D();
      for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
        const v=[values[j*nx+i],values[j*nx+i+1],values[(j+1)*nx+i+1],values[(j+1)*nx+i]];
        const mask=(v[0]>level?1:0)|(v[1]>level?2:0)|(v[2]>level?4:0)|(v[3]>level?8:0);
        if(mask===0||mask===15)continue;
        const pos=[[i*step,j*step],[(i+1)*step,j*step],[(i+1)*step,(j+1)*step],[i*step,(j+1)*step]],cross=[];
        for(let e=0;e<4;e++){const n=(e+1)%4;if((v[e]>level)!==(v[n]>level)){const t=(level-v[e])/(v[n]-v[e]);cross.push([mix(pos[e][0],pos[n][0],t),mix(pos[e][1],pos[n][1],t)]);}}
        for(let n=0;n<cross.length-1;n+=2){path.moveTo(...cross[n]);path.lineTo(...cross[n+1]);}
      }
      const major=index%5===0;
      c.strokeStyle=major?'rgba(49,129,179,.47)':'rgba(26,79,125,.62)';c.lineWidth=major?1.65:.9;c.lineCap='round';c.stroke(path);
      paths.push(path);
    }
    return{canvas:map,x:x0,y:y0,width,height,paths};
  }
  function routePath(to,from=-1){const path=new Path2D();let started=false;for(const p of routePoints){if(p.q<from)continue;if(p.q>to)break;if(!started){path.moveTo(p.x,p.y);started=true;}else path.lineTo(p.x,p.y);}const end=route(to);if(started)path.lineTo(end.x,end.y);return path;}
  function glow(c,path,color,width,blur,alpha=1){c.save();c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=blur;c.stroke(path);c.restore();}

  class AtlasMotion {
    constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.terrain=createTerrain();this.route=routePath(7);this.lastTime=0;this.draw(0);}
    state(time){
      const t=clamp(time,0,DURATION),k=Math.min(7,Math.floor(t/6)),local=t-k*6;
      const travel=k<7?ease((local-3.5)/2.5):0,q=k+travel,center=route(q);
      const start=ease(t/2.6),zoom=mix(.78,1,start)*(1-.055*Math.sin(Math.PI*travel));
      const focusX=1220+30*Math.sin(q*.9),focusY=555+35*Math.sin(q*1.4);
      return{t,k,local,q,center,zoom,focusX,focusY,head:t<2.8?mix(-1,0,ease(t/2.8)):q};
    }
    draw(time){
      const c=this.ctx,s=this.state(time),{t,k,local,q,center,zoom,focusX,focusY}=s;this.lastTime=t;
      c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowBlur=0;c.setLineDash([]);
      c.fillStyle='#030a1c';c.fillRect(0,0,W,H);
      const wash=c.createRadialGradient(1380,450,20,1250,540,1120);wash.addColorStop(0,'#0a2440');wash.addColorStop(.46,'#07162e');wash.addColorStop(1,'#030a1c');c.fillStyle=wash;c.fillRect(0,0,W,H);
      c.save();c.translate(focusX,focusY);c.scale(zoom,zoom);c.translate(-center.x,-center.y);
      // Tonal land masses remain flat and subdued, with a different geography at each stop.
      for(let i=Math.max(0,k-2);i<=Math.min(7,k+2);i++){
        const p=P[i],off=i%2?350:-390;
        const g=c.createRadialGradient(p.x+230,p.y+off,12,p.x+160,p.y+off,600);
        g.addColorStop(0,i%3===1?'rgba(55,42,128,.16)':'rgba(9,106,151,.18)');g.addColorStop(.55,'rgba(12,58,103,.10)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(p.x-580,p.y+off-650,1400,1300);
      }
      c.drawImage(this.terrain.canvas,this.terrain.x,this.terrain.y);
      // A few selected contour elevations carry a restrained violet/cyan accent.
      c.save();c.translate(this.terrain.x,this.terrain.y);
      c.strokeStyle='rgba(82,121,210,.17)';c.lineWidth=2;c.stroke(this.terrain.paths[13]);
      c.strokeStyle='rgba(60,180,209,.20)';c.lineWidth=1.8;c.stroke(this.terrain.paths[21]);c.restore();

      // Unlit itinerary ahead; the arriving stroke is the single dominant moving element.
      c.strokeStyle='rgba(76,150,192,.14)';c.lineWidth=1.5;c.setLineDash([3,13]);c.stroke(this.route);c.setLineDash([]);
      const drawn=routePath(s.head);
      glow(c,drawn,'#47d8ff',11,0,.055);
      glow(c,drawn,'#39d4f8',3.1,13,.70);
      glow(c,drawn,'#b7f9ff',1.15,0,.88);
      const trail=routePath(s.head,Math.max(-1,s.head-.17));glow(c,trail,'#86f4ff',4.0,20,.65);

      for(let i=Math.max(0,k-1);i<=Math.min(7,k+2);i++){
        const p=P[i],arrived=clamp((t-i*6)/.9),active=Math.max(0,1-Math.abs(q-i));
        const branches=new Path2D();
        branches.moveTo(p.x+13,p.y);branches.bezierCurveTo(p.x+105,p.y-12,p.x+115,p.y-170,p.x+240,p.y-180);
        branches.moveTo(p.x-12,p.y);branches.bezierCurveTo(p.x-115,p.y+40,p.x-120,p.y+210,p.x-255,p.y+230);
        c.setLineDash([2,9]);c.strokeStyle=`rgba(73,148,202,${.10+.16*active*arrived})`;c.lineWidth=1.2;c.stroke(branches);c.setLineDash([]);
        for(const [dx,dy]of[[240,-180],[-255,230]]){c.beginPath();c.arc(p.x+dx,p.y+dy,4,0,TAU);c.strokeStyle=`rgba(97,163,225,${.20+.32*active*arrived})`;c.lineWidth=1.3;c.stroke();}
        if(t<i*6-.1){c.beginPath();c.arc(p.x,p.y,7,0,TAU);c.strokeStyle='rgba(85,145,185,.27)';c.lineWidth=1;c.stroke();continue;}
        const radius=12+3*(1-ease(arrived));
        c.fillStyle='#06162a';c.beginPath();c.arc(p.x,p.y,radius,0,TAU);c.fill();
        c.strokeStyle=`rgba(116,238,255,${.45+.45*active})`;c.lineWidth=1.7;c.stroke();
        c.beginPath();c.arc(p.x,p.y,3.3,0,TAU);c.fillStyle='#b6faff';c.shadowBlur=14*active;c.shadowColor='#44ddff';c.fill();c.shadowBlur=0;
        if(active>.4){
          const pulse=clamp((local-.2)/2.4),a=Math.sin(pulse*Math.PI)*.33*active;
          c.beginPath();c.arc(p.x,p.y,17+38*ease(pulse),0,TAU);c.strokeStyle=`rgba(88,219,255,${a})`;c.lineWidth=1;c.stroke();
          const halo=c.createRadialGradient(p.x,p.y,0,p.x,p.y,180);halo.addColorStop(0,`rgba(20,195,237,${.065*active})`);halo.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=halo;c.fillRect(p.x-180,p.y-180,360,360);
        }
      }
      // No particle swarm: one moving light marks the end of the route.
      const tip=route(s.head),intro=ease(t/.7);c.globalAlpha=intro;
      const h=c.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,44);h.addColorStop(0,'rgba(82,230,255,.28)');h.addColorStop(1,'rgba(36,157,255,0)');c.fillStyle=h;c.fillRect(tip.x-44,tip.y-44,88,88);
      c.beginPath();c.arc(tip.x,tip.y,4,0,TAU);c.fillStyle='#ddffff';c.shadowColor='#58edff';c.shadowBlur=18;c.fill();c.shadowBlur=0;
      c.restore();

      // Quiet left-hand area belongs to the future website, not to this film.
      const quiet=c.createLinearGradient(0,0,1130,0);quiet.addColorStop(0,'rgba(3,10,28,1)');quiet.addColorStop(.46,'rgba(3,10,28,.96)');quiet.addColorStop(.74,'rgba(3,10,28,.74)');quiet.addColorStop(1,'rgba(3,10,28,0)');c.fillStyle=quiet;c.fillRect(0,0,1130,H);
      const edge=c.createLinearGradient(0,0,0,H);edge.addColorStop(0,'rgba(2,7,20,.56)');edge.addColorStop(.22,'rgba(2,7,20,0)');edge.addColorStop(.8,'rgba(2,7,20,0)');edge.addColorStop(1,'rgba(2,7,20,.52)');c.fillStyle=edge;c.fillRect(0,0,W,H);
    }
  }
  AtlasMotion.duration=DURATION;AtlasMotion.fps=30;AtlasMotion.width=W;AtlasMotion.height=H;AtlasMotion.points=P;
  window.AtlasMotion=AtlasMotion;
})();

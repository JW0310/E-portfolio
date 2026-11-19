/* Scroll-driven camera and route, with an IGN orthophoto and a drawn fallback. */
(() => {
  'use strict';

  const W = 1920, H = 1080, DURATION = 64, SECTION = 8, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = value => {
    const v = clamp(value);
    return v * v * v * (v * (v * 6 - 15) + 10);
  };
  const point = (x, y) => ({x, y});
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const between = (a, b, u) => point(mix(a.x, b.x, u), mix(a.y, b.y, u));
  const hash = (x, y, salt = 0) => {
    let n = Math.imul(x + 83, 374761393) ^ Math.imul(y + 197, 668265263) ^ Math.imul(salt + 1, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };

  // An invented street plan: uneven blocks and seven distinct, rounded detours.
  // Stops lie on straight streets so two adjacent legs share their tangent.
  const X = [-1700,-1470,-1240,-990,-730,-480,-250,0,210,420,620,820,1040,1270,1480,1700,1910,2140,2370,2610,2830,3070,3300,3540,3780,4000,4230,4470,4700,4940,5180,5410,5650,5900,6150,6400,6650,6900,7150,7400,7650];
  const Y = [-1570,-1360,-1150,-930,-710,-500,-290,-80,130,340,550,760,980,1210,1450,1690];
  const P = [point(0,130),point(820,-290),point(1700,340),point(2610,-80),point(3540,130),point(4470,-500),point(5410,130),point(6400,-80)];
  const corners = [
    [[0,130],[210,130],[210,-80],[620,-80],[620,-290],[820,-290]],
    [[820,-290],[1040,-290],[1040,130],[1480,130],[1480,340],[1700,340]],
    [[1700,340],[1910,340],[1910,-80],[2370,-80],[2610,-80]],
    [[2610,-80],[2830,-80],[2830,-290],[3300,-290],[3300,130],[3540,130]],
    [[3540,130],[3780,130],[3780,-80],[4000,-80],[4000,-500],[4470,-500]],
    [[4470,-500],[4700,-500],[4700,-80],[5180,-80],[5180,130],[5410,130]],
    [[5410,130],[5650,130],[5650,340],[6150,340],[6150,-80],[6400,-80]]
  ].map(leg => leg.map(([x,y]) => point(x,y)));

  function bakeLeg(vertices, index) {
    const samples = [{...vertices[0], length: 0}];
    const add = p => {
      const previous = samples[samples.length - 1];
      const d = distance(previous, p);
      if (d > .00001) samples.push({...p, length: previous.length + d});
    };
    const lineTo = end => {
      const start = samples[samples.length - 1], steps = Math.max(1, Math.ceil(distance(start, end) / 7));
      for (let j = 1; j <= steps; j++) add(between(start, end, j / steps));
    };
    for (let i = 1; i < vertices.length - 1; i++) {
      const a = vertices[i - 1], b = vertices[i], d = vertices[i + 1];
      const incoming = distance(a, b), outgoing = distance(b, d);
      const cross = (b.x-a.x)*(d.y-b.y) - (b.y-a.y)*(d.x-b.x);
      if (Math.abs(cross) < .001) { lineTo(b); continue; }
      const radius = Math.min(42, incoming * .26, outgoing * .26);
      const entry = between(b, a, radius / incoming), exit = between(b, d, radius / outgoing);
      lineTo(entry);
      for (let step = 1; step <= 18; step++) {
        const u = step / 18, v = 1 - u;
        add(point(v*v*entry.x+2*v*u*b.x+u*u*exit.x, v*v*entry.y+2*v*u*b.y+u*u*exit.y));
      }
    }
    lineTo(vertices[vertices.length - 1]);
    const length = samples[samples.length - 1].length;
    for (const p of samples) p.q = index + p.length / length;
    return {samples, length};
  }

  function makeItinerary(vertices) {
    const legs = vertices.map(bakeLeg);
    return {
      legs,
      stops: [vertices[0][0], ...vertices.map(leg => leg.at(-1))],
      samples: legs.flatMap((leg, i) => i ? leg.samples.slice(1) : leg.samples)
    };
  }

  const drawnItinerary = makeItinerary(corners);

  // Convert WGS84 positions into pixels of the local EPSG:3857 WMS export.
  const extent = [245570.7966899615, 6248432.792549269, 259151.77456674085, 6260450.960110602];
  function orthoPixel([longitude, latitude]) {
    const x = 6378137 * longitude * Math.PI / 180;
    const y = 6378137 * Math.asinh(Math.tan(latitude * Math.PI / 180));
    return point(
      (x - extent[0]) / (extent[2] - extent[0]) * 4096,
      (extent[3] - y) / (extent[3] - extent[1]) * 3625
    );
  }

  // An editorial route along the Grande Arche axis, then down to the Seine.
  const geographicItinerary = makeItinerary([
    [[2.2368,48.8926],[2.2408,48.8914],[2.2445,48.8902],[2.2494,48.8886]],
    [[2.2494,48.8886],[2.2533,48.8873],[2.2582,48.8859]],
    [[2.2582,48.8859],[2.2660,48.8833],[2.2740,48.8807]],
    [[2.2740,48.8807],[2.2804,48.8788],[2.2847,48.8771]],
    [[2.2847,48.8771],[2.2902,48.8753],[2.2950,48.8738]],
    [[2.2950,48.8738],[2.2935,48.8706],[2.2897,48.8670],[2.2873,48.8629]],
    [[2.2873,48.8629],[2.2895,48.8614],[2.2921,48.8597],[2.2945,48.8583]]
  ].map(leg => leg.map(orthoPixel)));
  const places = ['Grande Arche', 'Esplanade de La Défense', 'Pont de Neuilly', 'Les Sablons',
    'Porte Maillot', 'Arc de Triomphe', 'Trocadéro', 'Tour Eiffel'];
  const aerialZoom = [1.67, 1.78, 1.38, 1.76, 1.32, 1.92, 1.53, 1.63];
  const aerialOffset = [0, 17, -38, 32, -28, 9, -23, 24];

  function route(value, itinerary) {
    const q = clamp(value, 0, 7), index = Math.min(6, Math.floor(q));
    const leg = itinerary.legs[index], target = (q - index) * leg.length, samples = leg.samples;
    let lo = 0, hi = samples.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >>> 1;
      if (samples[mid].length < target) lo = mid; else hi = mid;
    }
    const a = samples[lo], b = samples[hi];
    return between(a, b, clamp((target-a.length)/(b.length-a.length)));
  }

  function routePath(itinerary, to, from = 0) {
    const start = clamp(from, 0, 7), end = clamp(to, start, 7), path = new Path2D();
    const origin = route(start, itinerary);
    path.moveTo(origin.x, origin.y);
    for (const p of itinerary.samples) {
      if (p.q <= start) continue;
      if (p.q >= end) break;
      path.lineTo(p.x, p.y);
    }
    const tip = route(end, itinerary);
    path.lineTo(tip.x, tip.y);
    return path;
  }

  function roundedRect(path, x, y, width, height, r = 8) {
    r = Math.min(r, width / 2, height / 2);
    path.moveTo(x+r, y);
    path.lineTo(x+width-r, y); path.quadraticCurveTo(x+width, y, x+width, y+r);
    path.lineTo(x+width, y+height-r); path.quadraticCurveTo(x+width, y+height, x+width-r, y+height);
    path.lineTo(x+r, y+height); path.quadraticCurveTo(x, y+height, x, y+height-r);
    path.lineTo(x, y+r); path.quadraticCurveTo(x, y, x+r, y);
    path.closePath();
  }

  function createCity() {
    const minor = new Path2D(), major = new Path2D(), parcels = new Path2D();
    const blocks = [new Path2D(),new Path2D(),new Path2D()], parks = new Path2D(), parkLines = new Path2D();
    for (let i = 0; i < X.length; i++) {
      const path = i % 5 === 2 ? major : minor;
      path.moveTo(X[i], Y[0]); path.lineTo(X[i], Y[Y.length-1]);
    }
    for (let j = 0; j < Y.length; j++) {
      const path = j % 4 === 1 ? major : minor;
      path.moveTo(X[0], Y[j]); path.lineTo(X[X.length-1], Y[j]);
    }
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const inset = 27, x = X[i]+inset, y = Y[j]+inset;
      const width = X[i+1]-X[i]-2*inset, height = Y[j+1]-Y[j]-2*inset;
      if (hash(i,j,2) > .89) {
        roundedRect(parks,x,y,width,height,15);
        // Small inset contours read as park paths, never as a topographic field.
        roundedRect(parkLines,x+14,y+14,width-28,height-28,12);
        continue;
      }
      const tone = Math.floor(hash(i,j,3)*3), layout = hash(i,j,4);
      if (layout < .29) {
        roundedRect(blocks[tone],x,y,width,height,9);
        roundedRect(parcels,x+15,y+15,width-30,height-30,5);
      } else if (layout < .69) {
        const split = .38 + hash(i,j,5)*.24, gap = 12;
        roundedRect(blocks[tone],x,y,width*split-gap/2,height,7);
        roundedRect(blocks[(tone+1)%3],x+width*split+gap/2,y,width*(1-split)-gap/2,height,7);
      } else {
        const gap = 12, nx = width > 210 ? 3 : 2, ny = 2;
        for(let a=0;a<nx;a++) for(let b=0;b<ny;b++) {
          const cellW=(width-gap*(nx-1))/nx,cellH=(height-gap*(ny-1))/ny;
          roundedRect(blocks[(tone+a+b)%3],x+a*(cellW+gap),y+b*(cellH+gap),cellW,cellH,6);
        }
      }
    }
    return {minor,major,blocks,parcels,parks,parkLines};
  }

  function glow(c, path, color, width, blur, alpha = 1) {
    c.save(); c.globalAlpha=alpha; c.lineCap='round'; c.lineJoin='round';
    c.strokeStyle=color; c.lineWidth=width; c.shadowColor=color; c.shadowBlur=blur;
    c.stroke(path); c.restore();
  }

  class AtlasMotion {
    constructor(canvas, aerial = null) {
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d',{alpha:false});
      if (!this.ctx) throw new Error('AtlasMotion requires a 2D canvas context.');
      this.aerial = aerial;
      this.city=createCity();
      this.drawnRoute=routePath(drawnItinerary, 7);
      this.aerialRoute=routePath(geographicItinerary, 7);
      this.lastTime=0;
      this.draw(0);
    }

    state(time, opening = 1) {
      const finiteTime=Number.isFinite(time)?time:0;
      const t=clamp(finiteTime,0,DURATION),k=Math.min(7,Math.floor(t/SECTION)),local=t-k*SECTION;
      const travel=k<7?ease((local-5.4)/2.6):0,q=k+travel;
      const photo = Boolean(this.aerial?.naturalWidth);
      const itinerary = photo ? geographicItinerary : drawnItinerary;
      const next = Math.min(7, k + 1);
      const drift = Math.sin(Math.PI * travel);
      const settling = photo ? Math.sin(Math.PI * clamp(local / 5.4)) ** 2 : 0;
      let center = route(q, itinerary);
      let zoom = photo ? mix(aerialZoom[k], aerialZoom[next], travel) + .08 * settling : 1;
      let focusX = 1500 - 180 * drift * drift;
      let focusY = 550 - 18 * drift * drift + (photo ? mix(aerialOffset[k], aerialOffset[next], travel) : 0);
      zoom *= 1 - .055 * drift * drift;
      if (photo && opening < 1) {
        const approach = ease((opening - .53) / .47);
        center = between(point(1700, 1500), center, approach);
        zoom = mix(.72, zoom, approach);
        focusX = mix(960, focusX, approach);
        focusY = mix(540, focusY, approach);
      }
      const bearing = photo ? .44 * (1 - ease((opening - .3) / .6)) : 0;
      return {t,k,local,q,center,zoom,focusX,focusY,bearing,head:q,photo,itinerary,place:places[k]};
    }

    draw(time, opening = 1) {
      const c=this.ctx,s=this.state(time, opening),{t,q,center,zoom,focusX,focusY,photo,itinerary}=s;
      this.lastTime=t;
      // Physical canvas size may change for DPR; the composition always uses W × H.
      c.setTransform(this.canvas.width/W,0,0,this.canvas.height/H,0,0);
      c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.shadowBlur=0;
      c.setLineDash([]); c.lineCap='round'; c.lineJoin='round';
      c.fillStyle='#030a1c'; c.fillRect(0,0,W,H);
      const wash=c.createRadialGradient(1510,490,0,1450,540,1060);
      wash.addColorStop(0,'#0b2640'); wash.addColorStop(.5,'#07172c'); wash.addColorStop(1,'#030a1c');
      c.fillStyle=wash; c.fillRect(0,0,W,H);

      c.save(); c.translate(focusX,focusY); c.rotate(s.bearing); c.scale(zoom,zoom); c.translate(-center.x,-center.y);
      if (photo) {
        c.drawImage(this.aerial, 0, 0, 4096, 3625);
        c.fillStyle = 'rgba(7,20,36,.28)';
        c.fillRect(0, 0, 4096, 3625);
      } else {
      const city=this.city;
      const tones=['rgba(22,52,76,.45)','rgba(20,47,72,.37)','rgba(28,56,78,.30)'];
      city.blocks.forEach((path,i)=>{
        c.fillStyle=tones[i]; c.fill(path);
        c.strokeStyle='rgba(68,110,140,.14)'; c.lineWidth=.8; c.stroke(path);
      });
      c.fillStyle='rgba(16,66,70,.20)'; c.fill(city.parks);
      c.strokeStyle='rgba(46,112,119,.17)'; c.lineWidth=.8; c.stroke(city.parkLines);
      c.strokeStyle='rgba(69,106,135,.13)'; c.lineWidth=.7; c.stroke(city.parcels);

      // Restrained double edges make actual streets legible beneath the itinerary.
      c.strokeStyle='rgba(55,105,140,.20)'; c.lineWidth=15; c.stroke(city.minor);
      c.strokeStyle='#081a2e'; c.lineWidth=11.5; c.stroke(city.minor);
      c.strokeStyle='rgba(62,120,153,.25)'; c.lineWidth=22; c.stroke(city.major);
      c.strokeStyle='#0a2035'; c.lineWidth=18; c.stroke(city.major);
      c.strokeStyle='rgba(61,114,148,.12)'; c.lineWidth=.8; c.stroke(city.major);
      }

      // The selected road exists in the map; only its travelled part lights up.
      const line = photo ? this.aerialRoute : this.drawnRoute;
      c.globalAlpha = ease((opening - .82) / .18);
      const routeAlpha = c.globalAlpha;
      c.strokeStyle=photo?'rgba(3,15,28,.42)':'rgba(40,95,128,.25)'; c.lineWidth=photo?7:20; c.stroke(line);
      if (!photo) {
        c.strokeStyle='#0a2035'; c.lineWidth=16; c.stroke(line);
      }
      c.strokeStyle='rgba(78,145,174,.20)'; c.lineWidth=1.2;
      c.setLineDash([2,12]); c.stroke(line); c.setLineDash([]);
      const drawn=routePath(itinerary, s.head);
      glow(c,drawn,'#35c7f3',12,0,.065*routeAlpha);
      glow(c,drawn,'#41d4f5',photo?2.2:3.1,12,.74*routeAlpha);
      glow(c,drawn,'#b8f8ff',1.05,0,.84*routeAlpha);
      if (s.head>0) glow(c,routePath(itinerary,s.head,Math.max(0,s.head-.12)),'#8ff4ff',3.5,17,.65*routeAlpha);

      for (let i=0;i<itinerary.stops.length;i++) {
        const p=itinerary.stops[i],active=Math.max(0,1-Math.abs(q-i)),arrived=t>=i*SECTION;
        if (!arrived) {
          c.beginPath(); c.arc(p.x,p.y,6.5,0,TAU);
          c.fillStyle='#0a2035'; c.fill(); c.strokeStyle='rgba(93,153,184,.40)'; c.lineWidth=1.2; c.stroke();
          continue;
        }
        c.beginPath(); c.arc(p.x,p.y,12,0,TAU); c.fillStyle='#071b2e'; c.fill();
        c.strokeStyle=`rgba(123,233,250,${.42+.45*active})`; c.lineWidth=1.6; c.stroke();
        c.beginPath(); c.arc(p.x,p.y,3.2,0,TAU); c.fillStyle='#bcf9ff'; c.fill();
        if (active>.4) {
          const age=t-i*SECTION,pulse=clamp(age/2.4),alpha=Math.sin(pulse*Math.PI)*.29*active;
          c.beginPath(); c.arc(p.x,p.y,18+35*ease(pulse),0,TAU);
          c.strokeStyle=`rgba(88,219,255,${alpha})`; c.lineWidth=1; c.stroke();
        }
      }

      // One light, already at the origin on frame zero. Never a navigation arrow.
      const tip=route(s.head, itinerary),halo=c.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,48);
      halo.addColorStop(0,'rgba(82,230,255,.28)'); halo.addColorStop(1,'rgba(36,157,255,0)');
      c.fillStyle=halo; c.fillRect(tip.x-48,tip.y-48,96,96);
      c.beginPath(); c.arc(tip.x,tip.y,4.1,0,TAU); c.fillStyle='#deffff';
      c.shadowColor='#58edff'; c.shadowBlur=18; c.fill(); c.shadowBlur=0;
      c.restore();

      // HTML owns the calm left side; the current light remains on the right.
      const quiet=c.createLinearGradient(0,0,1390,0);
      quiet.addColorStop(0,photo?'rgba(3,10,28,.65)':'rgba(3,10,28,1)');
      quiet.addColorStop(.62,photo?'rgba(3,10,28,.44)':'rgba(3,10,28,.98)');
      quiet.addColorStop(.82,photo?'rgba(3,10,28,.14)':'rgba(3,10,28,.90)');
      quiet.addColorStop(.94,photo?'rgba(3,10,28,.04)':'rgba(3,10,28,.40)');
      quiet.addColorStop(1,'rgba(3,10,28,0)'); c.fillStyle=quiet; c.fillRect(0,0,1390,H);
      const edge=c.createLinearGradient(0,0,0,H);
      edge.addColorStop(0,'rgba(2,7,20,.48)'); edge.addColorStop(.20,'rgba(2,7,20,0)');
      edge.addColorStop(.81,'rgba(2,7,20,0)'); edge.addColorStop(1,'rgba(2,7,20,.49)');
      c.fillStyle=edge; c.fillRect(0,0,W,H);
      return s;
    }
  }

  AtlasMotion.duration=DURATION; AtlasMotion.fps=30; AtlasMotion.width=W; AtlasMotion.height=H;
  AtlasMotion.points=P.map(p=>({...p}));
  window.AtlasMotion=AtlasMotion;
})();

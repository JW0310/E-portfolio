import * as T from './vendor/three.module.min.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = value => Math.min(1, Math.max(0, value));
const smooth = (time, start, end) => {
  const t = clamp((time - start) / (end - start));
  return t * t * (3 - 2 * t);
};
const random = seed => {
  const value = Math.sin(seed * 173.31 + 43.17) * 43758.5453;
  return value - Math.floor(value);
};
const scene = new T.Scene();
scene.background = new T.Color('#101f32');
scene.fog = new T.FogExp2('#18283b', .017);
const camera = new T.PerspectiveCamera(45, innerWidth / innerHeight, .12, 225);
const renderer = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.36;
document.body.append(renderer.domElement);
await Promise.all([document.fonts.load('800 64px Manrope'), document.fonts.load('650 32px Manrope')]);

const moon = new T.DirectionalLight(0xaed7ff, 2.5);
moon.position.set(-16, 20, -9);
const rim = new T.DirectionalLight(0xa4adfa, 1.65);
rim.position.set(13, 8, 11);
scene.add(moon, rim, new T.HemisphereLight(0xb4d6ff, 0x151826, 1.5));

const sky = new T.Mesh(new T.SphereGeometry(170, 40, 20), new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  vertexShader: 'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      float horizon=exp(-abs(d.y-.015)*7.);
      float bloom=pow(max(0.,dot(d,normalize(vec3(.44,.02,-.9)))),10.);
      vec3 ink=mix(vec3(.006,.011,.024),vec3(.023,.050,.090),horizon);
      gl_FragColor=vec4(ink+vec3(.028,.017,.054)*bloom*horizon,1.);
      #include <colorspace_fragment>
    }`
}));
sky.renderOrder = -20;
scene.add(sky);

const dark = new T.MeshStandardMaterial({color: '#101b2a', roughness: .82, metalness: .2});
const slate = new T.MeshStandardMaterial({color: '#213950', roughness: .66, metalness: .45});
const steel = new T.MeshStandardMaterial({color: '#426481', roughness: .43, metalness: .58});
const cobalt = new T.MeshStandardMaterial({color: '#253f61', roughness: .36, metalness: .55});
const copper = new T.MeshStandardMaterial({color: '#9b6451', roughness: .47, metalness: .6});
const ceramic = new T.MeshStandardMaterial({color: '#607b99', roughness: .42, metalness: .46});
const glass = new T.MeshStandardMaterial({
  color: '#4b8fae', transparent: true, opacity: .25, roughness: .28, metalness: .43, depthWrite: false, side: T.DoubleSide
});
const cyan = '#9ad7f5';
const violet = '#b5afff';
const ember = '#f8ad85';
const cube = new T.BoxGeometry(1, 1, 1);
function box(parent, material, x, y, z, w, h, d) {
  const mesh = new T.Mesh(cube, material);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function group(x = 0, y = 0, z = 0) {
  const object = new T.Group();
  object.position.set(x, y, z);
  scene.add(object);
  return object;
}
function line(parent, points, color, opacity = 1) {
  const object = new T.Line(new T.BufferGeometry().setFromPoints(points), new T.LineBasicMaterial({
    color, transparent: opacity < 1, opacity, toneMapped: false
  }));
  parent.add(object);
  return object;
}
function rod(parent, a, b, radius, material) {
  const direction = b.clone().sub(a);
  const object = new T.Mesh(new T.CylinderGeometry(radius, radius, direction.length(), 7), material);
  object.position.copy(a).lerp(b, .5);
  object.quaternion.setFromUnitVectors(V(0, 1, 0), direction.normalize());
  parent.add(object);
  return object;
}
function lampMaterial(color, opacity = 1) {
  return new T.MeshBasicMaterial({color, toneMapped: false, transparent: opacity < 1, opacity});
}

const haloCanvas = document.createElement('canvas');
haloCanvas.width = haloCanvas.height = 128;
const haloContext = haloCanvas.getContext('2d');
const glow = haloContext.createRadialGradient(64, 64, 1, 64, 64, 64);
glow.addColorStop(0, '#ffffffcf');
glow.addColorStop(.12, '#ffffff63');
glow.addColorStop(.48, '#ffffff16');
glow.addColorStop(1, '#ffffff00');
haloContext.fillStyle = glow;
haloContext.fillRect(0, 0, 128, 128);
const haloTexture = new T.CanvasTexture(haloCanvas);
function halo(parent, x, y, z, color, size, opacity) {
  const material = new T.SpriteMaterial({
    map: haloTexture, color, opacity, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
  });
  const object = new T.Sprite(material);
  object.position.set(x, y, z);
  object.scale.set(size, size, 1);
  parent.add(object);
  return object;
}

function plaque(parent, {x, y, z, width, label, headline, note, accent = cyan}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 304;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b1828f5';
  ctx.fillRect(0, 0, 1024, 304);
  ctx.strokeStyle = '#5d7790';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 1021, 301);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 8, 304);
  if (note) {
    ctx.fillRect(49, 58, 28, 4);
    ctx.font = '750 31px Manrope';
    ctx.fillText(label, 92, 70, 865);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '800 69px Manrope';
    ctx.fillText(headline, 45, 173, 929);
    ctx.fillStyle = '#a4bdd4';
    ctx.font = '650 32px Manrope';
    ctx.fillText(note, 49, 246, 920);
  } else {
    ctx.textAlign = 'center';
    ctx.font = '750 46px Manrope';
    ctx.fillText(label, 512, 229, 900);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '800 129px Manrope';
    ctx.fillText(headline, 512, 151, 900);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  const height = width * 304 / 1024;
  box(parent, slate, x, y, z - .085, width + .09, height + .07, .17);
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({map: texture, toneMapped: false}));
  mesh.position.set(x, y, z + .012);
  parent.add(mesh);
  return mesh;
}

const city = group();
box(city, dark, 0, -.83, -90, 420, 1.4, 380);
const seam = new T.LineBasicMaterial({color: '#344d65', transparent: true, opacity: .42});
const segments = [];
for (let x = -60; x <= 60; x += 4) segments.push(x, -.12, 29, x, -.12, -173);
for (let z = -169; z <= 29; z += 4) segments.push(-60, -.12, z, 60, -.12, z);
const grid = new T.BufferGeometry();
grid.setAttribute('position', new T.Float32BufferAttribute(segments, 3));
city.add(new T.LineSegments(grid, seam));

const buildings = [];
const windows = [];
const roofs = [];
const pavements = [];
const linesOnRoad = [];
for (let row = 0; row < 26; row++) {
  for (let column = -7; column <= 7; column++) {
    const seed = row * 31 + column + 10;
    if (Math.abs(column) < 3 && row < 19 || random(seed) < .16) continue;
    const x = column * 5.75 + (random(seed + .1) - .5) * 1.8;
    const z = 21 - row * 8 + (random(seed + .2) - .5) * 2.6;
    const w = 2 + 2.6 * random(seed + .3);
    const d = 2.1 + 3.5 * random(seed + .4);
    const h = .75 + 10 * random(seed + .5) ** 2;
    pavements.push([x, -.095, z, w + .78, .073, d + .91, .55 + random(seed + .9) * .41]);
    buildings.push([x, h / 2, z, w, h, d, .5 + random(seed + .6) * .47]);
    roofs.push([x, h + .07, z, w * .75, .13, d * .76, .7 + random(seed + .7) * .27]);
    roofs.push([x + w * .13, h + .26, z - d * .14, w * .28, .25, d * .29, .71]);
    if (h > 5) {
      roofs.push([x - w * .23, h + .56, z - d * .21, .055, .98, .056, .87]);
      for (let tier = 1.2; tier < h - .5; tier += 2.68) {
        roofs.push([x, tier, z, w + .048, .05, d + .048, .45]);
      }
    }
    for (let floor = .63; floor < h - .2; floor += .67) {
      for (let side = 0; side < 2; side++) {
        for (let cell = -1; cell <= 1; cell++) {
          const rnd = random(seed + floor * 23.7 + cell * 1.49 + side * .7);
          if (rnd < .57) continue;
          windows.push(side === 0
            ? [x + cell * w * .22, floor, z + d / 2 + .018, w * .13, .105, .03, rnd]
            : [x - Math.sign(x) * (w / 2 + .018), floor, z + cell * d * .22, .03, .105, d * .13, rnd]);
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let n = 0; n < 5; n++) {
      linesOnRoad.push([side * 14.2, -.112, 22 - row * 8 - n * 1.6, .057, .02, .66, .5 + .25 * (n === 0)]);
    }
  }
}
function instances(parent, rows, material, color) {
  const mesh = new T.InstancedMesh(cube, material, rows.length);
  const proxy = new T.Object3D();
  rows.forEach(([x, y, z, w, h, d, value], index) => {
    proxy.position.set(x, y, z);
    proxy.scale.set(w, h, d);
    proxy.updateMatrix();
    mesh.setMatrixAt(index, proxy.matrix);
    mesh.setColorAt(index, color(value));
  });
  parent.add(mesh);
}
instances(city, buildings, slate, value => new T.Color(value * .56, value * .71, value));
instances(city, roofs, steel, value => new T.Color(value * .75, value * .84, value));
instances(city, windows, lampMaterial('#ffffff'), value => new T.Color(value > .94 ? '#ad867a' : '#52718e').multiplyScalar(value * .78));
instances(city, pavements, slate, value => new T.Color(value * .64, value * .71, value));
instances(city, linesOnRoad, lampMaterial('#ffffff'), value => new T.Color('#55738c').multiplyScalar(value));

function platform(parent, w, d, material = cobalt) {
  box(parent, dark, 0, .03, 0, w + 1, .24, d + .9);
  box(parent, material, 0, .3, 0, w, .4, d);
  for (const side of [-1, 1]) {
    box(parent, steel, side * (w / 2 - .09), .55, 0, .17, .12, d);
    box(parent, steel, 0, .55, side * (d / 2 - .09), w, .12, .17);
  }
}
function orbit(parent, x, y, z, radius, color, opacity, arc = Math.PI * 2, start = 0) {
  const points = Array.from({length: 101}, (_, index) => {
    const a = start + index / 100 * arc;
    return V(x + Math.cos(a) * radius, y, z + Math.sin(a) * radius);
  });
  return line(parent, points, color, opacity);
}
function revealLine(parent, points, color, radius) {
  const curve = new T.CatmullRomCurve3(points);
  const geometry = new T.TubeGeometry(curve, 144, radius, 5, false);
  const mesh = new T.Mesh(geometry, lampMaterial(color));
  parent.add(mesh);
  return {curve, mesh, full: geometry.index.count};
}
function setReveal(path, progress) {
  path.mesh.geometry.setDrawRange(0, Math.floor(path.full * progress / 30) * 30);
}

const institute = group(3.4, 0, -2.4);
platform(institute, 10.3, 11.5);
box(institute, dark, 0, .64, 0, 7.4, .22, 7.9);
box(institute, slate, 0, .79, 0, 7.1, .16, 7.6);
const labGrid = new T.Group();
institute.add(labGrid);
for (let i = -6; i <= 6; i++) {
  line(labGrid, [V(i * .51, .884, -3.4), V(i * .51, .884, 3.4)], '#7994b9', .35);
  line(labGrid, [V(-3.15, .884, i * .53), V(3.15, .884, i * .53)], '#7994b9', .35);
}
orbit(institute, 0, .9, 0, 2.93, cyan, .69, Math.PI * 1.7, .2);
orbit(institute, 0, .9, 0, 3.22, violet, .39);
const labRing = new T.Group();
labRing.position.set(0, 1.68, 0);
institute.add(labRing);
orbit(labRing, 0, 0, 0, 3.5, cyan, .61, Math.PI * 1.62, .07);
orbit(labRing, 0, .10, 0, 3.53, cyan, .27, Math.PI * 1.56, .12);
for (let i = 0; i < 60; i++) {
  const angle = i * Math.PI * 2 / 60;
  const end = i % 5 === 0 ? 3.39 : 3.46;
  line(labRing, [V(3.56 * Math.cos(angle), 0, 3.56 * Math.sin(angle)),
    V(end * Math.cos(angle), 0, end * Math.sin(angle))], cyan, i % 5 === 0 ? .81 : .33);
}
const points = [];
const dots = new T.SphereGeometry(.056, 8, 6);
for (let i = 0; i < 74; i++) {
  const z = (random(i + 3.2) - .5) * 5.65;
  const x = (random(i + 9.6) - .5) * 5.65;
  const y = 1.15 + random(i + 22.1) * 2.7;
  const color = i % 8 === 0 ? ember : i % 3 === 0 ? violet : cyan;
  const point = new T.Mesh(dots, lampMaterial(color));
  institute.add(point);
  points.push({point, x, y, z, delay: random(i + 6.2)});
}
const trend = revealLine(institute, Array.from({length: 12}, (_, i) =>
  V(-2.72 + i * .49, 1.1 + i * .17 + Math.sin(i * 1.34) * .34, 0.3 + Math.sin(i * .82) * .72)), cyan, .045);
const labGlow = halo(institute, 0, .99, 0, '#5b9dff', 10, .49);
plaque(institute, {x: 0, y: 1.56, z: 5.77, width: 6.6,
  label: '2023–2026  /  IUT PARIS RIVES DE SEINE', headline: 'Science des données', note: 'BUT  ·  STATISTIQUES  /  MODÉLISATION'});

const interchange = group(2.1, 0, -31);
platform(interchange, 13.2, 11.7);
box(interchange, slate, 0, .65, -.2, 10.5, .27, 9.1);
const boards = [];
for (let i = 0; i < 5; i++) {
  const z = 1.74 - i * 1.47;
  const h = 2.5 + i * .42;
  box(interchange, steel, -4.49, 1.02, z, .36, 1.04, .72);
  box(interchange, steel, 4.49, 1.02, z, .36, 1.04, .72);
  box(interchange, slate, 0, h / 2 + .77, z, 8.95, h, .17);
  box(interchange, glass, 0, h / 2 + .77, z + .094, 8.52, h * .87, .037);
  box(interchange, steel, 0, h + .79, z, 9.02, .11, .24);
  for (let row = 1; row <= 5; row++) {
    const y = .84 + row * h / 6;
    line(interchange, [V(-4.22, y, z + .116), V(4.22, y, z + .116)], '#648ca7', .24);
  }
  for (let col = -6; col <= 6; col++) {
    line(interchange, [V(col * .63, .95, z + .118), V(col * .63, h + .61, z + .118)], '#648ca7', .22);
  }
  const bars = Array.from({length: 8}, (_, n) => {
    const base = .9;
    const height = h * (.16 + random(i * 10 + n + 11.4) * .55);
    const material = n % 4 === 3 ? copper : ceramic;
    const bar = box(interchange, material, -3.7 + .5 * n, base, z + .24, .34, 1, .26);
    const light = box(interchange, lampMaterial(n % 4 === 3 ? ember : cyan), bar.position.x, base, z + .24, .34, .035, .26);
    return {bar, light, height, base};
  });
  const graph = revealLine(interchange, Array.from({length: 9}, (_, n) =>
    V(.5 + n * .44, 1.23 + n * .105 + Math.sin(i + n * 1.1) * .31, z + .29)), i === 0 ? ember : cyan, .027);
  boards.push({bars, graph});
}
plaque(interchange, {x: .1, y: 3.87, z: 2.0, width: 7.2, accent: ember,
  label: '2024–2026  /  IMMO MOUSQUETAIRES', headline: 'Consultant Power BI', note: 'ALTERNANCE  ·  TABLEAUX DE BORD  /  MÉTIER'});
const bridgeGlow = halo(interchange, 1.6, 3.2, 2.9, '#8fbaf0', 8, .27);

const present = group(0, 0, -73);
platform(present, 23.2, 13.7);
const towers = [];
function tower(x, z, width, height, depth, color, label, headline, note) {
  const base = new T.Group();
  base.position.set(x, 0, z);
  present.add(base);
  const lit = lampMaterial(color, .78);
  box(base, steel, 0, .74, 0, width + .65, .47, depth + .53);
  box(base, dark, 0, height / 2 + .95, 0, width, height, depth);
  for (let tier = 0; tier < 7; tier++) {
    const y = 1.08 + tier * height / 7;
    box(base, tier % 3 === 0 ? ceramic : slate, 0, y, 0, width + .19, .14, depth + .19);
    box(base, glass, 0, y + height / 15, depth * .503, width * .91, height * .103, .045);
    for (let i = -4; i <= 4; i++) {
      const col = i * width * .098;
      if (random(i + tier * 3.71 + x) < .28) continue;
      box(base, lampMaterial(color, .38 + .38 * random(i * 1.7 + tier + x)), col, y + .36, depth * .509, width * .053, .078, .03);
    }
    for (const side of [-1, 1]) {
      box(base, steel, side * width * .506, y + .37, 0, .04, .28, depth * .91);
    }
  }
  for (const side of [-1, 1]) {
    const pillarX = side * width * .46;
    box(base, cobalt, pillarX, 1 + height * .53, depth * .54, .29, height * 1.08, .32);
    box(base, lit, pillarX, 1.02 + height * .52, depth * .566, .045, height * 1.05, .036);
    rod(base, V(pillarX, .96, depth * .55), V(pillarX, 1.25 + height, -depth * .46), .035, ceramic);
  }
  box(base, ceramic, 0, height + 1.05, 0, width + .36, .27, depth + .3);
  box(base, lit, 0, height + 1.21, depth / 2, width * .93, .037, .063);
  for (let k = 0; k < 3; k++) box(base, slate, -.95 + k * .95, height + 1.34, 0, .47, .46, .9);
  box(base, lit, width * .35, height + 1.56, -.54, .036, .87, .036);
  plaque(base, {x: 0, y: height * .54 + 1.5, z: depth * .591, width: width + 1.07,
    accent: color, label, headline, note});
  const light = halo(base, 0, height + 1.17, depth / 2, color, 7.4, .33);
  towers.push({lit, light});
}
tower(-5.65, -.65, 6.2, 9.4, 6.6, violet,
  'DEPUIS SEPT. 2026  /  FORMATION', 'EMLV', 'MASTER  ·  SI & DATAS');
tower(5.65, -1.3, 6.2, 8.25, 7.15, ember,
  'DEPUIS SEPT. 2026  /  TERRAIN', 'ITME', 'ALTERNANCE  ·  LES MOUSQUETAIRES');
box(present, steel, 0, 3.04, -1.87, 5.45, .27, 1.58);
box(present, glass, 0, 3.55, -1.04, 5.38, .74, .042);
box(present, steel, 0, 4.03, -1.82, 5.45, .13, 1.58);
for (let i = -2; i <= 2; i++) {
  box(present, ceramic, i * 1.17, 3.57, -1.02, .064, .99, .064);
}
const bridgeRail = revealLine(present, [V(-2.67, 4.11, -1), V(0, 4.11, -.97), V(2.67, 4.11, -1)], cyan, .034);

const trailDeck = group();
const education = [
  V(3.4, .9, 1.25), V(1.7, .7, -10), V(-3.9, .64, -18), V(-7.8, .64, -31), V(-8.1, .64, -48),
  V(-6.6, .7, -60), V(-5.6, .9, -68.9), V(-10, .76, -76), V(-8.3, .69, -87),
  V(-4.6, .68, -97), V(-2.1, .71, -107), V(0, .77, -109.38)
];
const work = [
  V(6.8, .67, -16), V(6.5, .67, -23), V(5.1, .98, -29), V(7.4, .66, -37),
  V(9.1, .64, -49), V(7.4, .65, -59), V(5.6, .88, -69.3), V(10.2, .76, -76),
  V(8.35, .69, -87), V(4.6, .68, -97), V(2.1, .71, -107), V(0, .77, -109.38)
];
function rails(points, color) {
  const curve = new T.CatmullRomCurve3(points);
  const ballast = new T.Mesh(new T.TubeGeometry(curve, 180, .095, 4, false), slate);
  ballast.position.y = -.126;
  trailDeck.add(ballast);
  const path = revealLine(trailDeck, points, color, .046);
  for (let n = 1; n < 112; n++) {
    const pos = curve.getPointAt(n / 112);
    if (pos.y > .83) continue;
    const tie = box(trailDeck, n % 5 === 0 ? ceramic : cobalt, pos.x, pos.y - .15, pos.z, .49, .068, .14);
    const tangent = curve.getTangentAt(n / 112);
    tie.rotation.y = Math.atan2(tangent.x, tangent.z);
  }
  const pulse = halo(trailDeck, 0, 0, 0, color, 2.42, .76);
  return {path, pulse};
}
const studyTrail = rails(education, violet);
const workTrail = rails(work, ember);

const horizon = group(0, 0, -114);
platform(horizon, 20.6, 16);
orbit(horizon, 0, .65, 0, 7.8, '#7aace0', .63);
orbit(horizon, 0, .66, 0, 8.5, violet, .58, Math.PI * 1.9, 0);
orbit(horizon, 0, .66, 0, 8.78, cyan, .53, Math.PI * 1.72, .3);
for (let i = 0; i < 36; i++) {
  const a = i * Math.PI * 2 / 36;
  const segment = box(horizon, i % 3 === 0 ? ceramic : slate, Math.cos(a) * 8.93, .67,
    Math.sin(a) * 8.93, i % 3 === 0 ? .32 : .15, .028, .065);
  segment.rotation.y = -a;
}
const beacon = [];
const pillars = [
  [-4.35, .5, 5.25, violet, 'DATA', 'DONNÉES'],
  [0, -.9, 7.1, cyan, 'BI', 'BUSINESS INTELLIGENCE'],
  [4.35, .5, 5.9, ember, 'SI', 'SYSTÈMES D’INFORMATION']
];
for (const [x, z, h, color, headline, note] of pillars) {
  box(horizon, dark, x, .79, z, 3.45, .31, 3.85);
  box(horizon, slate, x, .98 + h / 2, z, 2.54, h, 2.8);
  box(horizon, glass, x, 1 + h / 2, z + 1.43, 2.41, h - .15, .07);
  box(horizon, steel, x, h + 1.05, z, 2.6, .16, 2.92);
  const rimLight = lampMaterial(color, .76);
  box(horizon, rimLight, x, h + 1.16, z + 1.46, 2.55, .042, .044);
  box(horizon, rimLight, x - 1.25, 1 + h / 2, z + 1.47, .036, h, .041);
  plaque(horizon, {x, y: .96 + h * .75, z: z + 1.49, width: 3.52,
    accent: color, label: note, headline});
  beacon.push({light: halo(horizon, x, h + 1.1, z + 1.1, color, 6.4, .4), rimLight});
}
const horizonLink = revealLine(horizon,
  [V(-4.35, 1.18, 1.89), V(-2.1, .91, 3.8), V(0, .77, 4.62), V(2.1, .91, 3.8), V(4.35, 1.18, 1.89)],
  cyan, .04);
const horizonStem = revealLine(horizon, [V(0, .77, 4.62), V(0, .83, 2.4), V(0, 1.14, .54)], cyan, .04);

const shots = [
  [0,  V(-8.4, 6.0, 15.5), V(1.5, 2.05, -3.5)],
  [4,  V(-6.7, 5.5, 11.3), V(1.6, 1.96, -3.6)],
  [8,  V(-5.2, 5.1, 3.0), V(1.1, 2.05, -13.8)],
  [11, V(-4.6, 5.1, -7.1), V(1.4, 2.7, -29.8)],
  [15, V(-4.4, 5.7, -15.4), V(1.0, 2.76, -32)],
  [18, V(-5.5, 6.4, -25), V(.8, 3.18, -41.1)],
  [21, V(-3.2, 7.2, -41.8), V(.6, 4.45, -69)],
  [25, V(-2.8, 8.65, -51.5), V(.3, 5.37, -72.4)],
  [28, V(-1.3, 9.5, -59.3), V(.2, 5.44, -76)],
  [31, V(.14, 10.15, -72), V(.2, 4.97, -100)],
  [34, V(.27, 11.8, -86.3), V(.1, 4.0, -113)],
  [38, V(0, 13.1, -91.5), V(0, 3.25, -114)]
];
function interpolateShot(index, coordinate, progress) {
  const start = shots[index];
  const end = shots[index + 1];
  const previous = shots[Math.max(0, index - 1)];
  const next = shots[Math.min(shots.length - 1, index + 2)];
  const span = end[0] - start[0];
  const inTangent = end[coordinate].clone().sub(previous[coordinate]).multiplyScalar(span / (end[0] - previous[0]));
  const outTangent = next[coordinate].clone().sub(start[coordinate]).multiplyScalar(span / (next[0] - start[0]));
  const t2 = progress * progress;
  const t3 = t2 * progress;
  return start[coordinate].clone().multiplyScalar(2 * t3 - 3 * t2 + 1)
    .addScaledVector(inTangent, t3 - 2 * t2 + progress)
    .addScaledVector(end[coordinate], -2 * t3 + 3 * t2)
    .addScaledVector(outTangent, t3 - t2);
}
const timing = [
  [0, .11, .26, .51, .76, 1], // formation
  [10, .17, .39, .59, .81, 1] // terrain
];
function routeProgress(time, start, samples) {
  const marks = [start, start + 6, 20.1, 26.3, 31.9, 36.4];
  const next = marks.findIndex(mark => time < mark);
  if (next <= 0) return next === 0 ? 0 : 1;
  const fraction = clamp((time - marks[next - 1]) / (marks[next] - marks[next - 1]));
  return T.MathUtils.lerp(samples[next - 1], samples[next], fraction);
}
function draw(time) {
  const t = Math.max(0, Math.min(38, Number(time) || 0));
  let index = shots.findIndex(shot => shot[0] > t) - 1;
  if (index < 0) index = shots.length - 2;
  const part = (t - shots[index][0]) / (shots[index + 1][0] - shots[index][0]);
  camera.position.copy(interpolateShot(index, 1, part));
  camera.lookAt(interpolateShot(index, 2, part));
  camera.rotateZ(Math.sin(t * .21) * .017 * (1 - smooth(t, 31, 38)));
  sky.position.copy(camera.position);

  labRing.rotation.y = t * .13;
  labGlow.material.opacity = .34 + .18 * smooth(t, 0, 4);
  points.forEach(({point, x, y, z, delay}, i) => {
    const rise = .16 + .84 * smooth(t, .5 + delay * 2.15, 4.8 + delay * 2.4);
    point.position.set(x * (1 + .23 * (1 - rise)), .92 + (y - .92) * rise + .08 * Math.sin(t * 1.8 + i), z);
    point.scale.setScalar(.56 + .66 * rise);
  });
  setReveal(trend, smooth(t, .45, 6.9));
  boards.forEach(({bars, graph}, i) => {
    bars.forEach(({bar, light, height, base}, n) => {
      const growth = .025 + .975 * smooth(t, 9.3 + i * .38 + n * .22, 12.65 + i * .55 + n * .23);
      bar.scale.y = height * growth;
      bar.position.y = base + bar.scale.y / 2;
      light.position.y = base + bar.scale.y;
    });
    setReveal(graph, smooth(t, 10.5 + i * .58, 14.45 + i * .72));
  });
  bridgeGlow.material.opacity = .19 + .22 * smooth(t, 9.3, 14.2);

  [studyTrail, workTrail].forEach(({path, pulse}, i) => {
    const [start, ...marks] = timing[i];
    const p = routeProgress(t, start, [0, ...marks]);
    setReveal(path, p);
    path.curve.getPoint(p, pulse.position);
    pulse.material.opacity = .85 * smooth(p, .001, .055) * (1 - smooth(p, .93, 1));
  });

  towers.forEach(({lit, light}, i) => {
    const power = smooth(t, 19.4 + i * .85, 24.3 + i * .61);
    lit.opacity = .26 + .63 * power;
    light.material.opacity = .08 + .52 * power;
  });
  setReveal(bridgeRail, smooth(t, 22.3, 26.4));
  beacon.forEach(({light, rimLight}, i) => {
    const wake = smooth(t, 30.4 + i * .5, 34.5 + i * .5);
    light.material.opacity = .08 + .61 * wake;
    rimLight.opacity = .15 + .77 * wake;
  });
  setReveal(horizonLink, smooth(t, 33.1, 37.4));
  setReveal(horizonStem, smooth(t, 35.1, 37.5));
  renderer.render(scene, camera);
}

window.__seek = draw;
draw(0);
window.__ready = true;

// La montre, générée en code avec l'architecture d'un vrai calibre :
// platine perlée, barillet sous son pont, rouage sous le pont de rouage,
// échappement sous le pont d'ancre, balancier sous son coq, vis bleuies,
// rubis sertis dans des chatons, cadran soleillé, aiguilles dauphine,
// boîtier tourné avec cornes, verre bombé, couronne, fond vissé gravé.
// Unités : le centimètre (montre de 40 mm). Repère local de l'assemblage :
// côté mouvement vers +y ; le cadran est en dessous (-y), 12 h vers +z, 3 h vers +x.
import * as THREE from 'three';
import {
  cotesNormal, perlageNormal, anisotropyMap, dialMap, engraving, bandBump, strapLeather,
} from './textures.js';

const TAU = Math.PI * 2;
const V2 = (x, y) => new THREE.Vector2(x, y);

// ---------------------------------------------------------------------------
// Matières
// ---------------------------------------------------------------------------
export function makeMaterials({ lowEnd }) {
  const circ = anisotropyMap('circular');
  const radial = anisotropyMap('radial');
  const cotes = cotesNormal();
  cotes.repeat.set(3.4, 3.4);
  cotes.center.set(0.5, 0.5);
  cotes.rotation = 0.55;
  const perl = perlageNormal();
  perl.repeat.set(1.8, 1.8);

  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  return {
    polish: P({ color: 0xdfe2e5, metalness: 1, roughness: 0.12 }),
    satin: P({ color: 0xd3d7da, metalness: 1, roughness: 0.32, anisotropy: 0.6, anisotropyRotation: 0 }),
    circular: P({ color: 0xd0d4d7, metalness: 1, roughness: 0.24, anisotropy: 0.9, anisotropyMap: circ }),
    bridge: P({ color: 0xd4d8db, metalness: 1, roughness: 0.2, normalMap: cotes, normalScale: V2(0.32, 0.32) }),
    bevel: P({ color: 0xeceef0, metalness: 1, roughness: 0.14 }),
    plate: P({ color: 0xc7cbce, metalness: 1, roughness: 0.34, normalMap: perl, normalScale: V2(0.45, 0.45) }),
    gilt: P({ color: 0xdcae62, metalness: 1, roughness: 0.22, anisotropy: 0.7, anisotropyMap: circ }),
    giltDark: P({ color: 0xc99a4c, metalness: 1, roughness: 0.3 }),
    blued: P({ color: 0x1f46b0, metalness: 1, roughness: 0.16, iridescence: 0.7, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420 }),
    black: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.6 }),
    ruby: lowEnd
      ? new THREE.MeshStandardMaterial({ color: 0xa3102c, roughness: 0.08, metalness: 0.1, emissive: 0x8a0e24, emissiveIntensity: 0.15 })
      : P({ color: 0xc0142f, roughness: 0.04, metalness: 0, transmission: 0.45, ior: 1.77, thickness: 0.05, attenuationColor: new THREE.Color(0x6a0010), attenuationDistance: 0.08, emissive: 0x8a0e24, emissiveIntensity: 0.1, specularIntensity: 1 }),
    dial: P({ map: dialMap(), color: 0xffffff, metalness: 0.55, roughness: 0.28, anisotropy: 1, anisotropyMap: radial, clearcoat: 1, clearcoatRoughness: 0.04 }),
    dialEdge: P({ color: 0x0d1a3a, metalness: 0.6, roughness: 0.35 }),
    glass: lowEnd
      ? P({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0, metalness: 0, depthWrite: false })
      : P({ color: 0xffffff, transmission: 1, thickness: 0.14, roughness: 0, ior: 1.77, metalness: 0, specularIntensity: 1, attenuationColor: new THREE.Color(0xeaf2ff), attenuationDistance: 3 }),
    thread: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf0c46a), transparent: true, opacity: 0.8 }),
    lugHole: new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.6 }),
  };
}

// ---------------------------------------------------------------------------
// Géométries
// ---------------------------------------------------------------------------
function remapUV(geo, cx, cz, size) {
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - cx) / size + 0.5, (p.getZ(i) - cz) / size + 0.5);
}

// Forme dans le plan XY extrudée vers +z → couchée : épaisseur vers +y, forme y → -z.
function lay(geo, thickness) {
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);
  return geo;
}

// Roue dentée : dents à sommet arrondi, bras évidés avec congés.
export function gearGeometry({ teeth, r, tooth = 0.05, thickness = 0.05, spokes = 0, hub = 0.12, rim = 0.06, saw = false, bevel = 0.006 }) {
  const shape = new THREE.Shape();
  const root = r - tooth;
  const p = TAU / teeth;
  const pt = (rr, a) => [Math.cos(a) * rr, Math.sin(a) * rr];
  for (let i = 0; i < teeth; i++) {
    const a = i * p;
    if (saw) {
      const pts = [pt(root, a), pt(r, a + p * 0.58), pt(r * 0.995, a + p * 0.66), pt(root, a + p * 0.72)];
      pts.forEach(([x, y], j) => (i === 0 && j === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    } else {
      const [x0, y0] = pt(root, a);
      if (i === 0) shape.moveTo(x0, y0); else shape.lineTo(x0, y0);
      const [x1, y1] = pt(r * 0.97, a + p * 0.12);
      shape.lineTo(x1, y1);
      const [cx, cy] = pt(r * 1.02, a + p * 0.25);
      const [x2, y2] = pt(r * 0.97, a + p * 0.38);
      shape.quadraticCurveTo(cx, cy, x2, y2);
      const [x3, y3] = pt(root, a + p * 0.5);
      shape.lineTo(x3, y3);
      const [cx2, cy2] = pt(root * 0.985, a + p * 0.75);
      const [x4, y4] = pt(root, a + p);
      shape.quadraticCurveTo(cx2, cy2, x4, y4);
    }
  }
  shape.closePath();
  if (spokes > 0) {
    const inner = root - rim;
    const span = TAU / spokes;
    const armW = Math.max(0.045, r * 0.1);
    for (let s = 0; s < spokes; s++) {
      const a0 = s * span + armW / inner / 2 + 0.02;
      const a1 = (s + 1) * span - armW / inner / 2 - 0.02;
      const b0 = s * span + armW / hub / 2 + 0.05;
      const b1 = (s + 1) * span - armW / hub / 2 - 0.05;
      const h = new THREE.Path();
      h.absarc(0, 0, inner, a0, a1, false);
      const f = 0.035;
      h.quadraticCurveTo(Math.cos(a1) * (inner - f), Math.sin(a1) * (inner - f), Math.cos(b1) * (hub + f), Math.sin(b1) * (hub + f));
      h.absarc(0, 0, hub, b1, b0, true);
      h.quadraticCurveTo(Math.cos(a0) * (inner - f), Math.sin(a0) * (inner - f), Math.cos(a0) * inner, Math.sin(a0) * inner);
      shape.holes.push(h);
    }
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 6,
  });
  lay(g, thickness);
  remapUV(g, 0, 0, r * 2);
  g.computeVertexNormals();
  return g;
}

// Contour lisse fermé passant par des points (plan x, z de la platine).
function blob(points, holes = [], res = 90) {
  const pts = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, -z, 0)), true, 'centripetal').getPoints(res);
  pts.pop();
  const s = new THREE.Shape(pts.map((v) => V2(v.x, v.y)));
  holes.forEach(([x, z, r]) => {
    const h = new THREE.Path();
    h.absarc(x, -z, r, 0, TAU, true);
    s.holes.push(h);
  });
  return s;
}

// Polygone à coins arrondis (dessin de pont : droites franches + congés).
function roundedPoly(points, r = 0.1, holes = []) {
  const P = points.map(([x, z]) => V2(x, -z));
  const n = P.length;
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const prev = P[(i - 1 + n) % n];
    const cur = P[i];
    const next = P[(i + 1) % n];
    const d1 = cur.clone().sub(prev);
    const d2 = next.clone().sub(cur);
    const rr = Math.min(r, d1.length() * 0.45, d2.length() * 0.45);
    const a = cur.clone().sub(d1.normalize().multiplyScalar(rr));
    const b = cur.clone().add(d2.normalize().multiplyScalar(rr));
    if (i === 0) s.moveTo(a.x, a.y); else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(cur.x, cur.y, b.x, b.y);
  }
  s.closePath();
  holes.forEach(([x, z, hr]) => {
    const h = new THREE.Path();
    h.absarc(x, -z, hr, 0, TAU, true);
    s.holes.push(h);
  });
  return s;
}

// Pont : dessus côtes de Genève, chants anglés polis. Coordonnées absolues de
// la platine → les côtes se suivent d'un pont à l'autre, comme sur un vrai calibre.
function bridgeMesh(M, shape, y, thickness = 0.1, offset = [0, 0]) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 24,
  });
  lay(g, thickness);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + offset[0]) / 4 + 0.5, (p.getZ(i) + offset[1]) / 4 + 0.5);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, [M.bridge, M.bevel]);
  m.position.y = y;
  return m;
}

// Rubis serti dans un chaton doré (vu de dessus).
function jewel(M, x, z, y, r = 0.055) {
  const g = new THREE.Group();
  const chaton = new THREE.Mesh(new THREE.LatheGeometry([V2(r * 0.95, -0.01), V2(r * 1.55, -0.01), V2(r * 1.6, 0.012), V2(r * 1.45, 0.022), V2(r * 1.02, 0.02)], 40), M.gilt);
  g.add(chaton);
  const stone = new THREE.Mesh(new THREE.LatheGeometry([V2(0.012, 0.018), V2(r * 0.35, 0.03), V2(r * 0.8, 0.028), V2(r * 1.0, 0.012), V2(r * 1.0, -0.01)], 40), M.ruby);
  g.add(stone);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), M.black);
  hole.position.y = 0.031;
  g.add(hole);
  g.position.set(x, y, z);
  return g;
}

// Vis à tête bombée fendue, bleuie.
export function screwMesh(M, r = 0.07) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.LatheGeometry([V2(0, 0.055), V2(r * 0.6, 0.05), V2(r * 0.95, 0.032), V2(r, 0.012), V2(r * 0.95, 0), V2(0.02, 0)], 32), M.blued);
  g.add(head);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, 0.03, 0.016), M.black);
  slot.position.y = 0.05;
  g.add(slot);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// Aiguille dauphine facettée (arête centrale), face tournée vers -y.
function dauphine(L, w, t, h) {
  const T = [0, 0, -t];
  const Lb = [-w, 0, 0.06 * L];
  const Rb = [w, 0, 0.06 * L];
  const P = [0, 0, L];
  const Rt = [0, -h, 0.06 * L];
  const Rp = [0, -h * 0.15, L * 0.97];
  return faceted([[T, Lb, Rt], [Lb, Rp, Rt], [Lb, P, Rp], [T, Rt, Rb], [Rb, Rt, Rp], [Rb, Rp, P]], -1);
}

function faceted(tris, ySign) {
  const pos = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  tris.forEach(([p0, p1, p2]) => {
    a.set(...p0); b.set(...p1); c.set(...p2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    if (Math.sign(n.y) !== ySign) pos.push(...p0, ...p2, ...p1);
    else pos.push(...p0, ...p1, ...p2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// Roue de rouage complète (roue + pignon + axe), tournant autour de y.
function wheel(M, { r, teeth, spokes = 4, pinion = 0.14, leaves = 8, mat }) {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  g.add(spin);
  spin.add(new THREE.Mesh(gearGeometry({ teeth, r, tooth: Math.max(0.03, r * 0.065), spokes, hub: Math.max(0.065, r * 0.17), rim: r * 0.09, thickness: 0.035 }), mat));
  const p = new THREE.Mesh(gearGeometry({ teeth: leaves, r: pinion, tooth: pinion * 0.32, thickness: 0.09, bevel: 0.003 }), M.polish);
  p.position.y = -0.065;
  spin.add(p);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), M.polish);
  hub.position.y = 0.03;
  spin.add(hub);
  const arbor = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 12), M.polish);
  arbor.position.y = 0.02;
  spin.add(arbor);
  g.userData.spin = spin;
  return g;
}

const pose = (x, y, z, rx = 0, ry = 0, rz = 0) => ({
  pos: new THREE.Vector3(x, y, z),
  quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
});

// ---------------------------------------------------------------------------
// Positions du calibre (x, z) : la couronne est à 3 h (+x), le barillet près d'elle.
// ---------------------------------------------------------------------------
const B = [0.78, -0.5]; // barillet
const C = [0, 0]; // roue de centre
const T = [-0.55, 0.52]; // moyenne
const F = [-0.95, 0.05]; // petite moyenne
const E = [-1.2, -0.44]; // roue d'échappement
const A = [-0.86, -0.86]; // ancre (pivot)
const BAL = [-0.05, -1.2]; // balancier

export function buildWatch(M, { name, contactLines, bandText }) {
  const parts = [];
  const screws = [];
  const add = (id, obj, home, loose, win, opts = {}) => {
    obj.traverse((o) => {
      if (o.isMesh) {
        o.userData.partId = o.userData.partId || id;
        if (o.userData.noShadow) return;
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    parts.push({ id, obj, home, loose, win, lift: opts.lift ?? 1.4, tweezers: !!opts.tweezers, spin: opts.spin || 0 });
    return obj;
  };
  // Vis : posées par le tournevis après leur pont. Coordonnées dans le repère de l'assemblage.
  const addScrew = (partId, x, z, y, win, r = 0.07) => {
    const m = screwMesh(M, r);
    m.traverse((o) => { if (o.isMesh) o.userData.partId = partId; });
    screws.push({ mesh: m, partId, local: new THREE.Vector3(x, y, z), win });
  };

  // --- 1. Platine perlée
  const plate = new THREE.Group();
  {
    const s = new THREE.Shape();
    s.absarc(0, 0, 1.97, 0, TAU, false);
    [C, T, F, E, A, B, BAL].forEach(([x, z]) => {
      const h = new THREE.Path();
      h.absarc(x, -z, 0.03, 0, TAU, true);
      s.holes.push(h);
    });
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 96 });
    lay(geo, 0.14);
    const p = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4 + 0.5, p.getZ(i) / 4 + 0.5);
    geo.computeVertexNormals();
    plate.add(new THREE.Mesh(geo, [M.plate, M.bevel]));
    [C, T, F, E, A].forEach(([x, z]) => plate.add(jewel(M, x, z, 0.09, 0.045)));
    const sink = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.66, 96), M.bevel);
    sink.rotation.x = -Math.PI / 2;
    sink.position.set(BAL[0], 0.092, BAL[1]);
    plate.add(sink);
  }
  add('platine', plate, pose(0, 0, 0), pose(-11, 0.09, 4.2, 0, 0.6, 0), [1.12, 1.6], { lift: 3 });

  // --- 2. Barillet, pont de barillet, rochet, roue de couronne
  const barrel = new THREE.Group();
  {
    barrel.add(new THREE.Mesh(gearGeometry({ teeth: 80, r: 0.74, tooth: 0.035, thickness: 0.2 }), M.gilt));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.012, 96), M.giltDark);
    lid.position.y = 0.106;
    barrel.add(lid);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.008, 6, 96), M.gilt);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.112;
    barrel.add(ring);
  }
  add('barillet', barrel, pose(B[0], 0.23, B[1]), pose(-6.2, 0.11, -6.8, 0, 1.1, 0), [2.05, 2.34], { tweezers: true });

  const barrelBridge = new THREE.Group();
  {
    const shape = roundedPoly(
      [[0.3, -0.18], [0.5, -0.95], [1.12, -1.2], [1.6, -1.02], [1.9, -0.32], [1.72, 0.22], [1.15, 0.42], [0.62, 0.36]],
      0.16, [[B[0], B[1], 0.06], [1.3, -0.05, 0.03]],
    );
    barrelBridge.add(bridgeMesh(M, shape, 0.46));
    const ratchet = new THREE.Mesh(gearGeometry({ teeth: 42, r: 0.46, tooth: 0.035, thickness: 0.045, saw: true }), M.circular);
    ratchet.position.set(B[0], 0.555, B[1]);
    barrelBridge.add(ratchet);
    const crownW = new THREE.Mesh(gearGeometry({ teeth: 26, r: 0.21, tooth: 0.025, thickness: 0.04 }), M.circular);
    crownW.position.set(1.3, 0.555, -0.05);
    barrelBridge.add(crownW);
    const bigScrew = screwMesh(M, 0.1);
    bigScrew.position.set(B[0], 0.578, B[1]);
    barrelBridge.add(bigScrew);
    const cwScrew = screwMesh(M, 0.06);
    cwScrew.position.set(1.3, 0.578, -0.05);
    barrelBridge.add(cwScrew);
    barrelBridge.userData = { ratchet, crownW, bigScrew, cwScrew };
  }
  [[1.62, -0.75], [1.45, 0.22], [0.5, -0.62]].forEach(([x, z], i) => addScrew('pontBarillet', x, z, 0.53, [2.66 + i * 0.07, 2.73 + i * 0.07]));
  add('pontBarillet', barrelBridge, pose(0, 0, 0), pose(-3.6, -0.34, -8.6, 0, -0.8, 0), [2.4, 2.62], { lift: 2 });

  // --- 3. Rouage
  const centre = wheel(M, { r: 0.62, teeth: 70, spokes: 4, pinion: 0.15, mat: M.gilt });
  const third = wheel(M, { r: 0.5, teeth: 64, spokes: 5, pinion: 0.12, mat: M.gilt });
  const fourth = wheel(M, { r: 0.45, teeth: 60, spokes: 4, pinion: 0.11, mat: M.gilt });
  add('centre', centre, pose(C[0], 0.4, C[1]), pose(5.4, 0.04, 7.1, 0, 0.3, 0), [3.06, 3.18], { tweezers: true });
  add('moyenne', third, pose(T[0], 0.3, T[1]), pose(7.8, 0.04, 2.6, 0, 1.2, 0), [3.32, 3.44], { tweezers: true });
  add('petite', fourth, pose(F[0], 0.35, F[1]), pose(9.4, 0.04, 6.4, 0, 2.2, 0), [3.58, 3.7], { tweezers: true });

  const trainBridge = new THREE.Group();
  {
    const shape = roundedPoly(
      [[0.2, -0.12], [0.2, 0.18], [-0.32, 0.72], [-0.4, 1.3], [-0.98, 1.6], [-1.5, 1.08], [-1.34, 0.3], [-1.12, -0.12], [-0.78, -0.12], [-0.66, 0.26], [-0.36, 0.3], [-0.14, -0.18]],
      0.12, [[C[0], C[1], 0.05], [T[0], T[1], 0.05], [F[0], F[1], 0.05]],
    );
    trainBridge.add(bridgeMesh(M, shape, 0.54));
    [C, T, F].forEach(([x, z]) => trainBridge.add(jewel(M, x, z, 0.605)));
  }
  [[-0.95, 1.22], [-1.24, 0.42], [-0.18, 0.06]].forEach(([x, z], i) => addScrew('pontRouage', x, z, 0.61, [3.86 + i * 0.045, 3.91 + i * 0.045], 0.065));
  add('pontRouage', trainBridge, pose(0, 0, 0), pose(2.2, -0.5, -9.2, 0, 2.4, 0), [3.73, 3.85], { lift: 2 });

  // --- 4. Échappement
  const escape = new THREE.Group();
  {
    const spin = new THREE.Group();
    escape.add(spin);
    spin.add(new THREE.Mesh(gearGeometry({ teeth: 20, r: 0.32, tooth: 0.075, spokes: 4, hub: 0.055, rim: 0.03, saw: true, thickness: 0.03 }), M.polish));
    const p = new THREE.Mesh(gearGeometry({ teeth: 7, r: 0.09, tooth: 0.03, thickness: 0.09, bevel: 0.003 }), M.polish);
    p.position.y = -0.06;
    spin.add(p);
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 12), M.polish));
    escape.userData.spin = spin;
  }
  add('echappement', escape, pose(E[0], 0.28, E[1]), pose(4.8, 0.03, -3.8, 0, 0.4, 0), [4.05, 4.17], { tweezers: true });

  const fork = new THREE.Group();
  {
    const swing = new THREE.Group();
    fork.add(swing);
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0.16);
    s.quadraticCurveTo(-0.24, 0.02, -0.05, 0.03);
    s.lineTo(-0.035, -0.55);
    s.lineTo(-0.06, -0.6);
    s.lineTo(0.06, -0.6);
    s.lineTo(0.035, -0.55);
    s.lineTo(0.05, 0.03);
    s.quadraticCurveTo(0.24, 0.02, 0.3, 0.16);
    s.lineTo(0.25, 0.2);
    s.quadraticCurveTo(0.16, 0.09, 0, 0.1);
    s.quadraticCurveTo(-0.16, 0.09, -0.25, 0.2);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
    lay(g, 0.03);
    g.computeVertexNormals();
    swing.add(new THREE.Mesh(g, M.polish));
    // la forme y → -z : palettes vers -z, fourchette vers +z
    [-1, 1].forEach((sg) => {
      const pal = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.09), M.ruby);
      pal.position.set(sg * 0.27, 0, -0.2);
      pal.rotation.y = sg * 0.5;
      swing.add(pal);
    });
    swing.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 16), M.polish));
    fork.userData.swing = swing;
  }
  // fourchette (+z local) orientée vers le balancier
  const forkYaw = Math.atan2(BAL[0] - A[0], BAL[1] - A[1]);
  add('ancre', fork, pose(A[0], 0.3, A[1], 0, forkYaw, 0), pose(3.4, 0.02, -2.4, 0, 0.8, 0), [4.3, 4.42], { tweezers: true });

  const palletBridge = new THREE.Group();
  {
    const shape = roundedPoly([[-1.5, -0.24], [-1.02, -0.22], [-0.7, -0.66], [-0.7, -1.04], [-1.02, -1.12], [-1.66, -0.82]], 0.1, [[E[0], E[1], 0.05], [A[0], A[1], 0.05]]);
    palletBridge.add(bridgeMesh(M, shape, 0.42, 0.08));
    [E, A].forEach(([x, z]) => palletBridge.add(jewel(M, x, z, 0.475, 0.045)));
  }
  addScrew('pontAncre', -1.33, -0.86, 0.48, [4.6, 4.68], 0.06);
  add('pontAncre', palletBridge, pose(0, 0, 0), pose(5.8, -0.4, -6.2, 0, 1.4, 0), [4.46, 4.57], { lift: 1.6 });

  // --- 5. Balancier-spiral sous son coq
  const balance = new THREE.Group();
  {
    const osc = new THREE.Group();
    balance.add(osc);
    const rimG = new THREE.LatheGeometry([V2(0.5, -0.03), V2(0.57, -0.03), V2(0.58, 0), V2(0.57, 0.03), V2(0.5, 0.03), V2(0.49, 0), V2(0.5, -0.03)], 128);
    osc.add(new THREE.Mesh(rimG, M.gilt));
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.5), M.gilt);
      const a = (i / 3) * TAU;
      arm.position.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
      arm.rotation.y = a;
      osc.add(arm);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.15;
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 12), M.gilt);
      sc.rotation.z = Math.PI / 2;
      sc.rotation.y = -a;
      sc.position.set(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6);
      osc.add(sc);
    }
    const pts = [];
    const turns = 13;
    for (let i = 0; i <= 1400; i++) {
      const t = i / 1400;
      const a = t * turns * TAU;
      const rr = 0.07 + t * 0.33;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, 0.06, Math.sin(a) * rr));
    }
    pts.push(new THREE.Vector3(0.36, 0.08, -0.22), new THREE.Vector3(0.18, 0.09, -0.36));
    osc.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1500, 0.0045, 4, false), M.blued));
    osc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 12), M.polish));
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 24), M.polish);
    roller.position.y = -0.1;
    osc.add(roller);
    // coq anglé (côtes continues avec les autres ponts grâce au décalage UV)
    const cock = new THREE.Group();
    const shape = roundedPoly(
      [[-0.3, -1.0], [-0.12, -0.86], [0.18, -0.92], [0.55, -1.14], [1.02, -1.16], [1.16, -1.58], [0.66, -1.74], [0.12, -1.56], [-0.3, -1.42]].map(([x, z]) => [x - BAL[0], z - BAL[1]]),
      0.14, [[0, 0, 0.06]],
    );
    cock.add(bridgeMesh(M, shape, 0.22, 0.09, BAL));
    cock.add(jewel(M, 0, 0, 0.28));
    const index = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.46), M.polish);
    index.position.set(0.12, 0.28, 0.16);
    index.rotation.y = 0.5;
    cock.add(index);
    balance.add(cock);
    balance.userData.osc = osc;
  }
  addScrew('balancier', BAL[0] + 0.85, BAL[1] - 0.35, 0.685, [5.46, 5.54], 0.065);
  add('balancier', balance, pose(BAL[0], 0.4, BAL[1]), pose(-2.6, -0.17, 7.6, 0, 0.5, 0), [5.08, 5.4], { tweezers: true, lift: 1.8 });

  // --- 6a. Cadran soleillé + index appliqués (face vers -y)
  const dial = new THREE.Group();
  const indices = [];
  {
    const face = new THREE.CircleGeometry(1.95, 160);
    face.rotateX(Math.PI / 2);
    const fm = new THREE.Mesh(face, M.dial);
    fm.position.y = -0.025;
    dial.add(fm);
    dial.add(new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.05, 160, 1, true), M.dialEdge));
    const back = new THREE.Mesh(new THREE.CircleGeometry(1.95, 64).rotateX(-Math.PI / 2), M.giltDark);
    back.position.y = 0.025;
    dial.add(back);
    const baton = (w, len) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(w / 2, len);
      s.lineTo(-w / 2, len);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.014, bevelSegments: 1 });
      g.rotateX(Math.PI / 2); // forme vers +z, épaisseur vers -y
      return g;
    };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const major = i % 3 === 0;
      const group = new THREE.Group();
      let mat = M.polish;
      if (major) {
        mat = M.polish.clone();
        mat.emissive = new THREE.Color(0xc9a24a);
        mat.emissiveIntensity = 0;
      }
      (i === 0 ? [-0.06, 0.06] : [0]).forEach((o) => {
        const m = new THREE.Mesh(baton(major ? 0.085 : 0.06, major ? 0.36 : 0.26), mat);
        m.position.x = o;
        group.add(m);
      });
      group.position.set(Math.sin(a) * 1.3, -0.04, Math.cos(a) * 1.3);
      group.rotation.y = a;
      group.userData.mat = mat;
      dial.add(group);
      if (major) indices.push(group);
    }
  }
  add('cadran', dial, pose(0, -0.42, 0), pose(-8.4, 0.05, -1.8, Math.PI, 0.3, 0), [6.42, 6.72], { lift: 2.4 });

  // --- 6b. Aiguilles dauphine + trotteuse à contrepoids
  const hands = new THREE.Group();
  const hourH = new THREE.Group();
  const minH = new THREE.Group();
  const secH = new THREE.Group();
  hourH.add(new THREE.Mesh(dauphine(1.08, 0.085, 0.16, 0.035), M.polish));
  hourH.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 32), M.polish));
  hourH.position.y = -0.5;
  minH.add(new THREE.Mesh(dauphine(1.62, 0.07, 0.2, 0.03), M.polish));
  minH.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 32), M.polish));
  minH.position.y = -0.545;
  {
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.01, 1.95), M.polish);
    needle.position.z = 0.62;
    secH.add(needle);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.24), M.ruby);
    tip.position.z = 1.5;
    secH.add(tip);
    const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 32), M.polish);
    cw.position.z = -0.32;
    secH.add(cw);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), M.polish);
    secH.add(cap);
  }
  secH.position.y = -0.585;
  hands.add(hourH, minH, secH);
  hands.userData = { hourH, minH, secH };
  add('aiguilles', hands, pose(0, 0, 0), pose(6.6, -0.17, -5.4, Math.PI, 1.9, 0), [7.1, 7.4], { tweezers: true, lift: 2 });

  // --- 8. Boîtier
  const caseG = new THREE.Group();
  {
    const prof = [
      [2.0, -0.6], [2.06, -0.62], [2.3, -0.6], [2.38, -0.52], [2.4, -0.4], [2.4, 0.52], [2.37, 0.66], [2.28, 0.78], [2.14, 0.84], [2.02, 0.84], [2.0, 0.8], [2.0, -0.6],
    ].map(([r, y]) => V2(r, y));
    caseG.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 200), M.satin));
    const bez = new THREE.LatheGeometry([V2(2.04, -0.6), V2(2.06, -0.7), V2(2.14, -0.78), V2(2.26, -0.78), V2(2.34, -0.72), V2(2.38, -0.62), V2(2.36, -0.58), V2(2.04, -0.6)], 200);
    caseG.add(new THREE.Mesh(bez, M.polish));
    const bandMat = M.satin.clone();
    bandMat.bumpMap = bandBump(bandText);
    bandMat.bumpScale = -2.5;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.402, 2.402, 0.36, 200, 1, true), bandMat);
    band.rotation.x = Math.PI;
    band.position.y = 0.06;
    caseG.add(band);
    const lugShape = new THREE.Shape();
    // face avant (côté cadran, -y) qui plonge vers l'extrémité, dos plat côté poignet (+y)
    lugShape.moveTo(0, -0.52);
    lugShape.quadraticCurveTo(0.65, -0.46, 1.16, -0.02);
    lugShape.quadraticCurveTo(1.22, 0.3, 1.1, 0.5);
    lugShape.quadraticCurveTo(0.9, 0.62, 0.6, 0.62);
    lugShape.lineTo(0, 0.62);
    lugShape.closePath();
    const lugGeo = new THREE.ExtrudeGeometry(lugShape, { depth: 0.36, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 16 });
    lugGeo.translate(0, 0, -0.18);
    lugGeo.rotateY(-Math.PI / 2); // profil (x de la forme) → +z ; épaisseur → x
    lugGeo.computeVertexNormals();
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
      const lug = new THREE.Mesh(lugGeo, M.satin);
      lug.position.set(sx * 1.15, 0, sz * 1.72);
      if (sz < 0) lug.rotation.y = Math.PI;
      caseG.add(lug);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), M.lugHole);
      hole.rotation.z = Math.PI / 2;
      hole.position.set(sx * 0.96, 0.28, sz * 2.66);
      caseG.add(hole);
    });
  }
  add('boitier', caseG, pose(0, 0, 0), pose(9.6, 0.82, -1.4, Math.PI, 0.9, 0), [8.05, 8.36], { lift: 3.2 });

  const crystal = new THREE.Mesh(new THREE.LatheGeometry([V2(0, -0.86), V2(1.2, -0.84), V2(1.9, -0.79), V2(2.06, -0.74), V2(2.06, -0.66), V2(1.9, -0.71), V2(1.2, -0.76), V2(0, -0.78)], 160), M.glass);
  crystal.userData.noShadow = true;
  add('glace', crystal, pose(0, 0, 0), pose(-4.8, 0.82, 9.6, Math.PI, 0, 0), [8.38, 8.56], { lift: 2.4 });

  const crown = new THREE.Group();
  {
    const knurl = new THREE.Mesh(gearGeometry({ teeth: 48, r: 0.3, tooth: 0.022, thickness: 0.26, bevel: 0.01 }), M.polish);
    knurl.rotation.z = Math.PI / 2;
    knurl.position.x = 0.13;
    crown.add(knurl);
    const capC = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.04, 48), M.polish);
    capC.rotation.z = Math.PI / 2;
    capC.position.x = 0.275;
    crown.add(capC);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 24), M.polish);
    tube.rotation.z = Math.PI / 2;
    tube.position.x = -0.06;
    crown.add(tube);
  }
  add('couronne', crown, pose(2.44, 0.06, 0), pose(5.2, 0.29, 8.2, 0, 0.4, 0), [8.58, 8.72], { lift: 1.6 });

  // --- 9. Fond vissé, brossé circulaire, gravé
  const back = new THREE.Group();
  {
    const { bump } = engraving([name, ...contactLines]);
    const topMat = M.circular.clone();
    topMat.roughness = 0.38;
    topMat.bumpMap = bump;
    topMat.bumpScale = 3;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.04, 2.1, 0.08, 160), [M.satin, topMat, M.satin]);
    disc.geometry.rotateY(Math.PI / 2); // haut de la gravure vers -z (haut de l'écran)
    back.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.02, 8, 160), M.polish);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.04;
    back.add(rim);
  }
  add('fond', back, pose(0, 0.88, 0), pose(-9.4, 0.04, -7.2, Math.PI, 0, 0), [9.34, 9.58], { lift: 2.4, spin: -TAU });

  // --- 10. Bracelet cuir surpiqué (posé une fois la montre retournée cadran visible)
  // Repère « cadran vers le haut » : +y local = côté poignet = vers le tapis.
  const leatherTop = new THREE.MeshPhysicalMaterial({ map: strapLeather(5), roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x6b4a30), clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const leatherPlain = new THREE.MeshPhysicalMaterial({ map: strapLeather(0), roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x6b4a30), clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x24150c, roughness: 0.5 });
  const flatY = 0.92;
  const strapA = new THREE.Group();
  strapA.add(sweepStrap([[0, 0.3, 2.5], [0, 0.36, 3.15], [0, 0.62, 3.72], [0, 0.86, 4.3], [0, flatY, 5.1], [0, flatY, 7.5], [0, flatY, 10.4]], 1.96, 1.66, 0.28, 0.22, leatherTop, edge));
  // passant
  const keeperGeo = new THREE.TorusGeometry(1, 0.12, 6, 4, TAU).rotateZ(Math.PI / 4);
  const keeper = new THREE.Mesh(keeperGeo, new THREE.MeshPhysicalMaterial({ color: 0x2f1c10, roughness: 0.6, sheen: 0.5 }));
  keeper.scale.set(1.45, 0.3, 1.6);
  keeper.position.set(0, flatY, 5.7);
  strapA.add(keeper);
  const strapB = new THREE.Group();
  strapB.add(sweepStrap([[0, 0.3, -2.5], [0, 0.36, -3.15], [0, 0.62, -3.72], [0, 0.86, -4.3], [0, flatY, -5.1], [0, flatY, -7.0], [0, flatY, -8.2]], 1.96, 1.7, 0.28, 0.24, leatherPlain, edge));
  {
    // boucle ardillon en acier poli
    const s2 = new THREE.Shape();
    const w = 1.08;
    const h = 0.62;
    s2.moveTo(-w, -h); s2.lineTo(w, -h); s2.quadraticCurveTo(w + 0.25, 0, w, h); s2.lineTo(-w, h); s2.quadraticCurveTo(-w - 0.25, 0, -w, -h);
    const hole = new THREE.Path();
    hole.moveTo(-w + 0.13, -h + 0.13); hole.lineTo(w - 0.13, -h + 0.13); hole.quadraticCurveTo(w + 0.08, 0, w - 0.13, h - 0.13); hole.lineTo(-w + 0.13, h - 0.13); hole.quadraticCurveTo(-w - 0.08, 0, -w + 0.13, -h + 0.13);
    s2.holes.push(hole);
    const bg = new THREE.ExtrudeGeometry(s2, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    bg.rotateX(Math.PI / 2);
    const buckle = new THREE.Mesh(bg, M.polish);
    buckle.position.set(0, flatY - 0.18, -8.55);
    strapB.add(buckle);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.62), M.polish);
    tongue.position.set(0, flatY - 0.2, -8.45);
    strapB.add(tongue);
  }
  add('bracelet', strapA, pose(0, 0, 0), pose(12.5, 1.08, 1.5, Math.PI, 0.25, 0), [9.84, 9.94], { lift: 2.2 });
  add('bracelet2', strapB, pose(0, 0, 0), pose(-13, 1.08, 2.4, Math.PI, -0.2, 0), [9.88, 9.98], { lift: 2.2 });

  return {
    parts,
    screws,
    refs: { barrelBridge, centre, third, fourth, escape, fork, balance, dial, indices, hands, caseG },
  };
}

// Bracelet : section rectangulaire balayée le long d'une courbe (largeur dans x).
function sweepStrap(pts, w0, w1, t0, t1, topMat, edgeMat) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const N = 90;
  const pos = [];
  const uv = [];
  const idx = [];
  const side = new THREE.Vector3(1, 0, 0);
  const sec = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    const p = curve.getPointAt(f);
    const tg = curve.getTangentAt(f);
    const n = new THREE.Vector3().crossVectors(tg, side).normalize();
    const w = THREE.MathUtils.lerp(w0, w1, f) / 2;
    const th = THREE.MathUtils.lerp(t0, t1, f) / 2;
    const r = 0.06; // bords arrondis
    // contour de la section : 8 points (coins chanfreinés)
    const ring = [[-w + r, th], [w - r, th], [w, th - r], [w, -th + r], [w - r, -th], [-w + r, -th], [-w, -th + r], [-w, th - r]];
    sec.push(ring.map(([a, b]) => p.clone().addScaledVector(side, a).addScaledVector(n, b)));
  }
  // dessus (n positif) = face visible quand la montre est cadran en haut… le dessus visuel est -n
  const groups = [];
  let start = 0;
  const quadStrip = (k0, k1, vA, vB) => {
    for (let i = 0; i <= N; i++) {
      const a = sec[i][k0];
      const b = sec[i][k1];
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      uv.push(i / N, vA, i / N, vB);
    }
    const base = pos.length / 3 - (N + 1) * 2;
    for (let i = 0; i < N; i++) {
      const a = base + i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  };
  const faces = [[4, 5, 0.1, 0.9], [0, 1, 0.9, 0.1], [1, 2, 0, 0.05], [2, 3, 0, 0.05], [3, 4, 0, 0.05], [5, 6, 0, 0.05], [6, 7, 0, 0.05], [7, 0, 0, 0.05]];
  faces.forEach(([k0, k1, a, b], fi) => {
    const before = idx.length;
    quadStrip(k0, k1, a, b);
    groups.push([before, idx.length - before, fi < 2 ? 0 : 1]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  groups.forEach(([s0, c, m]) => g.addGroup(s0, c, m));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, [topMat, edgeMat]);
  mesh.material.forEach((m) => { m.side = THREE.DoubleSide; });
  return mesh;
}

// ---------------------------------------------------------------------------
// Outils animés : brucelles et tournevis
// ---------------------------------------------------------------------------
// Brucelles : pointe à l'origine, branches le long de +z, pincement selon y.
export function makeTweezers(M) {
  const g = new THREE.Group();
  const blades = [];
  const s = new THREE.Shape();
  s.moveTo(-0.025, 0);
  s.lineTo(0.025, 0);
  s.quadraticCurveTo(0.3, 4, 0.42, 9);
  s.lineTo(0.38, 12.5);
  s.lineTo(-0.38, 12.5);
  s.lineTo(-0.42, 9);
  s.quadraticCurveTo(-0.3, 4, -0.025, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 12 });
  geo.rotateX(Math.PI / 2); // forme y → +z, épaisseur → -y
  geo.computeVertexNormals();
  [-1, 1].forEach((sg) => {
    const pivot = new THREE.Group();
    pivot.position.z = 12.5;
    const blade = new THREE.Mesh(geo, M.satin);
    blade.position.set(0, sg * 0.04 + (sg > 0 ? 0.06 : 0), -12.5);
    pivot.add(blade);
    pivot.userData.sign = sg;
    g.add(pivot);
    blades.push(pivot);
  });
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.blades = blades;
  return g;
}

// Tournevis d'horloger : lame le long de +y, pointe à l'origine.
export function makeScrewdriver(M) {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  g.add(spin);
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.6, 12), M.polish);
  blade.position.y = 0.8;
  spin.add(blade);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.02), M.polish);
  tip.position.y = 0.03;
  spin.add(tip);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 7.5, 6), M.satin);
  handle.position.y = 5.3;
  spin.add(handle);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0x1f4a8a, roughness: 0.4 }));
  cap.position.y = 9.2;
  spin.add(cap);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.spin = spin;
  return g;
}

// Rendu et fils de données. La pièce elle-même est chargée par room.js.
import * as THREE from 'three';

export function createRenderer(canvas, { lowEnd }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !!lowEnd, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowEnd ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}

// Cinq fils dorés qui sortent de cinq petits tiroirs (les sources ouvertes)
// et convergent vers le barillet.
export function dataThreads(target, mat) {
  const group = new THREE.Group();
  const drawers = [[1, 0], [3, 1], [5, 0], [7, 2], [8, 1]];
  const meshes = drawers.map(([c, r], i) => {
    const a = new THREE.Vector3(-78 + c * 17.3, 3.4 + r * 9, -20.6);
    const b = target.clone();
    const m1 = a.clone().lerp(b, 0.35);
    m1.y = a.y + 6 + i;
    const m2 = a.clone().lerp(b, 0.75);
    m2.y = 4 + i * 0.4;
    const curve = new THREE.CatmullRomCurve3([a, m1, m2, b]);
    const geo = new THREE.TubeGeometry(curve, 200, 0.022, 6, false);
    const m = new THREE.Mesh(geo, mat.clone());
    m.userData.total = geo.index.count;
    geo.setDrawRange(0, 0);
    group.add(m);
    return m;
  });
  group.userData.meshes = meshes;
  return group;
}

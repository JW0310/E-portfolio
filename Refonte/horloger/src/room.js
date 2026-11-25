// La vraie pièce : modèles scannés Poly Haven (CC0) montés dans Blender,
// éclairage calculé par Cycles (lightmaps), panorama HDR de la pièce pour les reflets.
// Le fichier est en mètres (glTF) : ×100 pour revenir au repère du site (cm).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const BASE = 'atelier/';
export const FLOOR = -113.4;
// Tête de la lampe d'établi (mesurée dans Blender) : le spot temps réel part d'ici.
export const LAMP_HEAD = new THREE.Vector3(44.7, 80, -13.4);

export async function loadRoom(renderer, { lowEnd, onProgress }) {
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_, done, total) => onProgress?.(done / total);
  const gltfLoader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const texLoader = new THREE.TextureLoader(manager);
  const hdrLoader = new HDRLoader(manager);

  const [gltf, meta, hdr, lmPiece, lmMeubles, dehors] = await Promise.all([
    gltfLoader.loadAsync(BASE + 'atelier.glb'),
    fetch(BASE + 'lightmap.json').then((r) => r.json()),
    hdrLoader.loadAsync(BASE + 'reflets.hdr'),
    texLoader.loadAsync(BASE + 'lm_piece.jpg'),
    texLoader.loadAsync(BASE + 'lm_meubles.jpg'),
    texLoader.loadAsync(BASE + 'dehors.jpg'),
  ]);

  // Panorama de la pièce → environnement (reflets réels sur le métal)
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(hdr).texture;
  pmrem.dispose();
  hdr.dispose();

  const root = gltf.scene;
  root.scale.setScalar(100);
  const lms = { ATELIER_PIECE: lmPiece, ATELIER_MEUBLES: lmMeubles };
  Object.values(lms).forEach((t) => {
    t.flipY = false;
    t.channel = 1;
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const live = {};
  root.traverse((o) => {
    if (o.name && /^(ECRAN|TIRAGE|CARTON|Vitre)/.test(o.name)) live[o.name.replace(/[._]\d+$/, '')] = o;
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = true;
    // remonte jusqu'au groupe nommé (un maillage multi-matières devient un groupe)
    let p = o;
    let lm = null;
    while (p && !lm) { lm = lms[p.name]; p = p.parent; }
    [].concat(o.material).forEach((m) => {
      if (lm) {
        m.lightMap = lm;
        m.lightMapIntensity = meta.intensity * Math.PI;
        m.envMapIntensity = 0.4; // l'éclairage diffus vient de la lightmap
      } else {
        m.envMapIntensity = 1.5;
        o.castShadow = true; // accessoires : ombres de la lampe d'établi
      }
      if (lowEnd && m.normalMap) m.normalScale?.set(0.6, 0.6);
    });
  });

  // Vitre de la fenêtre : verre clair ; la rue de nuit derrière
  if (live.Vitre) {
    live.Vitre.traverse((o) => {
      if (o.isMesh) {
        o.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.08, depthWrite: false });
      }
    });
  }
  dehors.colorSpace = THREE.SRGBColorSpace;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ map: dehors, toneMapped: false, color: 0x8a8a8a }));
  street.position.set(-165, FLOOR + 175, -150);
  root.updateMatrixWorld(true);

  // Écran, tirage et carton : on remplace leurs faces avant par des plans propres
  const faceOf = (name, w, h) => {
    const o = live[name];
    if (!o) return null;
    o.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(o);
    o.visible = false;
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w ?? size.z, h ?? size.y), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    plane.rotation.y = Math.PI / 2; // face vers +x (vers la pièce)
    plane.position.set(box.max.x + 0.05, c.y, c.z);
    return plane;
  };
  const screen = faceOf('ECRAN');
  const print = faceOf('TIRAGE');
  const card = faceOf('CARTON');

  return { root, envMap, street, screen, print, card, intensity: meta.intensity };
}

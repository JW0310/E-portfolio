import { T, randomSource } from './geometry.mjs';
import { GLTFLoader } from './vendor/GLTFLoader.mjs';

const asset = name => new URL(`./assets/vegetation/${name}`, import.meta.url).href;
const nearDistance = 25;

function disposeModel(model) {
  const geometries = new Set(), materials = new Set(), textures = new Set(), images = new Set();
  model.traverse(object => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    materials.add(object.material);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) {
    for (const texture of [material.map, material.normalMap]) {
      if (texture) textures.add(texture);
    }
    material.dispose();
  }
  for (const texture of textures) {
    images.add(texture.source.data);
    texture.dispose();
  }
  for (const image of images) image?.close?.();
}

function configure(mesh, foliage) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.material.map.anisotropy = foliage ? 4 : 8;
  if (foliage) mesh.material.alphaToCoverage = true;
}

function fitCanopy(model, reach, side) {
  model.updateMatrixWorld();
  const vertex = new T.Vector3();
  let lean = 0;
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    const positions = mesh.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      if (vertex.y > 1) lean = Math.max(lean, (side * vertex.x - reach) / vertex.y);
    }
  });
  if (lean === 0) return model;

  // Tilt the upper branches toward the road while the trunk stays in its grate.
  const fitted = new T.Group();
  fitted.matrix.set(1, -side * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  fitted.matrixAutoUpdate = false;
  fitted.add(model);
  return fitted;
}

export async function loadTrees(low = false) {
  let model;
  try {
    const file = low ? 'arbre-rue-reduit.glb' : 'arbre-rue.glb';
    ({ scene: model } = await new GLTFLoader().loadAsync(asset(file)));
  } catch (error) {
    console.warn('Modèle d’arbre indisponible.', error);
    return { place: () => false };
  }

  const wood = model.getObjectByName('Bois');
  const far = model.getObjectByName('FeuillageDistant');
  const near = model.getObjectByName('FeuillageProche');
  if (!wood?.material?.map || !wood.material.normalMap || !far?.material?.map || (!low && !near?.material?.map)) {
    disposeModel(model);
    return { place: () => false };
  }
  configure(wood, false);
  configure(far, true);
  if (near) configure(near, true);

  const trees = new Set();
  let disposed = false;
  return {
    place(scene, { x, y, z, scale = 1, seed = 0, quality = 1, wallReach = 1.52 }) {
      if (disposed) return false;

      const rng = randomSource(seed);
      const modelGroup = new T.Group();
      modelGroup.rotation.y = (rng() < .5 ? 0 : Math.PI) + (rng() - .5) * 1.22;
      modelGroup.scale.z = .94 + rng() * .13;
      modelGroup.add(wood.clone());
      if (near && quality >= .5) {
        const crown = new T.LOD();
        crown.addLevel(near.clone(), 0);
        crown.addLevel(far.clone(), nearDistance, .12);
        modelGroup.add(crown);
      } else {
        modelGroup.add(far.clone());
      }

      const tree = new T.Group();
      tree.name = 'Arbre de rue';
      tree.position.set(x, y, z);
      tree.scale.setScalar(scale);
      tree.add(fitCanopy(modelGroup, wallReach / scale, x >= 0 ? 1 : -1));
      scene.add(tree);
      trees.add(tree);
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const tree of trees) tree.removeFromParent();
      trees.clear();
      disposeModel(model);
    },
  };
}

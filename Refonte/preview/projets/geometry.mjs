export * as T from '../../motion/atlas-vol/scene/vendor/three.module.min.js';
import * as T from '../../motion/atlas-vol/scene/vendor/three.module.min.js';

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const cube = new T.BoxGeometry();
const rod = new T.CylinderGeometry(.5, .5, 1, 8);
const disc = new T.CylinderGeometry(.5, .5, 1, 32);
const plane = new T.PlaneGeometry();
const unitY = new T.Vector3(0, 1, 0);
const center = new T.Vector3();
const q = new T.Quaternion();
const rotation = new T.Euler();
const v = new T.Vector3(), n = new T.Vector3();
const normal = new T.Matrix3(), matrix = new T.Matrix4();
const size = new T.Vector3();
const color = new T.Color();

// Static details are drawn together by material. Cells keep distant buildings
// eligible for frustum culling and keep the sun's depth pass near the sidewalk.
export class Batch {
  constructor(parent) {
    this.parent = parent;
    this.batches = new Map();
  }

  place(geometry, material, x, y, z, w = 1, h = 1, d = 1, angle = 0, tint = 0xffffff, tile = 0) {
    q.setFromEuler(rotation.set(0, angle, 0));
    this.push(geometry, material, x, y, z, w, h, d, tint, tile);
  }

  box(x, y, z, w, h, d, material, tint = 0xffffff, tile = 0, angle = 0) {
    this.place(cube, material, x, y, z, w, h, d, angle, tint, tile);
  }

  face(x, y, z, w, h, material, tint = 0xffffff, tile = 0) {
    this.place(plane, material, x, y, z, w, h, 1, 0, tint, tile);
  }

  flat(x, y, z, w, d, material, tint = 0xffffff, tile = 0) {
    q.setFromEuler(rotation.set(-Math.PI / 2, 0, 0));
    this.push(plane, material, x, y, z, w, d, 1, tint, tile);
  }

  post(x, y, z, radius, height, material, tint = 0xffffff) {
    this.place(disc, material, x, y, z, radius * 2, height, radius * 2, 0, tint);
  }

  line(a, b, radius, material, tint = 0xffffff, taper = 1) {
    v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = v.length();
    if (length < 1e-5) return;
    q.setFromUnitVectors(unitY, v.multiplyScalar(1 / length));
    const geometry = taper === 1 ? rod : new T.CylinderGeometry(.5 * taper, .5, 1, 9);
    this.push(geometry, material, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2,
      radius * 2, length, radius * 2, tint);
    if (geometry !== rod) geometry.dispose();
  }

  push(geometry, material, x, y, z, w, h, d, tint, tile = 0) {
    let data = this.batches.get(material);
    if (!data) this.batches.set(material, data = {p: [], n: [], uv: [], rgb: [], indices: []});
    const start = data.p.length / 3;
    const a = geometry.attributes;
    const index = geometry.index;
    center.set(x, y, z);
    size.set(w, h, d);
    matrix.compose(center, q, size);
    normal.getNormalMatrix(matrix);
    color.set(tint);
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(matrix);
      n.fromBufferAttribute(a.normal, i);
      let u = a.uv?.getX(i) || 0, t = a.uv?.getY(i) || 0;
      if (tile) {
        // UV scale in metres on boxes/planes. Offset breaks obvious repeats at joints.
        const side = Math.abs(n.x) > .5, top = Math.abs(n.y) > .5;
        u = u * (side ? d : w) / tile + (side ? z : x) / tile;
        t = t * (top ? d : h) / tile + (top ? z : y) / tile;
      }
      n.applyNormalMatrix(normal);
      data.p.push(v.x, v.y, v.z);
      data.n.push(n.x, n.y, n.z);
      data.uv.push(u, t);
      data.rgb.push(color.r, color.g, color.b);
    }
    if (index) for (let i = 0; i < index.count; i++) data.indices.push(start + index.getX(i));
    else for (let i = 0; i < a.position.count; i++) data.indices.push(start + i);
  }

  finish() {
    for (const [material, {p, n, uv, rgb, indices}] of this.batches) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      geo.setIndex(indices);
      geo.computeBoundingSphere();
      const mesh = new T.Mesh(geo, material);
      mesh.castShadow = !material.userData.noCast;
      mesh.receiveShadow = !material.userData.noReceive;
      this.parent.add(mesh);
    }
    this.batches.clear();
  }
}

export function canvasMap(width, height, draw, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

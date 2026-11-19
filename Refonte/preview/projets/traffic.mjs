import {T, Batch} from './geometry.mjs';
import {GLTFLoader} from './vendor/GLTFLoader.mjs';
import {MeshoptDecoder} from './assets/vehicles/meshopt_decoder.mjs';
import {trafficDensityAt} from '../../motion/atlas-vol/scene/lighting.mjs';
import {cycleLength, phaseSeconds} from './clock.mjs';
import {clamp, smooth} from './route.mjs';

const variants = [
  {id: 'peugeot-208', name: 'Peugeot 208', registration: 'FQ–458–MJ'},
  {id: 'citroen-c3-picasso', name: 'Citroën C3 Picasso', registration: 'FS–328–PV'},
  {id: 'dacia-duster', name: 'Dacia Duster', registration: 'GN–641–LF'},
  {id: 'fiat-ducato', name: 'Fiat Ducato', registration: 'DY–217–AH'}
];
const parkedAt = [
  {x: 3.08, z: 4.87, model: 0, yaw: Math.PI},
  {x: -3.08, z: 1.86, model: 1, yaw: 0},
  {x: -3.08, z: -21.4, model: 2, yaw: 0}
];
const fleets = [[0, 3, 1, 2], [2, 0, 1, 0]];

function registrationMaterial(m, registration) {
  const map = m.panel(256, 58, (ctx, w, h) => {
    ctx.drawImage(m.plate.map.image, 0, 0);
    ctx.fillStyle = '#d9d9cc';
    ctx.fillRect(25, 0, w - 49, h);
    ctx.fillStyle = '#0e1417';
    ctx.font = 'bold 32px DisplayManrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(registration, w / 2, 42);
  });
  return m.surface({map, color: 0xffffff, roughness: .54}, true);
}

function makeCar(parent, m, template, parked, materials) {
  const {model, name, plate} = template;
  const {size: [width, , length], plates} = model.userData;
  const car = new T.Group();
  car.name = name;
  const body = model.clone(true);
  const wheels = body.children.filter(node => node.name.startsWith('Wheel'));
  let headlights, taillights;
  body.traverse(mesh => {
    if (!mesh.isMesh) return;
    const material = mesh.material;
    if (!parked && material.name === 'Headlamps') {
      headlights ??= material.clone();
      mesh.material = headlights;
    }
    if (!parked && material.name === 'TailLamps') {
      taillights ??= material.clone();
      mesh.material = taillights;
    }
    mesh.castShadow = parked && !material.transparent;
    mesh.receiveShadow = true;
    mesh.material.forceSinglePass = true;
  });
  if (headlights) materials.add(headlights);
  if (taillights) materials.add(taillights);
  car.add(body);

  const b = new Batch(car);
  b.flat(0, .011, 0, width * 1.27, length * 1.14, m.shade);
  for (const wheel of wheels) {
    b.flat(wheel.position.x, .014, wheel.position.z, .58, .82, m.shade);
  }
  if (plate) {
    const geometry = new T.PlaneGeometry(.49, .102);
    plates.forEach(([y, z], i) => b.place(geometry, plate, 0, y, z, 1, 1, 1, i ? Math.PI : 0));
    geometry.dispose();
  }

  let beams;
  if (!parked) {
    beams = m.basic({map: m.shade.map, color: 0xffdfae, transparent: true, opacity: 0,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false});
    for (const side of [-1, 1]) {
      b.flat(side * width * .31, .016, length / 2 + 2.64, 1.52, 5.8, beams);
    }
  }
  b.finish();
  car.visible = parked;
  parent.add(car);
  return {car, wheels, headlights, taillights, beams};
}

function schedule(lane, fixedPhase) {
  let balance = .63 - lane * .41;
  const result = [];
  for (let i = 0; i < cycleLength * 10; i++) {
    const time = i * .1;
    balance += .1 * (.027 + .130 * trafficDensityAt(fixedPhase ?? time));
    if (balance >= 1) {
      result.push(time);
      balance -= 1;
    }
  }
  return result;
}

export async function createTraffic(scene, m) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const imports = await Promise.allSettled(variants.map(({id}) =>
    loader.loadAsync(new URL(`assets/vehicles/${id}.glb`, import.meta.url).href)
  ));
  const materials = new Set();
  const textures = new Set();
  const geometries = new Set();
  for (const item of imports) {
    item.value?.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      geometries.add(mesh.geometry);
      materials.add(mesh.material);
      for (const value of Object.values(mesh.material)) {
        if (value?.isTexture) textures.add(value);
      }
    });
  }
  const traffic = new T.Group();
  traffic.name = 'Circulation';
  function dispose() {
    traffic.removeFromParent();
    for (const material of materials) material.dispose();
    const bitmaps = new Set();
    for (const texture of textures) {
      texture.dispose();
      if (texture.image?.close) bitmaps.add(texture.image);
    }
    for (const bitmap of bitmaps) bitmap.close();
    materials.clear();
    textures.clear();
  }

  let lanes;
  try {
    const templates = variants.map((spec, i) => {
      const item = imports[i];
      if (item.status === 'rejected') throw new Error(`Modèle indisponible – ${spec.name}`, {cause: item.reason});
      const model = item.value.scene.getObjectByName(spec.id);
      if (!model?.userData.size) throw new Error(`Modèle incomplet – ${spec.name}`);
      const plate = spec.registration && registrationMaterial(m, spec.registration);
      return {...spec, model, plate};
    });
    for (const {x, z, model, yaw} of parkedAt) {
      const {car} = makeCar(traffic, m, templates[model], true, materials);
      car.position.set(x, 0, z);
      car.rotation.y = yaw;
    }
    lanes = fleets.map((models, lane) => ({
      fleet: models.map(index => makeCar(traffic, m, templates[index], false, materials)),
      slots: schedule(lane), day: schedule(lane, 94), night: schedule(lane, 39)
    }));
    scene.add(traffic);
  } catch (error) {
    traffic.traverse(mesh => {
      if (mesh.geometry) geometries.add(mesh.geometry);
    });
    for (const geometry of geometries) geometry.dispose();
    dispose();
    throw error;
  }

  let trafficCount = 0;
  return {
    update(seconds, lighting, preset) {
      const t = phaseSeconds(seconds);
      const {x: dark, y: day} = lighting.lightCycle.value;
      const headlight = clamp(dark * .83 + (1 - day) * .42 - .16);
      trafficCount = 0;
      lanes.forEach(({fleet, slots, day, night}, lane) => {
        const departures = preset === 'jour' ? day : preset === 'nuit' ? night : slots;
        const dir = lane === 0 ? -1 : 1, speed = lane === 0 ? 7.05 : 6.68;
        const origin = lane === 0 ? 44 : -116, brakeStart = lane === 0 ? 71 : 73;
        for (const {car} of fleet) car.visible = false;
        for (let i = 0; i < departures.length; i++) {
          const age = phaseSeconds(t - departures[i]);
          const raw = age * speed;
          if (raw > 163) continue;
          const distance = raw - 3.9 * smooth(raw, brakeStart, brakeStart + 14);
          const brake = smooth(raw, brakeStart, brakeStart + 4) * (1 - smooth(raw, brakeStart + 9, brakeStart + 14));
          const tripCycle = Math.floor((seconds - age + .00001) / cycleLength);
          const slot = i + tripCycle * departures.length;
          const {car, headlights, taillights, beams, wheels} = fleet[(slot % fleet.length + fleet.length) % fleet.length];
          car.visible = true;
          car.position.set(lane === 0 ? 1.10 : -1.10, 0, origin + dir * distance);
          car.rotation.y = dir < 0 ? Math.PI : 0;
          headlights.emissiveIntensity = .035 + headlight * 2.15;
          taillights.emissiveIntensity = .045 + headlight * .72 + brake * 1.48;
          beams.opacity = headlight * .16;
          for (const wheel of wheels) wheel.rotation.x = distance / wheel.userData.radius;
          trafficCount++;
        }
      });
    },
    count: () => trafficCount,
    sample: () => lanes.flatMap(({fleet}) => fleet.filter(({car}) => car.visible).map(({car}) => car.position.z)),
    dispose
  };
}

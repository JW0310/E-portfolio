import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import './style.css';
import { ui, intro, steps, contact, vitrine } from './content.js';
import { createRenderer, dataThreads } from './atelier.js';
import { loadRoom, LAMP_HEAD } from './room.js';
import { labelCard } from './textures.js';
import { makeMaterials, buildWatch, makeTweezers, makeScrewdriver } from './watch.js';
import { sound } from './audio.js';

// ---------------------------------------------------------------------------
// Réglages
// ---------------------------------------------------------------------------
// Hauteur de scroll de chaque scène (vh) : 0 atelier, 1..9 étapes, 10 vitrine.
const SECTION_VH = [170, 120, 170, 200, 170, 150, 110, 120, 170, 220, 240];
const TAU = Math.PI * 2;
const isMobile = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduced = reduceMQ.matches;
reduceMQ.addEventListener?.('change', (e) => { reduced = e.matches; });

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } },
};
let lang = store.get('lang') || ((navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en');
const t = (k) => ui[lang][k];
const langListeners = [];

// Caméra (cm) : une pose par scène. La montre est au centre du tapis (origine).
const CAM = [
  [[175, 62, 325], [-70, -12, -40]], // 0 l'atelier, vue d'ensemble
  [[0, 7.4, 6.6], [0, 0.3, 0]], // 1 platine
  [[2.7, 4.0, 3.2], [0.7, 0.45, -0.4]], // 2 barillet
  [[-2.6, 4.5, 3.9], [-0.45, 0.45, 0.2]], // 3 rouage
  [[-3.1, 2.9, 1.4], [-1.0, 0.45, -0.6]], // 4 échappement
  [[1.1, 3.9, 1.8], [-0.05, 0.5, -1.0]], // 5 balancier
  [[0, 6.8, 4.0], [0, 0.6, 0]], // 6 cadran
  [[0, 7.0, 1.7], [0, 0.6, 0]], // 7 aiguilles
  [[6.4, 5.0, 6.2], [0, 0.9, 0]], // 8 boîtier
  [[0, 7.6, 3.3], [0, 0.8, 0]], // 9 fond
  [[7.6, 6.4, 9.4], [0, 0.9, 0.6]], // 9b la montre terminée, bracelet posé
  [[-62, 14, 46], [-196, -12, 54]], // 10 vitrine
];
// Fenêtre de transition vers chaque pose (en unités de progression).
const CAM_WIN = (k) => (k === 1 ? [0.22, 1.08] : k === 10 ? [9.58, 9.9] : k === 11 ? [10.02, 10.55] : [k - 0.1, k + 0.36]);

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const span = (u, a, b) => ease(clamp01((u - a) / (b - a)));
const lin = (u, a, b) => clamp01((u - a) / (b - a));
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  });
  kids.flat().forEach((c) => c != null && c !== false && n.append(c.nodeType ? c : document.createTextNode(c)));
  return n;
};

// ---------------------------------------------------------------------------
// Interface HTML (texte réel, synchronisé avec la scène)
// ---------------------------------------------------------------------------
const $ = (s) => document.querySelector(s);
const story = $('#story');
const reading = $('#lecture');
const fiche = $('#fiche');
const plan = $('#plan');
let sections = [];

const stepCount = (i) => `${String(i).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;

function renderHud() {
  document.documentElement.lang = lang;
  $('#brand-role').textContent = t('role');
  $('#btn-plan').textContent = t('plan');
  $('#btn-reading').textContent = document.body.classList.contains('reading') ? t('immersive') : t('reading');
  $('#btn-sound').setAttribute('aria-label', sound.on ? t('soundOff') : t('soundOn'));
  $('#btn-sound').setAttribute('aria-pressed', String(sound.on));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#skip').textContent = t('skip');
  $('#loader-text').textContent = t('loading');
}

function contactLinks() {
  return el('ul', { class: 'contact' },
    el('li', {}, el('a', { href: `mailto:${contact.email}` }, contact.email)),
    el('li', {}, el('a', { href: contact.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn')),
    el('li', {}, el('a', { href: contact.cv[lang], target: '_blank', rel: 'noopener' }, lang === 'fr' ? 'CV (PDF)' : 'Résumé (PDF)')),
  );
}

function renderStory() {
  story.innerHTML = '';
  sections = [];
  const s0 = el('section', { id: 'ouverture', class: 'step', style: `height:${SECTION_VH[0]}vh` },
    el('div', { class: 'card card-intro' },
      el('p', { class: 'eyebrow' }, t('role')),
      el('h1', {}, intro[lang].title),
      el('p', { class: 'lede' }, intro[lang].line),
      el('p', { class: 'hint', 'aria-hidden': 'true' }, t('scroll'), el('span', { class: 'hint-line' })),
    ));
  story.append(s0);
  sections.push(s0);
  steps.forEach((s, i) => {
    const c = s[lang];
    const card = el('div', { class: 'card' },
      el('p', { class: 'label' }, el('span', { class: 'count' }, stepCount(i + 1)), c.label),
      el('h2', {}, c.title),
      el('p', {}, c.text),
    );
    if (s.id === 'cadran') {
      card.append(el('ul', { class: 'chips', id: 'dial-chips' }, ...s.project[lang].list.map(([n]) => el('li', {}, n.replace(/ \(.*\)/, '')))));
    }
    if (s.project) card.append(el('button', { class: 'btn-open', type: 'button', onclick: () => openFiche(s) }, t('open')));
    if (s.parcours) card.append(el('button', { class: 'btn-open', type: 'button', onclick: () => openParcours(s) }, s.parcours[lang].title));
    if (s.id === 'platine') card.append(el('button', { class: 'btn-ghost', type: 'button', onclick: () => openParcours(steps.find((x) => x.parcours)) }, lang === 'fr' ? 'Voir le parcours' : 'See my background'));
    if (s.id === 'fond') card.append(contactLinks());
    const sec = el('section', { id: s.id, class: 'step', style: `height:${SECTION_VH[i + 1]}vh`, 'aria-label': c.title }, card);
    story.append(sec);
    sections.push(sec);
  });
  // 10. La vitrine (scène 3D + carte)
  const vcard = el('div', { class: 'card card-vitrine' },
    el('p', { class: 'label' }, el('span', { class: 'count' }, '—'), t('vitrineLabel')),
    el('h2', {}, t('vitrineTitle')),
    el('p', {}, t('vitrineText')),
    el('div', { class: 'vitrine-items' }, ...vitrine.map((item) => el('div', { class: 'vitrine-item' },
      el('p', { class: 'meta' }, item[lang].meta),
      el('h3', {}, item[lang].title),
      el('button', { class: 'btn-open', type: 'button', onclick: () => openVitrine(item) }, item.video ? t('watchFilm') : t('seeProject')),
    ))),
  );
  const v = el('section', { id: 'vitrine', class: 'step', style: `height:${SECTION_VH[10]}vh`, 'aria-label': t('vitrineTitle') }, vcard);
  story.append(v);
  sections.push(v);
  story.append(el('footer', { class: 'site-foot' },
    el('div', {},
      el('p', { class: 'eyebrow' }, lang === 'fr' ? 'Fin de l’assemblage' : 'Assembly complete'),
      el('h2', {}, lang === 'fr' ? 'Travaillons ensemble' : 'Let’s work together'),
      contactLinks(),
    ),
    el('p', { class: 'foot-meta' },
      el('a', { href: '#ouverture', onclick: (e) => { e.preventDefault(); goTo(0); } }, t('replay')), ' · ',
      el('a', { href: '#lecture', onclick: (e) => { e.preventDefault(); setReading(true); } }, t('reading')), ' · © 2026 Justin Walmé'),
    el('p', { class: 'foot-meta' }, lang === 'fr' ? 'Mobilier, objets et textures de l’atelier : Poly Haven (CC0). Montre modélisée en code.' : 'Workshop furniture, props and textures: Poly Haven (CC0). Watch modelled in code.'),
  ));
}

function vitrineBody(item, h = 'h2') {
  const c = item[lang];
  const media = item.video
    ? el('video', { src: item.video, poster: item.poster, controls: true, preload: 'metadata', playsinline: true, class: 'vid' })
    : el('img', { src: item.image, alt: c.title, loading: 'lazy' });
  return el('div', { class: 'fiche-body' },
    el('p', { class: 'meta' }, c.meta),
    el(h, { id: h === 'h2' ? 'fiche-title' : null }, c.title),
    el('div', { class: 'media' }, el('figure', {}, media, item.wip ? el('figcaption', {}, t('inProgress')) : null)),
    el('p', {}, c.text),
  );
}

function projectBody(p, opts = {}) {
  const c = p[lang];
  const frag = el('div', { class: 'fiche-body' });
  frag.append(el('p', { class: 'meta' }, p.meta[lang]));
  frag.append(el(opts.h || 'h2', { id: opts.h ? null : 'fiche-title' }, c.title));
  if (p.figures) {
    frag.append(el('dl', { class: 'figures' }, ...p.figures.map((f) => el('div', {}, el('dt', {}, lang === 'fr' ? f.v : f.ven), el('dd', {}, f[lang])))));
  }
  const block = (k, v) => v && el('section', { class: 'cert' }, el('h3', {}, t(k)), el('p', {}, v));
  if (c.list) {
    frag.append(el('section', { class: 'cert' }, el('h3', {}, t('did')), el('ul', {}, ...c.list.map(([n, d]) => el('li', {}, el('strong', {}, n), ' — ', d)))));
  } else {
    frag.append(block('problem', c.problem), block('did', c.did), block('result', c.result));
  }
  frag.append(block('limits', c.limits));
  if (p.media) {
    frag.append(el('div', { class: 'media' }, ...p.media.map((m) => el('figure', {}, el('img', { src: m.src, alt: m[lang], loading: 'lazy' }), el('figcaption', {}, m[lang])))));
  }
  if (p.url) frag.append(el('p', {}, el('a', { class: 'btn-open', href: p.url, target: '_blank', rel: 'noopener' }, `${t('link')} ↗`)));
  return frag;
}

function parcoursBody(pc, opts = {}) {
  const c = pc[lang];
  return el('div', { class: 'fiche-body' },
    el(opts.h || 'h2', { id: opts.h ? null : 'fiche-title' }, c.title),
    el('ol', { class: 'timeline' }, ...c.timeline.map(([a, b]) => el('li', {}, el('strong', {}, a), el('span', {}, b)))),
    el('p', { class: 'goal' }, c.goal),
    el('section', { class: 'cert' }, el('h3', {}, lang === 'fr' ? 'Missions' : 'Responsibilities'),
      el('ul', {}, ...c.missions.map(([a, b]) => el('li', {}, el('strong', {}, a), ' : ', b)))),
  );
}

function showDialog(body) {
  const inner = fiche.querySelector('.fiche-content');
  inner.innerHTML = '';
  inner.append(body);
  fiche.querySelector('.fiche-close').textContent = t('close');
  fiche.showModal();
  inner.scrollTop = 0;
}
const openFiche = (s) => showDialog(projectBody(s.project));
const openParcours = (s) => showDialog(parcoursBody(s.parcours));
const openVitrine = (item) => showDialog(vitrineBody(item));

function renderPlan() {
  const list = plan.querySelector('ol');
  list.innerHTML = '';
  plan.querySelector('h2').textContent = t('planTitle');
  plan.querySelector('.fiche-close').textContent = t('close');
  const items = [[0, lang === 'fr' ? 'L’atelier' : 'The workshop'], ...steps.map((s, i) => [i + 1, s[lang].label]), [10, t('vitrineLabel')]];
  items.forEach(([i, label]) => {
    list.append(el('li', {}, el('button', { type: 'button', onclick: () => { plan.close(); goTo(i); } },
      el('span', { class: 'count' }, i === 10 ? '—' : String(i).padStart(2, '0')), label)));
  });
  const on = document.body.classList.contains('reading');
  list.append(el('li', {}, el('button', { type: 'button', onclick: () => { plan.close(); setReading(!on); } },
    el('span', { class: 'count' }, '¶'), on ? t('immersive') : t('reading'))));
}

function renderReading() {
  reading.innerHTML = '';
  const a = el('article', { class: 'reading-inner' });
  a.append(el('header', {}, el('p', { class: 'eyebrow' }, t('role')), el('h1', {}, intro[lang].title), el('p', { class: 'lede' }, intro[lang].line)));
  steps.forEach((s, i) => {
    const sec = el('section', {}, el('p', { class: 'label' }, el('span', { class: 'count' }, stepCount(i + 1)), s[lang].label), el('h2', {}, s[lang].title), el('p', {}, s[lang].text));
    if (s.project) sec.append(projectBody(s.project, { h: 'h3' }));
    if (s.parcours) sec.append(parcoursBody(s.parcours, { h: 'h3' }));
    if (s.id === 'fond') sec.append(contactLinks());
    a.append(sec);
  });
  a.append(el('section', {}, el('h2', {}, t('vitrineLabel')), ...vitrine.map((item) => vitrineBody(item, 'h3'))));
  reading.append(a);
}

function renderAll() {
  renderHud();
  renderStory();
  renderPlan();
  if (document.body.classList.contains('reading')) renderReading();
  measure();
}

function setReading(on) {
  document.body.classList.toggle('reading', on);
  reading.hidden = !on;
  story.hidden = on;
  if (on) renderReading();
  renderHud();
  renderPlan();
  window.scrollTo(0, 0);
  measure();
  if (on) reading.focus();
}

// ---------------------------------------------------------------------------
// Scroll → progression u (0 … 11)
// ---------------------------------------------------------------------------
let tops = [];
let heights = [];
function measure() {
  tops = sections.map((s) => s.offsetTop);
  heights = sections.map((s) => s.offsetHeight);
}
function targetU() {
  const y = window.scrollY;
  for (let i = sections.length - 1; i >= 0; i--) {
    if (y >= tops[i]) {
      const v = Math.min(i + clamp01((y - tops[i]) / (heights[i] || 1)), 10.999);
      return Number.isFinite(v) ? v : 0;
    }
  }
  return 0;
}
function goTo(i) {
  if (!sections[i]) return;
  const frac = i === 0 ? 0 : i === 10 ? 0.7 : 0.66;
  window.scrollTo({ top: tops[i] + heights[i] * frac, behavior: reduced ? 'auto' : 'smooth' });
}

// ---------------------------------------------------------------------------
// 3D
// ---------------------------------------------------------------------------
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

async function start3D() {
  const canvas = $('#gl');
  const lowEnd = isMobile;
  const renderer = createRenderer(canvas, { lowEnd });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0a08);
  const camera = new THREE.PerspectiveCamera(isMobile ? 44 : 32, innerWidth / innerHeight, 0.05, 1500);

  const loaderText = $('#loader-text');
  const room = await loadRoom(renderer, {
    lowEnd,
    onProgress: (f) => { loaderText.textContent = `${t('loading')} ${Math.round(f * 100)} %`; },
  });
  scene.add(room.root, room.street);
  scene.environment = room.envMap;
  scene.environmentIntensity = 0.65;
  [room.screen, room.print, room.card].forEach((m) => m && scene.add(m));

  // Lampe d'établi (temps réel) : la seule lumière qui bouge avec la montre
  const spot = new THREE.SpotLight(0xffe2bf, 6500, 0, 0.44, 0.75, 2);
  spot.position.copy(LAMP_HEAD);
  spot.target.position.set(0, 0, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
  spot.shadow.camera.near = 30;
  spot.shadow.camera.far = 160;
  spot.shadow.bias = -0.00008;
  spot.shadow.normalBias = 0.01;
  spot.shadow.radius = 5;
  scene.add(spot, spot.target);
  // Porte-mouvement (anneau de maintien sous la platine)
  const holder = new THREE.Mesh(
    new THREE.LatheGeometry([[1.9, 0], [2.45, 0], [2.5, 0.05], [2.5, 0.13], [2.45, 0.17], [2.0, 0.17], [1.9, 0.12], [1.9, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 96),
    new THREE.MeshPhysicalMaterial({ color: 0x202226, roughness: 0.4, clearcoat: 0.3 }),
  );
  holder.castShadow = holder.receiveShadow = true;
  scene.add(holder);
  const M = makeMaterials({ lowEnd });
  const { parts, screws, refs } = buildWatch(M, {
    name: 'Justin Walmé',
    contactLines: [contact.email, 'linkedin.com/in/justin-walme', 'DATA · BUT SD · M1 EMLV'],
    bandText: 'BUT SCIENCE DES DONNÉES  ·  MASTER 1 EMLV  ·  ALTERNANCE ITME, GROUPEMENT MOUSQUETAIRES  ·  DRH SERVICE D’APPUI  ·  2026',
  });
  parts.forEach((p) => scene.add(p.obj));
  screws.forEach((s) => { s.mesh.visible = false; scene.add(s.mesh); });

  const tweezers = makeTweezers(M);
  tweezers.visible = false;
  scene.add(tweezers);
  const driver = makeScrewdriver(M);
  driver.visible = false;
  scene.add(driver);

  const assembly = new THREE.Object3D();
  scene.add(assembly);
  const threads = dataThreads(new THREE.Vector3(0.78, 0.62, -0.5), M.thread);
  scene.add(threads);

  // Vitrine : film sur l'écran ancien, tirage RX-8, carton
  const video = document.createElement('video');
  video.src = vitrine[0].video;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  if (room.screen) room.screen.material = new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false, color: 0xb0b0b0 });
  new THREE.TextureLoader().load(vitrine[1].image, (tx) => {
    tx.colorSpace = THREE.SRGBColorSpace;
    if (room.print) room.print.material = new THREE.MeshBasicMaterial({ map: tx, color: 0x6a6258 });
  });
  const updateLabel = () => {
    if (!room.card) return;
    room.card.material.map?.dispose();
    room.card.material = new THREE.MeshBasicMaterial({ map: labelCard(t('inProgress'), 'RX-8 · BLENDER'), color: 0x8a8070 });
  };
  updateLabel();
  langListeners.push(updateLabel);

  // Post-traitement : profondeur de champ (macro), léger halo sur les reflets.
  let composer = null;
  let bokeh = null;
  if (!lowEnd) {
    const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.001, maxblur: 0.008 });
    composer.addPass(bokeh);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.1, 0.4, 0.97));
    composer.addPass(new OutputPass());
  }

  // Raycast : clic sur une pièce montée → fiche.
  const stepOfPart = {
    bracelet: 9, bracelet2: 9, platine: 1, barillet: 2, pontBarillet: 2, centre: 3, moyenne: 3, petite: 3, pontRouage: 3, echappement: 4, ancre: 4, pontAncre: 4,
    balancier: 5, cadran: 6, aiguilles: 7, boitier: 8, glace: 8, couronne: 8, fond: 9,
  };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pickables = [];
  parts.forEach((p) => p.obj.traverse((o) => o.isMesh && pickables.push(o)));
  if (room.screen) { room.screen.userData.vitrine = 0; pickables.push(room.screen); }
  if (room.print) { room.print.userData.vitrine = 1; pickables.push(room.print); }
  const pointer = { x: 0, y: 0 };
  function pick(ev) {
    ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    if (!hit) return null;
    if (hit.object.userData.vitrine != null) return { vitrine: vitrine[hit.object.userData.vitrine] };
    const s = steps[(stepOfPart[hit.object.userData.partId] || 0) - 1];
    return s && (s.project || s.parcours) ? s : null;
  }
  canvas.addEventListener('pointermove', (ev) => {
    canvas.style.cursor = pick(ev) ? 'pointer' : 'default';
    pointer.x = (ev.clientX / innerWidth) * 2 - 1;
    pointer.y = (ev.clientY / innerHeight) * 2 - 1;
  });
  canvas.addEventListener('click', (ev) => {
    const s = pick(ev);
    if (!s) return;
    if (s.vitrine) openVitrine(s.vitrine);
    else if (s.project) openFiche(s);
    else openParcours(s);
  });

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    // Décale l'image pour laisser la place aux cartes : à droite sur écran large, en haut en portrait.
    if (camera.aspect < 1) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.16, innerWidth, innerHeight);
    else camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.09, 0, innerWidth, innerHeight);
    camera.updateProjectionMatrix();
    composer?.setSize(innerWidth, innerHeight);
    measure();
  }
  addEventListener('resize', resize);
  resize();

  // ----- état animé
  let u = targetU();
  let clock = performance.now();
  let runClock = 0;
  let runAmp = 0;
  let lastBeat = 0;
  let elapsed = 0;
  const mounted = new Map();
  const tmpM = new THREE.Matrix4();
  const homeMat = new THREE.Matrix4();
  const tp = new THREE.Vector3();
  const tq = new THREE.Quaternion();
  const ts = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const camPos = new THREE.Vector3();
  const camTgt = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const spinQ = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);
  let frames = 0;
  let slowFrames = 0;
  let degraded = 0;
  let activeStep = -2;
  const progress = $('#progress-hand');
  const tweezerParts = parts.filter((p) => p.tweezers);

  function camAt(uu, outP, outT) {
    if (!Number.isFinite(uu)) uu = 0;
    outP.set(...CAM[0][0]);
    outT.set(...CAM[0][1]);
    for (let k = 1; k < CAM.length; k++) {
      const [a, b] = CAM_WIN(k);
      let f = span(uu, a, b);
      if (reduced) f = uu >= (a + b) / 2 ? 1 : 0;
      if (f <= 0) break;
      outP.lerp(v1.set(...CAM[k][0]), f);
      outT.lerp(v2.set(...CAM[k][1]), f);
    }
    // dérive lente autour du sujet pendant chaque étape (plan jamais figé)
    if (!reduced && uu > 1.1 && uu < 9.98) {
      const a = ((uu % 1) - 0.5) * 0.18;
      v1.subVectors(outP, outT).applyAxisAngle(yAxis, a);
      outP.copy(outT).add(v1);
    }
    const aspect = innerWidth / innerHeight;
    const far = aspect < 1 ? 1.2 + (1 - aspect) * 1.7 : isMobile ? 1.25 : 1;
    // en portrait on recule pour les plans macro ; la vue de la pièce reste dans les murs
    const k0 = aspect < 1 ? clamp01((uu - 0.6) / 0.5) : 1;
    const f = 1 + (far - 1) * k0;
    if (f !== 1) outP.sub(outT).multiplyScalar(f).add(outT);
  }

  // Pose monde d'une pièce (posée sur le tapis → montée dans la montre)
  function placePart(p, U) {
    let m = span(U, p.win[0], p.win[1]);
    if (reduced) m = m > 0.5 ? 1 : 0;
    homeMat.compose(p.home.pos, p.home.quat, one);
    tmpM.multiplyMatrices(assembly.matrixWorld, homeMat);
    tmpM.decompose(tp, tq, ts);
    // on soulève, on traverse, puis on descend doucement à la verticale
    const up = Math.sin(Math.PI * Math.min(1, m * 1.15)) * p.lift;
    const across = ease(clamp01((m - 0.08) / 0.72));
    p.obj.position.copy(p.loose.pos).lerp(tp, across);
    p.obj.position.y = THREE.MathUtils.lerp(p.loose.pos.y, tp.y, easeOut(m)) + up;
    p.obj.quaternion.copy(p.loose.quat).slerp(tq, ease(clamp01((m - 0.05) / 0.8)));
    if (p.spin && m > 0.6) {
      spinQ.setFromAxisAngle(yAxis, p.spin * (1 - m) / 0.4);
      p.obj.quaternion.multiply(spinQ);
    }
    const is = m >= 0.999;
    if (is && !mounted.get(p.id)) sound.click();
    mounted.set(p.id, is);
  }

  // Brucelles : approche, prise, transport, dépose, retrait
  const tipPos = new THREE.Vector3();
  const tipDir = new THREE.Vector3(0.32, 0.86, 0.4).normalize();
  const look = new THREE.Vector3();
  function updateTweezers(U) {
    let active = null;
    for (const p of tweezerParts) {
      if (U >= p.win[0] - 0.09 && U <= p.win[1] + 0.07) { active = p; break; }
    }
    if (!active || reduced) { tweezers.visible = false; return; }
    tweezers.visible = true;
    const [a, b] = active.win;
    const grip = active.obj.position;
    const away = v1.copy(grip).addScaledVector(tipDir, 12);
    let open = 0.03;
    if (U < a) {
      const f = ease(lin(U, a - 0.09, a));
      tipPos.copy(away).lerp(v2.copy(active.loose.pos).setY(active.loose.pos.y + 0.12), f);
      open = f < 0.85 ? 0.04 : 0.04 * (1 - (f - 0.85) / 0.15);
    } else if (U <= b) {
      tipPos.copy(grip).setY(grip.y + 0.12);
      open = 0;
    } else {
      const f = ease(lin(U, b, b + 0.07));
      tipPos.copy(grip).setY(grip.y + 0.12).lerp(away, f);
      open = 0.04 * Math.min(1, f * 4);
    }
    tweezers.position.copy(tipPos);
    look.copy(tipPos).add(tipDir);
    tweezers.lookAt(look);
    tweezers.userData.blades.forEach((bl) => { bl.rotation.x = bl.userData.sign * open; });
  }

  // Vis + tournevis : la vis descend en tournant, le tournevis l'accompagne
  const rotOnly = new THREE.Matrix4();
  const asmQ = new THREE.Quaternion();
  function updateScrews(U) {
    let activeScrew = null;
    rotOnly.extractRotation(assembly.matrixWorld);
    asmQ.setFromRotationMatrix(rotOnly);
    for (const s of screws) {
      const [a, b] = s.win;
      let m = lin(U, a, b);
      if (reduced) m = m > 0.5 ? 1 : 0;
      s.mesh.visible = U >= a - 0.005;
      v1.copy(s.local);
      v1.y += (1 - easeOut(m)) * 0.35;
      v1.applyMatrix4(assembly.matrixWorld);
      s.mesh.position.copy(v1);
      s.mesh.quaternion.copy(asmQ).multiply(spinQ.setFromAxisAngle(yAxis, -(1 - m) * TAU * 3));
      if (U >= a - 0.04 && U <= b + 0.04) activeScrew = { s, a, b };
    }
    if (!activeScrew || reduced) { driver.visible = false; return; }
    driver.visible = true;
    const { s, a, b } = activeScrew;
    const inF = ease(lin(U, a - 0.04, a));
    const outF = ease(lin(U, b, b + 0.04));
    driver.position.copy(s.mesh.position).add(v2.set(0, 0.05 + (1 - inF) * 6 + outF * 6, 0));
    driver.quaternion.copy(s.mesh.quaternion);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - clock) / 1000);
    clock = now;
    elapsed += dt;
    if (!tops.length || !heights[1]) measure();
    const tu = targetU();
    u = reduced ? tu : u + (tu - u) * (1 - Math.exp(-dt * 4.5));
    if (!Number.isFinite(u)) u = tu;
    const U = u;

    // cartes HTML
    const step = Math.min(10, Math.floor(u));
    const local = u - step;
    const visible = step === 0 ? local < 0.25 : step === 10 ? local > 0.4 && local < 0.78 : local > 0.1 && local < 0.96;
    const want = visible ? step : -1;
    if (want !== activeStep) {
      sections.forEach((s, i) => s.classList.toggle('is-active', i === want));
      activeStep = want;
      $('#hud-step').textContent = step >= 1 && step <= 9 ? `${stepCount(step)} — ${steps[step - 1][lang].label}` : step === 10 ? t('vitrineLabel') : '';
    }
    progress.style.transform = `rotate(${(u / 11) * 360}deg)`;

    // assemblage : retournements (avec levée) et rehausse pour le boîtier
    const f1 = span(U, 6.0, 6.38);
    const f2 = span(U, 9.0, 9.32);
    const f3 = span(U, 9.6, 9.83);
    const lift = (Math.sin(Math.PI * f1) + Math.sin(Math.PI * f2) + Math.sin(Math.PI * f3)) * 2.6;
    const ang = Math.PI * (f1 - f2 + f3);
    const raise = span(U, 7.75, 8.02);
    assembly.position.set(0, 0.25 + raise * (0.57 + 0.24 * (1 - Math.cos(ang)) / 2) + lift, 0);
    assembly.rotation.set(ang, 0, 0);
    assembly.updateMatrixWorld(true);

    parts.forEach((p) => placePart(p, U));
    updateTweezers(U);
    updateScrews(U);

    // Fils de données (étape 2) : sortent des tiroirs, rejoignent le barillet
    const draw = span(U, 1.9, 2.35);
    const fade = 1 - span(U, 2.62, 2.9);
    threads.visible = draw > 0 && fade > 0;
    threads.userData.meshes.forEach((m, i) => {
      const d = clamp01(draw * 1.35 - i * 0.07);
      m.geometry.setDrawRange(0, Math.floor((m.userData.total * d) / 3) * 3);
      m.material.opacity = 0.95 * fade;
    });

    // Rochet : remontage à la fin de l'étape 2 ; rouage : tourne au scroll puis seul
    const wind = span(U, 2.86, 2.98) * TAU * 0.6;
    const running = U >= 5.56;
    runAmp += ((running ? 1 : 0) - runAmp) * (1 - Math.exp(-dt * 1.4));
    runClock += dt * runAmp;
    const scrollPhase = Math.max(0, Math.min(U, 5.56) - 3.95) * 2.2;
    const bb = refs.barrelBridge.userData;
    bb.ratchet.rotation.y = -wind - runClock * 0.004;
    bb.bigScrew.rotation.y = -wind - runClock * 0.004;
    bb.crownW.rotation.y = wind * 2.2;
    bb.cwScrew.rotation.y = wind * 2.2;
    const train = scrollPhase + runClock * 0.45;
    refs.fourth.userData.spin.rotation.y = train;
    refs.third.userData.spin.rotation.y = -train * 0.42;
    refs.centre.userData.spin.rotation.y = train * 0.1;
    const amp = (reduced ? 0.35 : 2.5) * runAmp;
    refs.balance.userData.osc.rotation.y = amp * Math.sin(runClock * TAU * 2.5);
    const beats = Math.floor(runClock * 5);
    const beatFrac = runClock * 5 - beats;
    refs.escape.userData.spin.rotation.y = -scrollPhase * 1.6 - (beats + easeOut(clamp01(beatFrac * 5))) * (TAU / 40) * runAmp;
    refs.fork.userData.swing.rotation.y = (beats % 2 ? 0.1 : -0.1) * Math.min(1, runAmp * 2);
    if (beats !== lastBeat && runAmp > 0.5) { sound.tick(beats % 2); lastBeat = beats; }

    // Rubis qui s'éclairent (étape 4)
    M.ruby.emissiveIntensity = 0.1 + 1.4 * span(U, 4.7, 4.85) * (1 - span(U, 4.98, 5.15));

    // Index du cadran ↔ 4 dashboards (étape 6)
    const di = U >= 6.74 && U < 7.04 ? Math.min(3, Math.floor((U - 6.74) / 0.075)) : -1;
    refs.indices.forEach((g, i) => { g.userData.mat.emissiveIntensity = i === di ? 1.1 : 0; });
    document.querySelectorAll('#dial-chips li').forEach((c, i) => c.classList.toggle('on', i === di));

    // Heure réelle du visiteur (montre + horloge murale)
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const mn = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + mn / 60;
    refs.hands.userData.hourH.rotation.y = (h / 12) * TAU;
    refs.hands.userData.minH.rotation.y = (mn / 60) * TAU;
    refs.hands.userData.secH.rotation.y = ((reduced ? Math.floor(s) : s) / 60) * TAU;

    // Film sur l'écran de la vitrine
    if (U > 9.6 && video.paused) video.play().catch(() => {});
    if (U < 9.4 && !video.paused) video.pause();

    // Caméra : trajet + respiration très légère
    camAt(U, camPos, camTgt);
    const dist = camPos.distanceTo(camTgt);
    if (!reduced) {
      const k = dist * 0.004;
      camPos.x += Math.sin(elapsed * 0.31) * k + (isMobile ? 0 : pointer.x * dist * 0.025);
      camPos.y += Math.sin(elapsed * 0.23 + 1) * k - (isMobile ? 0 : pointer.y * dist * 0.015);
    }
    camera.position.copy(camPos);
    camera.lookAt(camTgt);

    if (composer && degraded === 0) {
      bokeh.uniforms.focus.value = dist;
      bokeh.uniforms.aperture.value = THREE.MathUtils.clamp(0.009 / dist, 0.000015, 0.0016);
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    // Garde-fou : si l'appareil peine, on retire d'abord le flou, puis les ombres.
    frames++;
    if (frames > 40 && frames < 400 && degraded < 2) {
      if (dt > 0.034) slowFrames++;
      if (slowFrames > 50) {
        degraded++;
        slowFrames = 0;
        if (degraded === 2) {
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
          scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
          resize();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame((n) => {
    clock = n;
    frame(n);
    document.body.classList.add('ready');
  });
}

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
async function boot() {
  $('#btn-plan').addEventListener('click', () => plan.showModal());
  $('#btn-reading').addEventListener('click', () => setReading(!document.body.classList.contains('reading')));
  $('#btn-sound').addEventListener('click', () => { sound.toggle(); renderHud(); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    store.set('lang', lang);
    renderAll();
    langListeners.forEach((f) => f());
  }));
  [fiche, plan].forEach((d) => {
    d.querySelector('.fiche-close').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });
  fiche.addEventListener('close', () => fiche.querySelectorAll('video').forEach((v) => v.pause()));
  addEventListener('load', measure);

  renderAll();

  if (!webglOK()) {
    document.body.classList.add('no-gl', 'ready');
    $('#nogl').textContent = t('nogl');
    setReading(true);
    return;
  }
  if (location.hash === '#lecture') setReading(true);
  try {
    await Promise.race([
      Promise.all(['400 64px Tinos', 'italic 400 40px Tinos', '400 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch { /* polices de repli */ }
  try {
    await start3D();
  } catch (err) {
    console.error(err);
    document.body.classList.add('no-gl', 'ready');
    $('#nogl').textContent = t('nogl');
    setReading(true);
  }
}
boot();

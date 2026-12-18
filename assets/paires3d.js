/* Paires en vraie 3D (module ES, chargé à la demande par index.html et projet.html).
   La photo détourée reste affichée tant que le modèle n'est pas prêt, et reste en place
   si l'appareil est modeste, si « réduire les animations » est actif ou si le chargement échoue.
   Un rendu WebGL n'existe que pour une paire visible ; il est libéré quand elle sort de l'écran.
   La paire tourne sur elle-même quand elle traverse l'écran, et s'incline vers la souris. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Box3, Vector3,
  Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping,
  GLTFLoader, MeshoptDecoder
} from "./vendor/three-paires.min.js";

const V = window.VIVANT;
const DOSSIER = new URL("../Image/drop/3d/", import.meta.url);
const ECART = 0.15;                 /* entre deux chaussures d'une même paire (City Series) */
const ANGLE_REPOS = -2.2;           /* pointe vers l'avant-gauche, comme sur les photos */
const RECUL = 1.3;                  /* la paire occupe la place de la photo, sans déborder */
const HAUTEUR = 0.18;               /* caméra un peu au-dessus, comme l'objectif du photographe */
const TOUR = Math.PI * 2;

export function peut3D(){
  if (!V || V.calme) return false;
  if ((navigator.hardwareConcurrency || 8) <= 4) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return false;
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; }
}

/* ---------- Chargement, une fois par fichier ---------- */
const chargeur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
function charger(nom){
  if (!cache.has(nom)) cache.set(nom, chargeur.loadAsync(new URL(nom + ".glb", DOSSIER).href).then(g => g.scene));
  return cache.get(nom);
}

/* Chaque chaussure est ramenée à une longueur de 1, posée au sol et centrée, puis alignée de gauche à droite */
function assembler(scenes){
  const groupe = new Group();
  const total = scenes.length + (scenes.length - 1) * ECART;
  scenes.forEach((s, i) => {
    const c = s.clone(true);
    const b = new Box3().setFromObject(c), t = b.getSize(new Vector3());
    const k = 1 / Math.max(t.x, t.z, 1e-6);
    c.scale.setScalar(k);
    const b2 = new Box3().setFromObject(c), centre = b2.getCenter(new Vector3());
    c.position.set(-centre.x + (i * (1 + ECART) - (total - 1) / 2), -b2.min.y, -centre.z);
    groupe.add(c);
  });
  return groupe;
}

/* Ombre de contact : un dégradé radial sous la paire */
function ombre(largeur){
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d"), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, "rgba(0,0,0,.55)"); d.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = d; g.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(largeur * 1.25, 0.55), new MeshBasicMaterial({ map: new CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002;
  return m;
}

let averti = false;

export function monter(relief, id){
  const noms = window.DROP && window.DROP.MODELES[id];
  if (!relief || !noms || !noms.length || !peut3D()) return null;
  const scene3d = relief.querySelector(".relief-scene");
  if (!scene3d) return null;

  const boite = document.createElement("div");
  boite.className = "boite3d"; boite.setAttribute("aria-hidden", "true");
  scene3d.appendChild(boite);

  let modele = null, rendu = null, visible = false, minuterie = 0, arret = null;
  const etat = { ry: 0, rx: 0, inclY: 0, inclX: 0 };

  function creerRendu(){
    if (rendu || !modele) return;
    const canvas = document.createElement("canvas");
    canvas.className = "paire3d";
    boite.appendChild(canvas);
    const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping;
    const scene = new Scene();
    r.toneMappingExposure = 1.15;
    /* Studio chaud comme les photos : lumière principale en haut à gauche, rebond brun du décor */
    scene.add(new HemisphereLight(0xfff4e6, 0x6b4a30, 2.0));
    const cle = new DirectionalLight(0xffffff, 2.2); cle.position.set(-3, 4, 3); scene.add(cle);
    const appoint = new DirectionalLight(0xffe8d0, 0.8); appoint.position.set(3, 1, 2); scene.add(appoint);
    const pivot = new Group(); pivot.add(modele); pivot.add(ombre(new Box3().setFromObject(modele).getSize(new Vector3()).x));
    scene.add(pivot);
    const camera = new PerspectiveCamera(28, 1, 0.01, 50);
    const bm = new Box3().setFromObject(modele);
    /* rayon de la sphère englobante : la paire reste dans le cadre quel que soit l'angle */
    rendu = { r, canvas, scene, camera, pivot, rayon: bm.getSize(new Vector3()).length() / 2, centreY: bm.getCenter(new Vector3()).y, l: 0, h: 0, premier: true };
    arret = V.chaqueImage(image);
  }

  function detruireRendu(){
    if (!rendu) return;
    if (arret) { arret(); arret = null; }
    rendu.pivot.remove(modele);
    rendu.r.dispose(); rendu.r.forceContextLoss();
    rendu.canvas.remove();
    rendu = null;
    relief.classList.remove("en-3d");
  }

  function cadrer(l, h){
    const c = rendu.camera, fovV = c.fov * Math.PI / 180;
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * (l / h));
    const d = rendu.rayon / Math.sin(Math.min(fovV, fovH) / 2) * RECUL;
    c.aspect = l / h;
    c.position.set(0, rendu.centreY + d * HAUTEUR, d);
    c.lookAt(0, rendu.centreY, 0);
    c.updateProjectionMatrix();
  }

  function image(dt){
    if (!rendu) return;
    const l = boite.clientWidth, h = boite.clientHeight;
    if (!l || !h) return;
    if (l !== rendu.l || h !== rendu.h) { rendu.l = l; rendu.h = h; rendu.r.setSize(l, h, false); cadrer(l, h); }

    /* Rotation : un tour complet pendant que la paire traverse l'écran */
    const b = relief.getBoundingClientRect();
    const horizontal = document.documentElement.classList.contains("horizontal");
    const p = horizontal ? (b.left + b.width / 2) / innerWidth : (b.top + b.height / 2) / innerHeight;
    /* Au repos face à l'objectif : au centre de l'écran dans la collection,
       ou à la position d'arrivée si la paire est déjà entièrement visible (page projet) */
    if (rendu.premier && etat.p0 === undefined)
      etat.p0 = b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth ? p : 0.5;
    const cible = ANGLE_REPOS + ((etat.p0 ?? 0.5) - Math.max(-0.5, Math.min(1.5, p))) * TOUR;

    /* Inclinaison vers le pointeur : ±25° autour de la verticale, ±15° vers l'avant */
    let iy = 0, ix = 0;
    const ptr = V.pointeur;
    if (ptr.actif && V.outils.proche(b, 0)) {
      iy = Math.max(-0.5, Math.min(0.5, (ptr.x - (b.left + b.width / 2)) / b.width)) * 2 * (25 * Math.PI / 180);
      ix = Math.max(-0.5, Math.min(0.5, (ptr.y - (b.top + b.height / 2)) / b.height)) * 2 * (15 * Math.PI / 180);
    }
    const vers = V.outils.vers;
    etat.ry = rendu.premier ? cible : vers(etat.ry, cible, 0.2, dt);
    etat.inclY = vers(etat.inclY, iy, 0.12, dt); etat.inclX = vers(etat.inclX, ix, 0.12, dt);
    rendu.pivot.rotation.set(etat.inclX, etat.ry + etat.inclY, 0);
    rendu.r.render(rendu.scene, rendu.camera);
    if (rendu.premier) { rendu.premier = false; relief.classList.add("en-3d"); }
  }

  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    clearTimeout(minuterie);
    if (visible) creerRendu();
    else minuterie = setTimeout(detruireRendu, 1500);
  }, { rootMargin: "100px" }).observe(relief);

  /* Photo de la boîte sans chaussures, pour ne pas laisser le trou du détourage derrière la 3D */
  function photoVide(){
    const r = window.DROP.RELIEF[id], cadre = relief.querySelector(".relief-cadre");
    if (!r || !r.v || !cadre) return Promise.resolve();
    const im = new Image();
    im.className = "relief-vide"; im.alt = ""; im.src = new URL("../Image/drop/" + r.v + ".jpg", import.meta.url).href;
    return im.decode().then(() => cadre.appendChild(im), () => {});
  }

  Promise.all([...noms.map(charger), photoVide()]).then(res => {
    const scenes = res.slice(0, noms.length);
    /* Sans carte d'environnement, un matériau métallique sort noir : on le rend mat */
    scenes.forEach(s => s.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => {
      if ("metalness" in m) m.metalness = 0;
      if ("roughness" in m) m.roughness = Math.max(m.roughness, 0.6);
    }); }));
    modele = assembler(scenes);
    if (visible) creerRendu();
  }).catch(err => {
    if (!averti) { averti = true; console.warn("Paire 3D indisponible, la photo reste affichée :", err && err.message); }
    boite.remove();
  });

  return { demonter(){ detruireRendu(); boite.remove(); } };
}

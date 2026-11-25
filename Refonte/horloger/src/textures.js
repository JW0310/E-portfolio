// Textures procédurales (canvas) : finitions horlogères, bois, murs, gravures.
// Rien à télécharger : tout est calculé au chargement, de façon déterministe.
import * as THREE from 'three';

export function rng(seed = 7) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}

function tex(c, { srgb = true, repeat, wrap = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  if (repeat || wrap) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// Carte de relief → carte de normales (différences centrées).
function normalFromHeight(N, H, strength, opts) {
  const [c, g] = canvas(N);
  const img = g.createImageData(N, N);
  const at = (x, y) => {
    if (opts?.wrap) return H[((y + N) % N) * N + ((x + N) % N)];
    return H[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * N + x) * 4;
      img.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c, { srgb: false, wrap: opts?.wrap });
}

// Côtes de Genève : bandes parallèles, chacune polie en arcs concentriques.
export function cotesNormal() {
  const N = 1024;
  const H = new Float32Array(N * N);
  const bands = 8;
  const W = N / bands;
  for (let y = 0; y < N; y++) {
    const b = Math.floor(y / W);
    const t = (y - b * W) / W; // 0..1 dans la bande
    for (let x = 0; x < N; x++) {
      // profil légèrement bombé + arcs de l'outil (rayon ~ 1,6 bande)
      const cx = x;
      const cy = (b + 0.5) * W + W * 1.6;
      const r = Math.hypot(cx - x, y - cy);
      const arcs = Math.sin(r * 0.9) * 0.08 + Math.sin(r * 2.3 + b) * 0.03;
      const edge = t < 0.04 ? -0.6 * (1 - t / 0.04) : 0; // sillon entre deux bandes
      H[y * N + x] = Math.sin(t * Math.PI) * 0.6 + arcs + edge;
    }
  }
  return normalFromHeight(N, H, 3.2, { wrap: true });
}

// Perlage : cercles qui se chevauchent, chacun strié en spirale.
export function perlageNormal() {
  const N = 1024;
  const H = new Float32Array(N * N);
  const R = 40;
  const step = R * 1.25;
  for (let gy = -1; gy < N / step + 1; gy++) {
    for (let gx = -1; gx < N / step + 1; gx++) {
      const ox = gx * step + (gy % 2) * step * 0.5;
      const oy = gy * step;
      for (let y = Math.max(0, Math.floor(oy - R)); y < Math.min(N, oy + R); y++) {
        for (let x = Math.max(0, Math.floor(ox - R)); x < Math.min(N, ox + R); x++) {
          const d = Math.hypot(x - ox, y - oy);
          if (d > R) continue;
          // stries concentriques fines laissées par la meule, bord net du cercle suivant
          H[y * N + x] = Math.sin(d * 2.6) * 0.18 + Math.sin(d * 7.1) * 0.05 + (d > R - 1.5 ? -0.25 : 0);
        }
      }
    }
  }
  return normalFromHeight(N, H, 2.2, { wrap: true });
}

// Direction d'anisotropie : radiale (soleillé) ou circulaire (colimaçonnage).
export function anisotropyMap(kind = 'radial') {
  const N = 256;
  const [c, g] = canvas(N);
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let dx = x / (N - 1) - 0.5;
      let dy = 0.5 - y / (N - 1);
      const l = Math.hypot(dx, dy) || 1;
      dx /= l;
      dy /= l;
      if (kind === 'circular') [dx, dy] = [-dy, dx];
      const i = (y * N + x) * 4;
      img.data[i] = (dx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy * 0.5 + 0.5) * 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c, { srgb: false });
}

// Cadran : laque bleu nuit, minuterie et inscriptions imprimées (ivoire).
export function dialMap() {
  const S = 2048;
  const [c, g] = canvas(S);
  const cx = S / 2;
  const grad = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, '#25407c');
  grad.addColorStop(0.7, '#162c5c');
  grad.addColorStop(1, '#0a1634');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(240,234,220,0.92)';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r1 = cx * 0.965;
    const r0 = i % 5 === 0 ? cx * 0.925 : cx * 0.945;
    g.lineWidth = i % 5 === 0 ? 7 : 3.2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1);
    g.stroke();
  }
  // petits points entre les minutes (chemin de fer)
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cx, cx * 0.965, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(240,234,220,0.95)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '400 66px "Tinos", "Times New Roman", serif';
  g.fillText('ATELIER', cx, cx - S * 0.19);
  g.font = 'italic 400 40px "Tinos", "Times New Roman", serif';
  g.fillText('de la donnée', cx, cx - S * 0.155);
  g.font = '500 30px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(201,162,74,0.95)';
  g.fillText('CHRONOMÈTRE · PIÈCE PAR PIÈCE', cx, cx + S * 0.21);
  return tex(c);
}

// Gravure du fond : carte de relief (creux) + teinte légèrement plus sombre.
export function engraving(lines) {
  const S = 2048;
  const [c, g] = canvas(S);
  const cx = S / 2;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, S, S);
  g.fillStyle = '#000';
  g.strokeStyle = '#000';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cx, cx * 0.74, 0, Math.PI * 2);
  g.stroke();
  g.font = '400 150px "Tinos", "Times New Roman", serif';
  g.fillText(lines[0], cx, cx - 150);
  g.font = '400 60px "IBM Plex Mono", monospace';
  lines.slice(1).forEach((l, i) => g.fillText(l, cx, cx + 20 + i * 100));
  g.font = '400 46px "IBM Plex Mono", monospace';
  const ring = 'PIÈCE PAR PIÈCE · PIECE BY PIECE · ';
  const full = ring + ring;
  for (let i = 0; i < full.length; i++) {
    const a = (i / full.length) * Math.PI * 2 - Math.PI / 2;
    g.save();
    g.translate(cx + Math.cos(a) * cx * 0.82, cx + Math.sin(a) * cx * 0.82);
    g.rotate(a + Math.PI / 2);
    g.fillText(full[i], 0, 0);
    g.restore();
  }
  // encoches de la clé d'ouverture
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.save();
    g.translate(cx + Math.cos(a) * cx * 0.95, cx + Math.sin(a) * cx * 0.95);
    g.rotate(a);
    g.fillRect(-30, -55, 60, 110);
    g.restore();
  }
  const bump = tex(c, { srgb: false });
  return { bump };
}

// Frise gravée sur la carrure.
export function bandBump(text) {
  const [c, g] = canvas(4096, 128);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 4096, 128);
  g.fillStyle = '#000';
  g.font = '500 58px "IBM Plex Mono", monospace';
  g.textBaseline = 'middle';
  g.fillText(text, 60, 66);
  return tex(c, { srgb: false });
}

// --- Atelier ---------------------------------------------------------------

export function walnut(seed = 11, light = false) {
  const [c, g] = canvas(1024);
  const r = rng(seed);
  g.fillStyle = light ? '#6b4428' : '#3a2416';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 340; i++) {
    const y = r() * 1024;
    const a = 0.03 + r() * 0.09;
    g.strokeStyle = r() > 0.5 ? `rgba(120,78,44,${a})` : `rgba(14,8,4,${a + 0.04})`;
    g.lineWidth = 0.8 + r() * 4;
    g.beginPath();
    g.moveTo(0, y);
    const ph = r() * 10;
    for (let x = 0; x <= 1024; x += 24) g.lineTo(x, y + Math.sin(x * 0.005 + ph) * 14 + Math.sin(x * 0.02 + i) * 2);
    g.stroke();
  }
  // nœuds
  for (let k = 0; k < 3; k++) {
    const x = r() * 1024;
    const y = r() * 1024;
    for (let j = 12; j > 0; j--) {
      g.strokeStyle = `rgba(20,10,4,${0.05 + j * 0.006})`;
      g.beginPath();
      g.ellipse(x, y, j * 6, j * 2.2, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  return tex(c, { wrap: true });
}

export function leather() {
  const [c, g] = canvas(1024);
  const r = rng(23);
  g.fillStyle = '#1b3226';
  g.fillRect(0, 0, 1024, 1024);
  const img = g.getImageData(0, 0, 1024, 1024);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 12;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  // usure claire au centre
  const w = g.createRadialGradient(512, 560, 40, 512, 560, 560);
  w.addColorStop(0, 'rgba(255,255,255,0.06)');
  w.addColorStop(1, 'rgba(0,0,0,0.12)');
  g.fillStyle = w;
  g.fillRect(0, 0, 1024, 1024);
  // surpiqûre
  g.strokeStyle = 'rgba(205,190,150,0.55)';
  g.lineWidth = 3;
  g.setLineDash([14, 10]);
  g.strokeRect(26, 26, 972, 972);
  return tex(c);
}

export function parquet() {
  const [c, g] = canvas(1024);
  const r = rng(5);
  const pw = 128;
  for (let x = 0; x < 1024; x += pw) {
    let y = -r() * 400;
    while (y < 1024) {
      const len = 300 + r() * 400;
      const v = 38 + r() * 22;
      g.fillStyle = `rgb(${v + 22},${v + 6},${v - 8})`;
      g.fillRect(x, y, pw, len);
      for (let i = 0; i < 18; i++) {
        g.strokeStyle = `rgba(10,5,2,${0.05 + r() * 0.08})`;
        g.lineWidth = 1 + r() * 2;
        const lx = x + r() * pw;
        g.beginPath();
        g.moveTo(lx, y);
        g.lineTo(lx + (r() - 0.5) * 8, y + len);
        g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,0.6)';
      g.fillRect(x, y, pw, 2);
      y += len;
    }
    g.fillStyle = 'rgba(0,0,0,0.6)';
    g.fillRect(x, 0, 2, 1024);
  }
  return tex(c, { wrap: true });
}

export function plaster(color = '#24342c') {
  const [c, g] = canvas(512);
  const r = rng(9);
  g.fillStyle = color;
  g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 8;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  return tex(c, { wrap: true });
}

// Nuit derrière la fenêtre : ciel bleu, toits, quelques fenêtres allumées.
export function nightView() {
  const [c, g] = canvas(1024, 1024);
  const r = rng(31);
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, '#0b1630');
  sky.addColorStop(0.6, '#1d3260');
  sky.addColorStop(1, '#33416a');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) g.fillRect(r() * 1024, r() * 480, 1.5, 1.5);
  // lune
  const m = g.createRadialGradient(760, 220, 0, 760, 220, 80);
  m.addColorStop(0, 'rgba(240,240,255,1)');
  m.addColorStop(0.25, 'rgba(220,228,255,0.9)');
  m.addColorStop(0.3, 'rgba(160,180,240,0.25)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m;
  g.fillRect(600, 60, 320, 320);
  // toits parisiens
  // deux plans de toits : lointain (bleuté) puis proche (plus sombre)
  [[0.55, 140, 240, 34, 52], [1, 210, 380, 60, 110]].forEach(([shade, h0, h1, w0, w1], layer) => {
  let x = -20;
  while (x < 1024) {
    const w = w0 + r() * (w1 - w0);
    const h = h0 + r() * (h1 - h0);
    const k0 = layer ? 1 : 1.9;
    g.fillStyle = `rgb(${(10 + r() * 6) * k0 * shade + 8},${(14 + r() * 6) * k0 * shade + 10},${(28 + r() * 8) * k0 * shade + 18})`;
    g.beginPath();
    g.moveTo(x, 1024);
    g.lineTo(x, 1024 - h);
    g.lineTo(x + w * 0.15, 1024 - h - 18);
    g.lineTo(x + w * 0.85, 1024 - h - 18);
    g.lineTo(x + w, 1024 - h);
    g.lineTo(x + w, 1024);
    g.fill();
    // cheminées
    if (r() > 0.4) { g.fillRect(x + w * (0.2 + r() * 0.5), 1024 - h - 30, 5, 14); }
    const cols = Math.floor(w / 14);
    for (let row = 0; row < Math.floor(h / 22); row++) {
      for (let c = 0; c < cols; c++) {
        if (r() > (layer ? 0.9 : 0.94)) {
          g.fillStyle = `rgba(255,${190 + r() * 40},${120 + r() * 40},${0.45 + r() * 0.45})`;
          g.fillRect(x + 6 + c * 14, 1024 - h + 14 + row * 22, layer ? 5 : 3, layer ? 8 : 5);
        }
      }
    }
    x += w + (layer ? 0 : 6);
  }
  });
  return tex(c);
}

// Cadran émaillé blanc de l'horloge murale (chiffres romains).
export function regulatorDial() {
  const S = 1024;
  const [c, g] = canvas(S);
  const cx = S / 2;
  g.fillStyle = '#efe8d8';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = '#222';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(cx, cx, cx * 0.92, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(cx, cx, cx * 0.84, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    g.lineWidth = i % 5 ? 2 : 5;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * cx * 0.84, cx - Math.cos(a) * cx * 0.84);
    g.lineTo(cx + Math.sin(a) * cx * 0.92, cx - Math.cos(a) * cx * 0.92);
    g.stroke();
  }
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.fillStyle = '#1a1a1a';
  g.font = '400 92px "Tinos", "Times New Roman", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  R.forEach((t, i) => {
    const a = (i / 12) * Math.PI * 2;
    g.save();
    g.translate(cx + Math.sin(a) * cx * 0.7, cx - Math.cos(a) * cx * 0.7);
    g.rotate(a);
    g.fillText(t, 0, 0);
    g.restore();
  });
  return tex(c);
}

// Petite étiquette manuscrite (carton).
export function labelCard(text, sub) {
  const [c, g] = canvas(512, 256);
  g.fillStyle = '#efe6cf';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(120,90,40,0.6)';
  g.lineWidth = 4;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#2a2219';
  g.textAlign = 'center';
  g.font = 'italic 400 46px "Tinos", "Times New Roman", serif';
  g.fillText(text, 256, 112);
  g.font = '500 24px "IBM Plex Mono", monospace';
  g.fillStyle = '#8a6a22';
  g.fillText(sub, 256, 172);
  return tex(c);
}

// Cuir du bracelet : grain, surpiqûres le long des bords, trous de boucle.
export function strapLeather(holes = 0) {
  const [c, g] = canvas(1024, 256);
  const r = rng(77);
  g.fillStyle = '#3b2416';
  g.fillRect(0, 0, 1024, 256);
  const img = g.getImageData(0, 0, 1024, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 18;
    img.data[i] += n; img.data[i + 1] += n * 0.8; img.data[i + 2] += n * 0.6;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(214,196,160,0.9)';
  g.lineWidth = 5;
  g.setLineDash([16, 10]);
  [26, 230].forEach((y) => { g.beginPath(); g.moveTo(10, y); g.lineTo(1014, y); g.stroke(); });
  g.setLineDash([]);
  for (let k = 0; k < holes; k++) {
    g.fillStyle = '#120a05';
    g.beginPath();
    g.ellipse(600 + k * 70, 128, 14, 14, 0, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

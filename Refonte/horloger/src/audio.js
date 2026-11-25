// Sons synthétisés (aucun fichier) : tic-tac et clic métallique. Coupé par défaut.
let ctx = null;
let noise = null;
let enabled = false;

function ensure() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  const len = Math.floor(ctx.sampleRate * 0.05);
  noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
}

function burst(freq, q, gain, dur) {
  if (!enabled || !ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.01);
}

export const sound = {
  get on() { return enabled; },
  toggle() {
    ensure();
    enabled = !enabled;
    if (enabled && ctx && ctx.state === 'suspended') ctx.resume();
    return enabled;
  },
  tick(alt) { burst(alt ? 3600 : 4200, 6, 0.22, 0.03); },
  click() { burst(1900, 3, 0.5, 0.07); },
};

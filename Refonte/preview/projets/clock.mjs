// One epoch per tab for both preview routes. This module runs before scene loading.
const key = 'atlas.preview.clock.v1';
const now = () => Date.now();
let origin = now();
try {
  const saved = Number(sessionStorage.getItem(key));
  if (saved > 0 && saved <= origin) origin = saved;
  else sessionStorage.setItem(key, String(origin));
} catch {
  // In a private/sandboxed document the clock still works for this page.
}

export const cycleLength = 120;
export const looks = Object.freeze({jour: 94, nuit: 39});
export const elapsedSeconds = () => Math.max(0, (now() - origin) / 1000);
export const phaseSeconds = (seconds) => ((seconds % cycleLength) + cycleLength) % cycleLength;

export function phaseLabel(seconds) {
  const time = phaseSeconds(seconds);
  if (time < 7 || time >= 112) return 'Coucher';
  if (time < 24) return 'Heure bleue';
  if (time < 58) return 'Nuit';
  if (time < 80) return 'Aube';
  return 'Jour';
}

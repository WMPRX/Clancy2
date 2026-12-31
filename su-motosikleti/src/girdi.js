import nipplejs from 'nipplejs';

/** Klavye, ekran kolu ve düğmeler tek {yon, turbo, drift} üretir. Gaz otomatiktir. */
export function girdiKur({ bolge, turbo, drift }) {
  const tus = new Set(), bas = (...k) => k.some((c) => tus.has(c)), kol = { x: 0 }, dugme = { turbo: false, drift: false };
  addEventListener('keydown', (e) => { if (/^(Arrow|Space)/.test(e.code) && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') e.preventDefault(); tus.add(e.code); });
  addEventListener('keyup', (e) => tus.delete(e.code)); addEventListener('blur', () => { tus.clear(); dugme.turbo = dugme.drift = false; });
  const j = nipplejs.create({ zone: bolge, mode: 'dynamic', size: 130, lockX: true, color: { front: 'rgba(255,255,255,.8)', back: 'rgba(255,255,255,.22)' } });
  j.on('start', () => bolge.classList.add('denendi')); j.on('move', (e) => { kol.x = e.data.vector.x; }); j.on('end', () => { kol.x = 0; });
  for (const [ad, el] of [['turbo', turbo], ['drift', drift]]) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); dugme[ad] = true; el.classList.add('basili'); });
    for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(o, () => { dugme[ad] = false; el.classList.remove('basili'); });
  }
  addEventListener('contextmenu', (e) => e.preventDefault());
  let yumusak = 0;
  return (dt) => {
    const ham = (bas('ArrowRight', 'KeyD') ? 1 : 0) - (bas('ArrowLeft', 'KeyA') ? 1 : 0), k = Math.sign(kol.x) * Math.max(0, Math.abs(kol.x) - 0.08) ** 1.25 * 1.12;
    yumusak += (ham - yumusak) * (1 - Math.exp(-10 * dt)); // klavye aniden tam kırmasın
    return { yon: Math.max(-1, Math.min(1, yumusak + k)), turbo: dugme.turbo || bas('Space', 'ArrowUp', 'KeyW'), drift: dugme.drift || bas('ShiftLeft', 'ShiftRight', 'ArrowDown', 'KeyS') };
  };
}

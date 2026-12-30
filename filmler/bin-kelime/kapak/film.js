// YouTube kapağı: önde sakin Arthur, arkada boğazı kilitlenmiş kalabalık.
import { cast } from './kadro.js'; import * as O from './ortak.js'; import { aksam } from './sahne/b8.js';
export { cast }; export const look = 'dusk';
const PI = Math.PI;
export const scenes = {
  kapak(x) {
    const q = aksam(x, { saat: [19, 50], arthur: false, n: 120, balkon: false, on: false, z0: 8.6, kir: 1.1 });
    const a = O.giy(x.cast('arthur', { res: 1.6 }), 920);
    // ekranda sağ = -x
    const K = [['k3', 1.02, 5.35, 'shout'], ['k2', .28, 5.75, 'shock'], ['k4', 1.95, 5.75, 'shock'], ['k5', 1.05, 7.0, 'shout'], ['k6', -2.0, 6.0, 'shock'], ['k1', 2.35, 7.0, 'shout']].map(([n, X, Z, f], i) => { const h = O.giy(x.cast(n, { res: 1.2 }), 0).at(X, 0, Z, PI + [.12, .05, .2, 0, -.2, .1][i]); h.H.kirmizi(1); h.f = f; return h; });
    return t => {
      q.taban(t); x.G.uSun.value.set(.45, .55, -.6).normalize();
      a.at(-.55, .56, 3.93, PI - .26).pose('stand', t).face('deadpan'); a.gaze(0, 0); a.headTo(0, 0, 0); a.H.set(920).kirmizi(0);
      K.forEach((h, i) => { h.pose('stand', t, { ph: i }).face(h.f); if (i % 2 === 0 || i === 3) { h.arm('R', [-.08, 1.08, .20]); h.arm('L', [.08, 1.08, .20]); h.hand('L', 'open'); h.hand('R', 'open'); } });
      x.lamp(0, [.5, 2.6, 2.9], '#ffb488', 5.5); x.st.range = 9; x.hud = null;
      x.cut([[0, () => x.view({ p: [0, 2.0, 2.35], l: [0, 1.93, 5.3], fov: 42 }, { p: [0, 2.0, 2.35], l: [0, 1.93, 5.3], fov: 42 }, 0)]]);
    };
  },
};
export async function preload() {}
export function overlay(c, W, H) {
  const u = W / 1920, satir = (s, X, Y, b, renk) => { c.save(); c.translate(X * u, Y * u); c.rotate(-.045); c.font = `${b * u}px Anton`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = '#17101f'; c.lineWidth = 46 * u; c.strokeText(s, 10 * u, 14 * u); c.lineWidth = 34 * u; c.strokeText(s, 0, 0); c.fillStyle = renk; c.fillText(s, 0, 0); c.restore(); };
  const g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, 'rgba(23,16,31,.55)'); g.addColorStop(1, 'rgba(23,16,31,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .62);
  satir('NEDEN', 66, 292, 246, '#ffffff'); satir('SUSUYOR?', 66, 540, 246, '#ffd21f');
}

import { cast } from './ortak.js';
import p1 from './p1.js'; import p2 from './p2.js'; import p3 from './p3.js'; import p4 from './p4.js';
export { cast };
export const look = 'indoor';
export const scenes = { ...p1, ...p2, ...p3, ...p4 };
const crack = (g, W, H, cx, cy, k, seed = 1) => { if (k <= 0) return; const s = H / 1080; g.save(); g.lineCap = 'round'; for (let i = 0; i < 11; i++) { let a = i / 11 * 6.283 + Math.sin(i * 7 + seed) * .25, X = cx, Y = cy; const n = 7, L = (90 + 46 * ((i * 5) % 4)) * s; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < n; j++) { const f = Math.min(1, Math.max(0, k * n - j)); if (f <= 0) break; a += Math.sin(i * 3.1 + j * 5.7) * .35; X += Math.cos(a) * L * f * .55; Y += Math.sin(a) * L * f * .55; g.lineTo(X, Y); } g.strokeStyle = 'rgba(28,21,38,.9)'; g.lineWidth = 6 * s; g.stroke(); g.strokeStyle = 'rgba(235,240,255,.95)'; g.lineWidth = 2.4 * s; g.stroke(); } g.restore(); };
const dark = (g, W, H, k) => { if (k <= 0) return; const q = g.createRadialGradient(W / 2, H / 2, H * (.72 - .50 * k), W / 2, H / 2, H * (1.12 - .45 * k)); q.addColorStop(0, 'rgba(6,4,14,0)'); q.addColorStop(1, `rgba(6,4,14,${Math.min(1, .6 + .4 * k)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); };
export function overlay(g, W, H, x, T) { const id = x.sc.id, t = T - x.sc.t0, c = v => Math.min(1, Math.max(0, v)), o = x.ease.out;
  if (id === 'kirilgan') crack(g, W, H, W * .5, H * .60, o(c((t - x.word('kırılgan')) / .7)));
  if (id === 'burayakadar') crack(g, W, H, W * .52, H * .5, o(c((t - x.word('kırıldığını')) / .8)), 3);
  if (id === 'karar') { const b = Math.max(0, Math.sin(t * 7.2)) ** 4; dark(g, W, H, .75 * o(c(t / 1.1)) * (1 - .55 * c((t - x.sc.d + 1) / .9)) + .12 * b); } }

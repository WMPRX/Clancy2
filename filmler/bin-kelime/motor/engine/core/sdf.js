// Smooth-union SDF -> surface-nets mesh with vertex colours and skin weights.
// This is what gives the bodies their inflated, seamless "vinyl toy" volumes.
import * as THREE from 'three';
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const V = THREE.Vector3;
export { dist as sdfDist };
function dist(p, x, y, z) {
  if (p.t === 'cap') { // capsule with two radii, optionally flattened in z
    const fz = p.fz ?? 1, bx = p.b[0] - p.a[0], by = p.b[1] - p.a[1], bz = (p.b[2] - p.a[2]) / fz, px = x - p.a[0], py = y - p.a[1], pz = (z - p.a[2]) / fz;
    const L = bx * bx + by * by + bz * bz || 1e-9, h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / L));
    return (Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (p.ra + (p.rb - p.ra) * h)) * Math.min(1, fz);
  }
  let px = x - p.c[0], py = y - p.c[1], pz = z - p.c[2];
  if (p.rot) { p._m ??= new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.rot)).transpose().elements; const m = p._m; const a = m[0] * px + m[4] * py + m[8] * pz, b = m[1] * px + m[5] * py + m[9] * pz, c = m[2] * px + m[6] * py + m[10] * pz; px = a; py = b; pz = c; }
  if (p.t === 'ell') { const a = px / p.r[0], b = py / p.r[1], c = pz / p.r[2], k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / p.r[0], b / p.r[1], c / p.r[2]); return k1 < 1e-9 ? -Math.min(...p.r) : k0 * (k0 - 1) / k1; }
  if (p.t === 'box') { const r = p.rad ?? .02, a = Math.abs(px) - p.h[0] + r, b = Math.abs(py) - p.h[1] + r, c = Math.abs(pz) - p.h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r; }
  if (p.t === 'tor') { const s = p.sx ?? 1, q = Math.hypot(px / s, pz) - p.R; return Math.hypot(q, py) * Math.min(1, s) - p.r; }
  throw new Error('prim ' + p.t);
}
export function sdfGeometry(prims, { step = .016, k = .05, bones = null, soft = .05, paint = null, pad = .03 } = {}) {
  pad = Math.max(pad, step * 1.7); // the outermost grid layer is never meshed, so it must lie outside the shape
  const col = prims.map(p => new THREE.Color(p.color ?? '#ffffff'));
  const F = (x, y, z) => { let d = 1e9; for (const p of prims) if (!p.sub) d = smin(d, dist(p, x, y, z), p.k ?? k); for (const p of prims) if (p.sub) d = -smin(-d, dist(p, x, y, z), p.k ?? .01); return d; };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const grow = (q, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - r - pad); hi[i] = Math.max(hi[i], q[i] + r + pad); } };
  for (const p of prims) if (!p.sub) { if (p.t === 'cap') { grow(p.a, p.ra); grow(p.b, p.rb); } else grow(p.c, p.t === 'ell' ? Math.max(...p.r) : p.t === 'box' ? Math.hypot(...p.h) : (p.R + p.r) * Math.max(1, p.sx ?? 1)); }
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz), I = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[I(i, j, l)] = F(lo[0] + i * step, lo[1] + j * step, lo[2] + l * step);
  const vid = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], SI = [], SW = [], T = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let m = 0; for (let c = 0; c < 8; c++) { v[c] = g[I(i + (c & 1), j + (c >> 1 & 1), l + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); const A = [a & 1, a >> 1 & 1, a >> 2], B = [b & 1, b >> 1 & 1, b >> 2]; x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; z += A[2] + (B[2] - A[2]) * t; q++; }
    x = lo[0] + (i + x / q) * step; y = lo[1] + (j + y / q) * step; z = lo[2] + (l + z / q) * step;
    const e = step * .6; let gx = F(x + e, y, z) - F(x - e, y, z), gy = F(x, y + e, z) - F(x, y - e, z), gz = F(x, y, z + e) - F(x, y, z - e); const L = Math.hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
    const d0 = F(x, y, z); x -= gx * d0; y -= gy * d0; z -= gz * d0; // project onto the true surface: removes grid ripple
    vid[I(i, j, l)] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz);
    let bd = 1e9, bi = 0; const w = {}; prims.forEach((p, a) => { if (p.sub) return; const d = dist(p, x, y, z); if (d < bd) { bd = d; bi = a; } }); 
    prims.forEach(p => { if (p.sub || p.bone == null) return; const d = dist(p, x, y, z); w[p.bone] = Math.max(w[p.bone] ?? 0, Math.exp(-(d - bd) / soft * 2.2)); });
    const c = (paint && paint(x, y, z, bi, prims[bi])) || col[bi]; C.push(c.r, c.g, c.b);
    if (bones) { const o = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4); let s = o.reduce((a, b) => a + b[1], 0); for (let a = 0; a < 4; a++) { SI.push(o[a] ? bones.indexOf(o[a][0]) : 0); SW.push(o[a] ? o[a][1] / s : 0); } }
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? T.push(a, b, c, a, c, d) : T.push(a, c, b, a, d, c); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[I(i, j, l)] < 0;
    if (a !== g[I(i + 1, j, l)] < 0) quad(vid[I(i, j - 1, l - 1)], vid[I(i, j, l - 1)], vid[I(i, j, l)], vid[I(i, j - 1, l)], a);
    if (a !== g[I(i, j + 1, l)] < 0) quad(vid[I(i - 1, j, l - 1)], vid[I(i - 1, j, l)], vid[I(i, j, l)], vid[I(i, j, l - 1)], a);
    if (a !== g[I(i, j, l + 1)] < 0) quad(vid[I(i - 1, j - 1, l)], vid[I(i, j - 1, l)], vid[I(i, j, l)], vid[I(i - 1, j, l)], a);
  }
  const G = new THREE.BufferGeometry(), A = (n, a, s) => G.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); A('position', P, 3); A('normal', N, 3); A('color', C, 3); A('uv', new Array(P.length / 3 * 2).fill(0), 2);
  if (bones) { G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); A('skinWeight', SW, 4); }
  G.setIndex(T); return G;
}

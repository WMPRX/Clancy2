// Grips: the hand is modelled around the object it holds. The object's real surface is measured with rays, the
// fingers are bent onto it, and from then on hand + object move as one rigid piece hanging from the wrist.
// Canonical space of a grip = right hand; +Y is the axis being held (or up), left hands are mirrored in X.
//   wrap  : cup, glass, handle, umbrella  -> palm on the outer side, fingers across the front, thumb behind
//   pinch : coin, card, key, ticket       -> thumb in front of the lower edge, index finger behind it
//   flat  : phone, tablet, note pad       -> palm behind, thumb on one edge, fingertips on the other
//   two   : parcel, tray, TV              -> both palms on the sides, fingers round the front edge
import * as THREE from 'three';
import { sdfGeometry, sdfDist } from './sdf.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), UP = V3(0, 1, 0);
const FR = .0175, LEN = .108, WRIST = .084; // finger radius, finger length, wrist joint to palm centre (clears the cuff)
let WR = WRIST; // longer for characters with thick sleeves

// triangles of everything solid in obj, in obj's own parent-free space (its scale included, position and rotation not)
function solid(obj) {
  const T = [], base = new THREE.Matrix4().makeScale(obj.scale.x, obj.scale.y, obj.scale.z), v = V3();
  const walk = (o, m) => { if (o !== obj) { if (!o.visible || o.userData.billboard || o.userData.noGrip || o.isInstancedMesh || o.isSprite) return; o.updateMatrix(); m = m.clone().multiply(o.matrix); }
    if (o.isMesh && ![].concat(o.material).some(q => q.transparent)) { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count; for (let i = 0; i + 2 < n; i += 3) T.push([0, 1, 2].map(k => v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m).clone())); }
    o.children.forEach(c => walk(c, m)); };
  walk(obj, base); return T;
}
const box3 = T => { const b = new THREE.Box3(); T.forEach(t => t.forEach(p => b.expandByPoint(p))); return b; };
function cast(T, o, d) { let best = Infinity; const ray = new THREE.Ray(o, d), h = V3(); for (const t of T) if (ray.intersectTriangle(t[0], t[1], t[2], false, h)) best = Math.min(best, h.distanceTo(o)); return best; }

const cap = (d, c, a, b, ra, rb = ra, k = .008) => ({ t: 'cap', a, b, ra, rb, k, d, color: c }), ell = (c, p, r) => ({ t: 'ell', c: p, r, k: .02, color: c, d: 'avuç' });
const chain = (d, c, P, r0, r1, k = .003) => P.slice(1).map((p, i) => cap(d, c, P[i], p, r0 + (r1 - r0) * i / (P.length - 1), r0 + (r1 - r0) * (i + 1) / (P.length - 1), i ? k : .006));

function wrap(T, c, g) {
  const b = box3(T), r0 = g.r ?? Math.min(b.max.x - b.min.x, b.max.z - b.min.z) / 2, H = [b.min.y, b.max.y], R = (f, y) => { const u = V3(-Math.cos(f), 0, Math.sin(f)), o = u.clone().multiplyScalar(.8).setY(y), h = cast(T, o, u.clone().negate()); return g.r ?? (h < .8 ? .8 - h : null); };
  const gap = Math.min(.0335, Math.max(.024, (H[1] - H[0] - 2 * FR) / 2)), at = (f, y, r) => { const q = (R(f, y) ?? r0) + r * .90; return [-Math.cos(f) * q, y, Math.sin(f) * q]; }, rp = Math.max(R(0, 0) ?? r0, R(0, gap * .8) ?? 0, R(0, -gap * .8) ?? 0), px = -(rp + .029);
  const P = [ell(c, [px, 0, -.014], [.031, .050, .052]), cap('bilek', c, [px, 0, -.020], [px - .004, -.004, -.014 - WR], .038, .034, .02)];
  for (let i = 0; i < 3; i++) { const y = (1 - i) * gap, L = LEN * [.96, 1, .90][i], Q = [[px + .002, y * .94, .020]]; let len = 0; for (let f = .80; f < 4.4; f += .30) { const p = at(f, y, FR), l = Math.hypot(...p.map((v, k) => v - Q.at(-1)[k])); if (len + l > L && Q.length > 2) break; len += l; Q.push(p); } P.push(...chain('parmak' + (i + 1), c, Q, FR * 1.04, FR * .92)); }
  const Q = [[px + .010, gap * .5, -.034]]; let len = 0; for (let f = -.85; f > -3; f -= .32) { const p = at(f, gap * .75 + len * .12, .019), l = Math.hypot(...p.map((v, k) => v - Q.at(-1)[k])); if (len + l > .082 && Q.length > 2) break; len += l; Q.push(p); } P.push(...chain('başparmak', c, Q, .021, .0175));
  return { P, W: V3(px - .004, -.004, -.014 - WR), need: ['parmak1', 'parmak2', 'başparmak'] };
}
function pinch(T, c) {
  const b = box3(T), y = b.min.y, zf = b.max.z, zb = b.min.z, m = y - .064, P = [ell(c, [-.004, m, -.010], [.047, .050, .031]), cap('bilek', c, [-.002, m - .010, -.010], [0, m - WR, -.008], .038, .034, .02)];
  P.push(...chain('işaret', c, [[.020, y - .028, -.014], [.022, y - .002, zb - FR * 1.5], [.010, y + .032, zb - FR * .92]], FR * 1.04, FR * .92)); // behind the object
  P.push(...chain('başparmak', c, [[.040, m - .006, .004], [.046, y - .026, .022], [.030, y + .004, zf + .020], [.012, y + .024, zf + .0165]], .0215, .0185)); // in front of it
  [[-.012, 1], [-.040, .92]].forEach(([x, s], i) => P.push(...chain('kıvrık' + i, c, [[x, y - .026, -.010], [x + .001, y - .012 - .006 * i, .014], [x + .003, y - .034, .032], [x + .005, y - .062, .026]], FR * 1.04 * s, FR * .95 * s)));
  return { P, W: V3(0, m - WR, -.008), need: ['işaret', 'başparmak'] };
}
function flat(T, c) {
  const b = box3(T), w = (b.max.x - b.min.x) / 2, z0 = b.min.z, z1 = b.max.z, y = Math.min(0, b.min.y + .043), P = [ell(c, [.010, y, z0 - .025], [.046, .054, .0265]), cap('bilek', c, [.012, y - .014, z0 - .028], [.020, y - .016 - WR, z0 - .058], .038, .034, .02)]; // the heel of the palm sits under the edge and the wrist well behind it, so the cuff cannot come through the front
  P.push(...chain('başparmak', c, [[.036, y - .020, z0 - .020], [w + .017, y + .004, z0 - .002], [w + .013, y + .026, z1 + .006], [w + .003, y + .048, z1 + .0150]], .021, .0170));
  for (let i = 0; i < 3; i++) { const q = y + (1 - i) * .030; P.push(...chain('parmak' + (i + 1), c, [[-.012, q, z0 - .024], [-(w + .006), q + .003, z0 - .012], [-(w + .0155), q + .005, z1 - .002], [-(w + .003), q + .007, z1 + .0125]], FR * 1.04, FR * .86)); }
  return { P, W: V3(.020, y - .016 - WR, z0 - .058), need: ['parmak1', 'parmak2', 'başparmak'] };
}
// both hands: this builds the right one, the left one is built from the mirrored object, so lopsided things (a watering can) are touched on both sides
function two(T, c, g) {
  const b = box3(T), side = (y, z) => { const h = cast(T, V3(-.9, y, z), V3(1, 0, 0)); return h < .9 + 1e-6 ? .9 - h : null; }, front = (x, y) => { const h = cast(T, V3(x, y, .9), V3(0, 0, -1)); return h < 1.8 ? .9 - h : null; };
  if (b.max.y - b.min.y < .075) { // tray, board: fingers underneath, thumb on top
    const y0 = b.min.y, y1 = b.max.y, y = (y0 + y1) / 2, fl = .078 + (WR - WRIST) * 1.6, z = clamp(b.min.z + (b.max.z - b.min.z) * .30, b.min.z + .05, b.max.z - .05), w = Math.max(...[.12, .25, .4, .5, .6, .75].map(f => side(y0 + (y1 - y0) * f, z) ?? -1)), top = x => { const h = cast(T, V3(x, .9, z + .012), V3(0, -1, 0)); return h < 1.8 ? .9 - h : y1; }, bot = (x, q) => { const h = cast(T, V3(x, -.9, q), V3(0, 1, 0)); return h < 1.8 ? h - .9 : y0; };
    const P = [ell(c, [-(w + .030), y - .010, z - .004], [.036, .030, .050]), cap('bilek', c, [-(w + .034), y - .014, z - .014], [-(w + fl), y - .034, z - WR], .036, .034, .02)];
    for (let i = 0; i < 3; i++) { const q = z + (1 - i) * .031; P.push(...chain('parmak' + (i + 1), c, [[-(w + .026), y0 - .010, q], [-(w - .004), bot(-(w - .010), q) - FR * .95, q + .002], [-(w - .048), bot(-(w - .048), q) - FR * .88, q + .004]], FR * 1.04, FR * .92)); }
    P.push(...chain('başparmak', c, [[-(w + .034), y + .010, z + .004], [-(w + .010), top(-(w - .008)) + .019, z + .010], [-(w - .026), top(-(w - .026)) + .0165, z + .014]], .021, .0175));
    return { P, W: V3(-(w + fl), y - .034, z - WR), need: ['parmak1', 'parmak2', 'başparmak'] };
  }
  // look for the flattest patch of side wall near the middle: a spout or a handle is not something to press a palm on
  const dep = b.max.z - b.min.z, fl = .080 + (WR - WRIST) * 1.6, zmax = dep > .30 ? b.min.z + .17 : b.max.z - .070, y0 = g.y ?? -.02; let best = null;
  for (let y = b.min.y + .045; y <= b.max.y - .045 + 1e-6; y += .012) for (let z = Math.max(zmax - .09, b.min.z + .02); z <= Math.max(zmax, b.min.z + .02) + 1e-6; z += .015) { const S = [-.031, 0, .031].flatMap(a => [-.02, .012, .036].map(e => side(y + a, z + e))); if (S.some(v => v === null)) continue; const hi = Math.max(...S), cost = (hi - Math.min(...S)) * 1.2 + Math.abs(y - y0) * (g.y == null ? .12 : 5) + (zmax - z) * .08; if (!best || cost < best.cost - 1e-6) best = { cost, y, z, w: hi }; }
  const { y, z, w } = best ?? { y: clamp(y0, b.min.y + .045, b.max.y - .045), z: Math.max(zmax, b.min.z + .01), w: -b.min.x };
  const P = [ell(c, [-(w + .024), y, z], [.026, .050, .052]), cap('bilek', c, [-(w + .026), y, z - .01], [-(w + fl), y - .012, z - WR], .038, .034, .02)]; // wrists flare outwards, otherwise the cuffs cut into the sides
  for (let i = 0; i < 3; i++) { const q = y + (1 - i) * .031, s1 = side(q, z + .030) ?? w, f1 = front(-(s1 - .032), q), f = f1 !== null && f1 - z < .085 ? f1 : null, s2 = side(q, z + .066) ?? s1;
    P.push(...chain('parmak' + (i + 1), c, f !== null ? [[-(s1 + .022), q, z + .030], [-(s1 + .017), q, f - .006], [-(s1 + .002), q, f + .0160], [-(s1 - .032), q, f + .0155]] : [[-(s1 + .022), q, z + .024], [-(s1 + .0165), q, z + .048], [-(s2 + .0150), q, z + .074]], FR * 1.04, FR * .92)); }
  const u = side(y + .062, z + .006) ?? w, v = side(y + .084, z + .024) ?? u; P.push(...chain('başparmak', c, [[-(w + .024), y + .034, z - .010], [-(u + .018), y + .062, z + .006], [-(v + .0165), y + .084, z + .024]], .021, .0175));
  return { P, W: V3(-(w + fl), y - .012, z - WR), need: ['parmak1', 'parmak2', 'avuç'] };
}

/** Decide how something should be held. Props may carry userData.grip = {type, at:[x,y,z], axis:'x'|'y'|'z', r, spin}; anything else is read off its shape. */
export function planGrip(obj, color, o = {}) {
  const T0 = solid(obj), g = { ...(obj.userData.grip ?? {}), ...o }; if (!T0.length) throw new Error('hold(): nesnede tutulacak katı yüzey yok'); const b = box3(T0), s = b.getSize(V3()), c = b.getCenter(V3());
  // something wide on a thin stem (umbrella, sign on a stick, hammer, lollipop) is held by the stem
  if (!g.type && !g.at && Math.max(s.x, s.z) >= .16 && s.y > .25) { const n = 24, ok = []; for (let i = 1; i < n; i++) { const y = b.min.y + s.y * i / n; let R = 0; for (let a = 0; a < 6; a++) { const u = V3(Math.cos(a * 1.047), 0, Math.sin(a * 1.047)), h = cast(T0, V3(c.x, y, c.z).addScaledVector(u, 1.5), u.clone().negate()); if (h < 1.5) R = Math.max(R, 1.5 - h); } ok.push(R > 0 && R < .055 ? y : null); } let run = [], best = []; for (const y of [...ok, null]) { if (y != null) run.push(y); else { if (run.length > best.length) best = run; run = []; } } if (best.length * s.y / n > .11) { g.type = 'wrap'; g.at = [c.x / obj.scale.x, Math.min(best[0] + .16, (best[0] + best.at(-1)) / 2) / obj.scale.y, c.z / obj.scale.z]; } }
  g.type ??= Math.min(s.x, s.y, s.z) < .032 && Math.max(s.x, s.y, s.z) < .32 ? (s.y > .145 && s.x > .06 && s.x < .16 && s.z < .032 ? 'flat' : 'pinch') : Math.min(s.x, s.z) < .135 && Math.max(s.x, s.z) < .16 ? 'wrap' : 'two';
  if (g.r) g.r *= obj.scale.x; const at = g.at ? V3(...g.at).multiply(obj.scale) : c, ax = g.axis ?? (g.type === 'pinch' && s.x < s.z ? 'side' : g.type === 'pinch' && s.y < Math.min(s.x, s.z) ? 'lying' : 'y');
  // held by a handle at one side (jug, pan, watering can): turn it so the body points ahead of the knuckles, not across the chest
  if (g.type === 'wrap' && g.at && g.spin == null && ax === 'y' && g.sym !== 'z') { const m = V3(); T0.forEach(t => t.forEach(p => m.add(p))); m.divideScalar(T0.length * 3).sub(at); if (Math.hypot(m.x, m.z) > .07) g.spin = Math.atan2(m.x, m.z); }
  // axis x or z: carried by a handle, the rest of the object hangs below the fist
  const q = new THREE.Quaternion(); const hangs = (a, b, c) => q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(...a), V3(...b), V3(...c))).invert(); if (ax === 'x') hangs([0, 1, 0], [0, 0, -1], [-1, 0, 0]); if (ax === 'z') hangs([1, 0, 0], [0, 0, -1], [0, 1, 0]); if (ax === 'side') q.setFromAxisAngle(UP, Math.PI / 2); if (ax === 'lying') q.setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2); if (g.spin) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, g.spin));
  WR = WRIST + Math.max(0, (o.bulk ?? 1) - 1) * .085;
  const inv = q.clone().invert(), T = T0.map(t => t.map(p => p.clone().sub(at).applyQuaternion(inv))), build = { wrap, pinch, flat, two }[g.type]; let r = build(T, color, g);
  // contact report: how far each digit is from the real surface (negative = pressed in)
  const report = (P, T) => { const D = {}; for (const p of P) D[p.d] ??= Infinity; const hb = new THREE.Box3(); for (const p of P) for (const e of p.t === 'cap' ? [p.a, p.b] : [p.c]) hb.expandByPoint(V3(...e)); hb.expandByScalar(.07);
    const S = V3(), tb = new THREE.Box3(); for (const t of T) { tb.setFromPoints(t); if (!tb.intersectsBox(hb)) continue; const n = Math.min(90, Math.ceil(Math.max(t[0].distanceTo(t[1]), t[1].distanceTo(t[2]), t[2].distanceTo(t[0])) / .006)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { S.copy(t[0]).multiplyScalar(1 - (i + j) / n).addScaledVector(t[1], i / n).addScaledVector(t[2], j / n); if (!hb.containsPoint(S)) continue; for (const p of P) D[p.d] = Math.min(D[p.d], sdfDist(p, S.x, S.y, S.z)); } } return D; };
  const score = (q, D) => { const v = Object.entries(D); return Math.max(0, ...q.need.map(n => D[n])) + Math.max(0, -Math.min(...v.filter(([n]) => !n.startsWith('bilek')).map(e => e[1])) - .008); };
  // an odd shape can defeat the first guess: try other heights and keep the one whose fingers really lie on the surface
  const best = (T, first) => { let q = first, D = report(q.P, T), s = score(q, D); if (s > .004 && g.y == null) { const bb = box3(T); for (let y = bb.min.y + .045; y <= bb.max.y - .045; y += .018) { const n = two(T, color, { ...g, y }), E = report(n.P, T), e = score(n, E) + Math.abs(y + .02) * .03; if (e < s) { q = n; D = E; s = e; } } } return [q, D]; };
  let D, rL = null; if (g.type !== 'two') D = report(r.P, T); else { [r, D] = best(T, r); const M = T.map(t => t.map(p => V3(-p.x, p.y, p.z))), [l, E] = best(M, two(M, color, g)); rL = l; for (const n in E) D[n + ' (sol)'] = E[n]; r.need = [...r.need, ...rL.need.map(n => n + ' (sol)')]; }
  const touch = r.need.map(n => D[n]), gap = Math.max(...touch), press = -Math.min(...Object.entries(D).filter(([n]) => !n.startsWith('bilek')).map(e => e[1]));
  // left hand: mirror the pose, not the object (its lettering must stay readable)
  const qi = inv.clone(), qL = new THREE.Quaternion(inv.x, -inv.y, -inv.z, inv.w), atL = V3(-at.x, at.y, at.z); if (g.sym === 'z') { qL.multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI)); atL.set(at.x, at.y, -at.z); }
  const yt = b.max.y - at.y, h = cast(T0.map(t => t.map(p => p.clone().sub(at))), V3(0, yt - .006, -.8), V3(0, 0, 1));
  const pts = []; for (const t of T0) { const n = Math.min(24, Math.ceil(Math.max(t[0].distanceTo(t[1]), t[1].distanceTo(t[2]), t[2].distanceTo(t[0])) / .022)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) pts.push(V3().addScaledVector(t[0], 1 - (i + j) / n).addScaledVector(t[1], i / n).addScaledVector(t[2], j / n)); }
  return { type: g.type, pts: pts.length > 3000 ? pts.filter((_, i) => i % Math.ceil(pts.length / 3000) === 0) : pts, P: r.P, W: r.W, PL: rL?.P, WL: rL?.W, back: -box3(T).min.z, at, atL, qi, qL, digits: D, gap, press, upright: g.type === 'wrap' && ax === 'y', hang: g.type === 'wrap' && ax !== 'y', wide: Math.max(...T.flat().map(p => p.x), 0), top: yt, rim: h < .8 ? .8 - h : s.z / 2, turn: g.turn };
}
export function gripGeometry(plan, side, step) { const g = sdfGeometry((side === 'L' && plan.PL) || plan.P, { step, k: .008 }); if (side === 'L') { for (const n of ['position', 'normal']) { const a = g.attributes[n]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } return g; }

/** Orientation of the grip from what the object needs (upright, facing) and what the forearm allows. All vectors in character space, right-hand sense. */
export function gripBasis(plan, F, { tilt = 0, face = null } = {}) {
  let X, Y, Z; const fwd = V3(0, 0, 1);
  if (plan.type === 'wrap') { Y = plan.hang ? fwd.clone() : V3(0, Math.cos(tilt), -Math.sin(tilt)); Z = F.clone().addScaledVector(Y, -F.dot(Y)); if (!plan.hang) { const l = Z.length(), a = l > .02 ? clamp(Math.atan2(Z.x, Z.z), -.35, plan.turn ?? .42) : .2; Z.set(Math.sin(a), 0, Math.cos(a)); Z.addScaledVector(Y, -Z.dot(Y)); } else if (Z.length() < .2) Z.set(0, -1, 0); Z.normalize(); }
  else { Z = (face ?? fwd).clone().normalize(); const u = F.clone().multiplyScalar(.75).add(V3(0, .55, 0)); Y = u.addScaledVector(Z, -u.dot(Z)); if (Y.length() < .15) Y = UP.clone().addScaledVector(Z, -Z.y); Y.normalize(); }
  X = V3().crossVectors(Y, Z).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  if (plan.type === 'pinch' || plan.type === 'flat') { const a = Y.angleTo(F), M = .95; if (a > M) { const ax = V3().crossVectors(Y, F); if (ax.length() > 1e-4) q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax.normalize(), a - M)); } } // a wrist gives up facing the camera before it breaks
  return q;
}
/** Direction the hand points in (wrist to knuckles), for the bent-wrist check. */
export const handAxis = (plan, R) => (plan.type === 'wrap' || plan.type === 'two' ? V3(0, 0, 1) : UP.clone()).applyQuaternion(R);

// Runtime: turns film.js (visuals) + timeline.json (timing) into frames. Every frame is a pure function of its index.
import * as THREE from 'three';
import { ToonRenderer, LOOKS, G, toon } from './toon.js';
import { Character, EXPR } from './character.js';
import * as kit from './kit.js';
import { caption, hud, iris } from './overlay.js';
const V3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = { lin: u => u, in: u => u * u * u, out: u => 1 - Math.pow(1 - u, 3), inOut: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, soft: u => u * u * (3 - 2 * u), expo: u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u), whip: u => u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2, back: u => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2), bounce: u => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .9375 : n * (u -= 2.625 / d) * u + .984375; } };
const noise1 = (t, s) => Math.sin(t * 1.31 + s) * .5 + Math.sin(t * 2.17 + s * 2.3) * .3 + Math.sin(t * 3.7 + s * 4.1) * .2;

export class Film {
  constructor(canvas, mod, tl, o = {}) {
    this.mod = mod; this.tl = tl; this.W = o.w ?? tl.size[0]; this.H = o.h ?? tl.size[1]; this.fps = o.fps ?? tl.fps; this.gl = document.createElement('canvas'); this.R = new ToonRenderer(this.gl, this.W, this.H, { shadowSize: o.shadow ?? 2048 });
    canvas.width = this.W; canvas.height = this.H; this.x2 = canvas.getContext('2d'); this.canvas = canvas; this.shutter = o.shutter ?? 260 / 360; this.nMin = o.nMin ?? 4; this.nMax = o.nMax ?? 16; this.cur = null; this.overlay = o.overlay !== false; }
  ctx(sc) { // everything a scene may touch
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, this.W / this.H, .05, 700), F = this; const st = { shake: 0, hand: .35, speed: 0, speedC: [.5, .5], flash: 0, fade: 0, iris: 1, irisC: [.5, .5], focus: null, range: 14, motion: 0, grade: {}, ink: 1 };
    const x = { THREE, G, toon, kit, ...kit, Character, EXPR, LOOKS, ease, V3, clamp, scene, cam, st, sc, d: sc.d, t: 0, u: 0, _chars: [],
      cast: (n, o = {}) => { const c = new Character({ ...(F.mod.cast?.[n] ?? {}), ...o }); scene.add(c.group); x._chars.push(c); return c; },
      add: (...a) => { a.flat().forEach(o => scene.add(o)); return a[0]; },
      look: (n, o = {}) => { x._look = { ...LOOKS[n], ...o }; F.R.look(x._look); if (o.sky !== false && !o.noSky) { x._sky && scene.remove(x._sky); x._sky = kit.sky(o.sky ? x._look : n, o.skyOpts); scene.add(x._sky); } return x._look; },
      word: (w, n = 0) => { const L = (sc.words ?? []).filter(q => q.k.startsWith(w.toLocaleLowerCase('tr'))); return L[n] ? L[n].s - sc.t0 : sc.d * .5; }, // start of a spoken word, scene-relative
      seg: (a, b, e = 'soft') => ease[e](clamp((x.t - a) / Math.max(1e-6, b - a))), // 0..1 progress between two scene times
      pulse: (a, d = .3) => { const k = (x.t - a) / d; return k < 0 || k > 1 ? 0 : Math.sin(k * Math.PI); },
      blinks: (c, s = 0) => { const p = ((x.t + s * 1.7) % 3.1) / .16; c.blink(p < 1 ? Math.sin(p * Math.PI) : 0); },
      talk: (c, s = 0) => { const w = (sc.words ?? []).find(q => x.T >= q.s && x.T < q.e); c.talk(w ? .35 + .65 * Math.abs(Math.sin((x.T - w.s) * 17 + s)) : 0); },
      lamp: (i, p, color, r = 6) => { G.uLampPos.value[i].set(...p, r); G.uLampCol.value[i].set(color); G.uLamps.value = Math.max(G.uLamps.value, i + 1); },
      // ---- camera: views are {at, az, el, d, fov, roll} (orbit) or {p, l, fov, roll} (free) ----
      _v: v => { if (v.p) return { p: V3(v.p), l: V3(v.l), fov: v.fov ?? 40, roll: v.roll ?? 0 }; const at = V3(v.at), az = v.az ?? 0, el = v.el ?? 0, d = v.d ?? 3; return { p: V3([Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d]).add(at), l: at, fov: v.fov ?? 40, roll: v.roll ?? 0 }; },
      view: (a, b = null, u = null, e = 'soft') => { let v; if (!b) v = x._v(a); else { const k = ease[e](clamp(u ?? x.u)); if (!a.p && !b.p) { const m = (p, q, z) => (p ?? z) + ((q ?? p ?? z) - (p ?? z)) * k, A = a.at, B = b.at ?? a.at; v = x._v({ at: A.map((q, i) => q + (B[i] - q) * k), az: m(a.az, b.az, 0), el: m(a.el, b.el, 0), d: m(a.d, b.d, 3), fov: m(a.fov, b.fov, 40), roll: m(a.roll, b.roll, 0) }); } else { const A = x._v(a), B = x._v(b); v = { p: A.p.lerp(B.p, k), l: A.l.lerp(B.l, k), fov: A.fov + (B.fov - A.fov) * k, roll: A.roll + (B.roll - A.roll) * k }; } } x._cam = v; },
      cut: L => { let i = 0; while (i < L.length - 1 && (x.tc ?? x.t) >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? sc.d; L[i][1](clamp((x.t - a) / Math.max(.001, b - a)), x.t - a, b - a); return i; }, // shot list inside a scene
      shakeAt: (at, amp = .06, decay = 7) => { const k = x.t - at; if (k >= 0) st.shake = Math.max(st.shake, amp * Math.exp(-k * decay)); },
      hold: (at, d = .16) => { if (x.t > at) x.t = x.t < at + d ? at : x.t - d; } // hit-stop: freeze the action on an impact, call first in update
    }; return x; }
  load(i) { if (this.cur?.i === i) return this.cur; if (this.cur) this.cur.x.scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose?.(); for (const m of [].concat(o.material ?? [])) { m.uniforms?.uMap?.value?.dispose?.(); m.dispose(); } });
    const sc = this.tl.scenes[i], x = this.ctx(sc); for (let k = 0; k < 6; k++) { G.uLampPos.value[k].set(0, -999, 0, 1); G.uLampCol.value[k].set('#000'); } G.uLamps.value = 0; x.look(sc.look ?? this.mod.look ?? 'day'); const f = this.mod.scenes[sc.id] ?? this.mod.scenes[sc.use]; if (!f) throw new Error('film.js has no scene "' + sc.id + '"'); const up = f(x) ?? (() => {}); return this.cur = { i, x, up }; }
  eval(T) { const { x, up } = this.cur, s = x.st; Object.assign(s, { shake: 0, hand: .35, speed: 0, flash: 0, fade: 0, iris: 1, motion: 0, focus: null, range: 14, grade: {}, ink: 1 }); x.T = T; x.t = clamp(T - x.sc.t0, 0, x.sc.d); x.rt = x.t; x.u = x.t / x.sc.d; G.uTime.value = T; up(x.t, x);
    const v = x._cam ?? x._v({ at: [0, 1, 0], d: 4 }), h = s.hand * .011 * Math.max(.5, v.p.distanceTo(v.l) * .35), c = x.cam; c.position.copy(v.p).add(V3([noise1(T * .8, 1) * h, noise1(T * .7, 5) * h, 0])); const l = v.l.clone().add(V3([noise1(T * .6, 9) * h * .6, noise1(T * .65, 3) * h * .6, 0])); if (s.shake) { l.x += noise1(T * 41, 2) * s.shake; l.y += noise1(T * 47, 7) * s.shake; } c.fov = v.fov; c.up.set(0, 1, 0); if (Math.abs(v.p.clone().sub(v.l).normalize().y) > .995) c.up.set(0, 0, -1); c.lookAt(l); c.rotateZ(v.roll + (s.shake ? noise1(T * 37, 4) * s.shake * .25 : 0)); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    x.scene.traverse(o => { if (o.userData.billboard) { const q = new THREE.Quaternion(); o.parent.getWorldQuaternion(q); o.quaternion.copy(q.invert().multiply(c.quaternion)); } if (o.userData.sky) o.position.copy(c.position); }); x.scene.updateMatrixWorld(true); return l; }
  frame(i, o = {}) {
    const T = i / this.fps, tl = this.tl; let k = tl.scenes.findIndex(s => T < s.t1 - 1e-6); if (k < 0) k = tl.scenes.length - 1; const { x } = this.load(k), sc = x.sc, R = this.R; x.tc = T - sc.t0 + 1e-6; // the shot is chosen once per frame, so motion blur never mixes two shots
    R.look(x._look);
    const sh = this.shutter / this.fps, a = clamp(T - sh / 2, sc.t0, sc.t1 - 1e-4), b = clamp(T + sh / 2, sc.t0, sc.t1 - 1e-4), pr = l => { const p = l.clone().project(x.cam); return [p.x * this.W / 2, p.y * this.H / 2]; };
    const tracks = () => x._chars.slice(0, 14).flatMap(c => !c.group.visible ? [] : [c.b.hips, c.head, c.b.wrL, c.b.wrR, c.b.anL, c.b.anR].map(o => { if (!o) return null; const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).project(x.cam); return v.z > 1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3 ? null : [v.x * this.W / 2, v.y * this.H / 2]; }));
    const L = this.eval(a).clone(), far = x.cam.position.clone().add(L.clone().sub(x.cam.position).multiplyScalar(3)).add(V3([1, 1, 0])), p0 = pr(L), q0 = pr(far), t0 = tracks(); this.eval(b); const t1 = tracks(); const p1 = pr(L), q1 = pr(far); const mv = Math.max(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), x.st.motion * this.H / 1080, ...t0.map((p, i) => p && t1[i] ? Math.hypot(p[0] - t1[i][0], p[1] - t1[i][1]) : 0)); // fastest thing on screen decides the sub-frame count
    const n = o.n ?? Math.round(clamp(Math.ceil(mv / (7 * this.H / 1080)), this.nMin, this.nMax)), still = mv < .6 && x.st.motion === 0; R.begin(); let l;
    for (let s = 0; s < n; s++) { const t = still ? T : a + (b - a) * (n > 1 ? s / (n - 1) : .5); if (!still || s === 0) l = this.eval(clamp(t, sc.t0, sc.t1 - 1e-4)); R.shadowRange = x.st.range; R.ink.material.uniforms.uInkMul.value = x.st.ink; R.sub(x.scene, x.cam, V3(x.st.focus ?? [l.x, 0, l.z]), ((s * .754877) % 1) - .5, ((s * .569840 + .3) % 1) - .5, s === 0 || (!still && s % 4 === 0)); }
    const g = R.grade.material.uniforms, st = x.st; g.uSpeed.value = st.speed; g.uSpeedC.value.set(...st.speedC); g.uFlash.value = st.flash; g.uFade.value = st.fade; R.end();
    const c = this.x2; c.drawImage(this.gl, 0, 0); if (st.iris < 1) iris(c, this.W, this.H, st.iris, ...st.irisC); if (this.overlay) { const h = [...(tl.hud ?? [])].reverse().find(q => T >= q.t); if (h && !h.off && !sc.noHud) hud(c, this.W, this.H, h, T); this.mod.overlay?.(c, this.W, this.H, x, T); if (!sc.noCaption) caption(c, this.W, this.H, tl.cards.find(q => T >= q.s && T < q.e), T); }
    return { n, mv: Math.round(mv), scene: sc.id }; }
}

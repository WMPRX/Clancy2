import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AYAR } from './ayar.js';
import { dalga } from './dalga.js';
import * as pist from './pist.js';

const R = new THREE.Color();
/** Geometriyi tek renge boyar ve birleştirilebilir hale getirir: bütün modeller bir çizim çağrısında çıkar. */
export function boya(g, renk) {
  g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
  const n = g.attributes.position.count, c = new Float32Array(n * 3); R.set(renk); for (let i = 0; i < n; i++) R.toArray(c, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export const birlestir = (l) => mergeGeometries(l);
export const mat = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, ...o });
const tohum = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

function ada(a, i) {
  const r = tohum(97 + i * 31), HALKA = 20, DILIM = 44, konum = [], renk = [], sira = [], f = Array.from({ length: 5 }, () => [r() * 6.3, 0.05 + r() * 0.09]);
  const kaba = (x, z) => Math.sin(x * f[0][1] * 2 + f[0][0]) * Math.cos(z * f[1][1] * 2 + f[1][0]) * 0.5 + Math.sin(x * f[2][1] * 5 + z * 0.2 + f[2][0]) * 0.2 + Math.cos(z * f[3][1] * 6 - x * 0.17 + f[3][0]) * 0.2;
  const yuk = (x, z) => { const p = Math.hypot(x, z) / a.r; return p > 1 ? (1 - p) * 9 : p > 0.8 ? (1 - p) * 7 : 1.4 + a.h * Math.pow(1 - (p / 0.8) ** 2, 1.25) * (0.86 + kaba(x, z) * 0.5); };
  for (let h = 0; h <= HALKA; h++) for (let d = 0; d < DILIM; d++) {
    const p = (h / HALKA) * 1.14, t = (d / DILIM) * 6.2832, x = Math.cos(t) * p * a.r, z = Math.sin(t) * p * a.r, y = yuk(x, z), egim = Math.abs(yuk(x + 1.5, z) - yuk(x - 1.5, z)) + Math.abs(yuk(x, z + 1.5) - yuk(x, z - 1.5)), k = kaba(x * 3, z * 3);
    konum.push(x, y, z); R.set(y < 1.5 ? 0xf3dca4 : egim > 4.6 ? 0x8d7f76 : y > a.h * 0.62 ? 0x4f9440 : 0x74b545); R.multiplyScalar(1 + k * 0.16); renk.push(R.r, R.g, R.b);
    if (h < HALKA) { const A = h * DILIM + d, B = h * DILIM + ((d + 1) % DILIM); sira.push(A, B, A + DILIM, B, B + DILIM, A + DILIM); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(konum, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(sira); g.computeVertexNormals();
  const palmiye = []; for (let k = 0; k < Math.round(a.r * 0.62); k++) { const t = r() * 6.2832, p = 0.42 + r() * 0.42, x = Math.cos(t) * p * a.r, z = Math.sin(t) * p * a.r; palmiye.push([a.x + x, yuk(x, z) - 0.2, a.z + z, r() * 6.28, 0.85 + r() * 0.6]); }
  return { g, palmiye };
}

function palmiyeGeo() {
  const l = [], govde = new THREE.CatmullRomCurve3([[0, 0, 0], [0.35, 2.2, 0], [1, 4.4, 0], [1.9, 6.3, 0]].map((p) => new THREE.Vector3(...p)));
  l.push(boya(new THREE.TubeGeometry(govde, 7, 0.2, 6), 0x9a7650));
  for (let i = 0; i < 9; i++) { // yaprak: aşağı kıvrılan, ortası sırtlı şerit
    const k = [], s = [], n = 6; for (let j = 0; j <= n; j++) { const u = j / n, x = u * 3.3, y = 0.55 * Math.sin(u * 2.2) - u * u * 1.9, e = 0.5 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI); k.push(x, y - e * 0.35, -e, x, y, 0, x, y - e * 0.35, e); if (j < n) { const a = j * 3; s.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(s); g.computeVertexNormals(); g.rotateZ(i % 2 ? 0.28 : 0).rotateY((i / 9) * 6.2832 + (i % 2) * 0.2).translate(1.9, 6.3, 0); l.push(boya(g, i % 2 ? 0x3f9c3a : 0x2f8335));
  }
  for (let i = 0; i < 3; i++) l.push(boya(new THREE.SphereGeometry(0.2, 6, 5).translate(1.9 + Math.cos(i * 2.1) * 0.3, 6.05, Math.sin(i * 2.1) * 0.3), 0x6b4a2b));
  return birlestir(l);
}
const tuval = (w, h, ciz) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export function dunyaKur(sahne) {
  const palmiye = [];
  pist.ADALAR.forEach((a, i) => { const b = ada(a, i), m = new THREE.Mesh(b.g, mat({ roughness: 0.95 })); m.position.set(a.x, 0, a.z); sahne.add(m); palmiye.push(...b.palmiye); });
  const pg = new THREE.InstancedMesh(palmiyeGeo(), mat({ side: THREE.DoubleSide, roughness: 0.8 }), palmiye.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), o = new THREE.Vector3();
  palmiye.forEach(([x, y, z, d, b], i) => pg.setMatrixAt(i, M.compose(v.set(x, y, z), Q.setFromAxisAngle(Y, d), o.setScalar(b)))); pg.frustumCulled = false; sahne.add(pg);

  { // deniz feneri ve uzak dağlar
    const l = []; for (let i = 0; i < 6; i++) l.push(boya(new THREE.CylinderGeometry(2.05 - i * 0.2, 2.25 - i * 0.2, 3, 16).translate(0, i * 3 + 1.5, 0), i % 2 ? 0xe8432e : 0xfbf7ef));
    l.push(boya(new THREE.CylinderGeometry(1.7, 1.7, 0.4, 16).translate(0, 18.2, 0), 0x2b3440), boya(new THREE.CylinderGeometry(0.8, 0.8, 1.8, 10).translate(0, 19.3, 0), 0xfff0b8), boya(new THREE.ConeGeometry(1.4, 1.5, 16).translate(0, 20.9, 0), 0xe8432e));
    const f = new THREE.Mesh(birlestir(l), mat({ roughness: 0.6 })), a = pist.ADALAR[3]; f.position.set(a.x, a.h * 0.95, a.z); sahne.add(f);
  }
  const dag = new THREE.Group(); sahne.add(dag);
  [[1000, 74, 0xa9c4d6, 3], [860, 40, 0x86aabd, 8]].forEach(([r, h, renk, s]) => { const k = [], ix = [], n = 160, b = tohum(s * 77), f = Array.from({ length: 6 }, () => b() * 6.3); for (let i = 0; i <= n; i++) { const t = (i / n) * 6.2832, y = h * Math.max(0, Math.sin(t * 3 + f[0]) * 0.5 + Math.sin(t * 7 + f[1]) * 0.3 + Math.sin(t * 17 + f[2]) * 0.14 + Math.sin(t * 41 + f[3]) * 0.05 + 0.12); k.push(Math.cos(t) * r, -4, Math.sin(t) * r, Math.cos(t) * r, y, Math.sin(t) * r); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(ix); dag.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: renk, side: THREE.DoubleSide }))); });

  // Şamandıralar: sol kırmızı, sağ sarı
  const sg = birlestir([boya(new THREE.CylinderGeometry(0.95, 1.05, 0.7, 14).translate(0, 0.1, 0), 0xffffff), boya(new THREE.ConeGeometry(0.72, 2.3, 14).translate(0, 1.5, 0), 0xffffff), boya(new THREE.SphereGeometry(0.2, 8, 6).translate(0, 2.7, 0), 0x30363d)]);
  const sam = new THREE.InstancedMesh(sg, mat({ roughness: 0.45 }), pist.SAMANDIRALAR.length); sam.frustumCulled = false; pist.SAMANDIRALAR.forEach((s, i) => sam.setColorAt(i, R.set(s.yon < 0 ? 0xff3b26 : 0xffc812))); sahne.add(sam);

  // Viraj okları
  const ok = tuval(256, 128, (c, w, h) => { c.fillStyle = '#ff4a2f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 24; c.lineJoin = 'miter'; for (const x of [40, 116, 192]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 36, 64); c.lineTo(x, 108); c.stroke(); } }), oklar = new THREE.Group(); sahne.add(oklar);
  const okMat = [1, -1].map((y) => { const t = ok.clone(); t.repeat.x = y; t.offset.x = y < 0 ? 1 : 0; t.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }); }), tabela = new THREE.BoxGeometry(5.2, 2.4, 0.25);
  let sonOk = -99; pist.P.forEach((p, i) => { if (Math.abs(p.egrilik) > 0.0125 && (i - sonOk) * pist.BIRIM > 24) { sonOk = i; const yon = Math.sign(p.egrilik), m = new THREE.Mesh(tabela, okMat[yon > 0 ? 0 : 1]), u = AYAR.pistYari + 7; m.position.set(p.x - p.sx * yon * u, 1.7, p.z - p.sz * yon * u); m.rotation.y = Math.atan2(-p.tx, -p.tz); oklar.add(m); } });

  // Rampalar
  const rt = tuval(256, 256, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = '#ff5436'; for (let y = -64; y < 320; y += 86) { c.beginPath(); c.moveTo(0, y + 64); c.lineTo(128, y); c.lineTo(256, y + 64); c.lineTo(256, y + 108); c.lineTo(128, y + 44); c.lineTo(0, y + 108); c.fill(); } });
  for (const r of pist.RAMPALAR) {
    const b = r.boy / 2, e = r.en / 2, g = new THREE.BufferGeometry(), V = [[-e, -0.6, b], [e, -0.6, b], [-e, r.yuk, -b], [e, r.yuk, -b], [-e, -0.8, -b], [e, -0.8, -b]], yuz = [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4], [0, 2, 4], [1, 5, 3]], uv = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 0.02], [0.02, 0.02]];
    g.setAttribute('position', new THREE.Float32BufferAttribute(yuz.flat().flatMap((i) => V[i]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(yuz.flatMap((f, k) => f.flatMap((i) => (k < 2 ? uv[i] : [0.02, 0.98]))), 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: rt, roughness: 0.5, side: THREE.DoubleSide })); m.position.set(r.x, 0, r.z); m.rotation.y = r.yaw; sahne.add(m);
  }

  // Şişme başlangıç kemeri
  const kemer = new THREE.Group(), b0 = pist.yer(0), G = AYAR.pistYari + 3, yay = new THREE.CatmullRomCurve3([[-G, -1, 0], [-G, 6.5, 0], [-G * 0.72, 11, 0], [0, 12.6, 0], [G * 0.72, 11, 0], [G, 6.5, 0], [G, -1, 0]].map((p) => new THREE.Vector3(...p)));
  kemer.add(new THREE.Mesh(new THREE.TubeGeometry(yay, 48, 1.15, 12), new THREE.MeshStandardMaterial({ color: 0xff5436, roughness: 0.35 })));
  const yazi = tuval(1024, 160, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#14252e'; for (let i = 0; i < 32; i++) for (const y of [0, 1, 6, 7]) if ((i + y) % 2) c.fillRect(i * 32, y * 20, 32, 20); c.font = 'italic 800 84px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DALGA YARIŞI', w / 2, h / 2 + 4); });
  const levha = new THREE.Mesh(new THREE.PlaneGeometry(23, 3.6), new THREE.MeshStandardMaterial({ map: yazi, roughness: 0.7 })), arka = levha.clone(); levha.position.set(0, 8.9, 0.2); arka.position.set(0, 8.9, -0.2); arka.rotation.y = Math.PI; kemer.add(levha, arka); kemer.position.set(b0.x, 0, b0.z); kemer.rotation.y = b0.yaw; sahne.add(kemer);

  // Turbo halkaları
  const hg = new THREE.TorusGeometry(1.5, 0.17, 10, 36), halka = pist.HALKALAR.map((h) => { const m = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 1.7, 1.05) })); m.position.set(h.x, 1.6, h.z); m.rotation.y = h.yaw; sahne.add(m); return m; });

  // Yelkenliler ve martılar
  const yg = birlestir([boya(new THREE.SphereGeometry(1, 14, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2).scale(1.5, 1.3, 4.4).translate(0, 0.9, 0), 0xfaf6ec), boya(new THREE.CylinderGeometry(1, 1, 0.12, 14).scale(1.5, 1, 4.4).translate(0, 0.92, 0), 0xc58f55), boya(new THREE.CylinderGeometry(0.08, 0.1, 10, 6).translate(0, 5.9, -0.4), 0xe8e4da), boya(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0.1, 2, -0.3, 0.9, 2, 4, 0.1, 10.4, -0.3, 0.1, 1.6, -0.7, 0.7, 1.6, -4, 0.1, 8.6, -0.7], 3)).setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([1, 0.2, 0]).flat(), 3)), 0xffffff)]);
  const yelken = [[-45, -10, 0.6], [240, -40, 2.2], [40, 255, 1.4], [150, -285, 0.2], [340, 190, 2.7]].map(([x, z, d]) => { const m = new THREE.Mesh(yg, mat({ side: THREE.DoubleSide, roughness: 0.6 })); m.position.set(x, 0, z); m.rotation.y = d; m.scale.setScalar(1.3); sahne.add(m); return m; });
  const kg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.3, 0, 0, 0.35, 1.3, 0, 0.1, 0, 0, 0.35, 0, 0, -0.3, -1.3, 0, 0.1], 3)), marti = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(kg.clone(), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); m.userData = { a: pist.ADALAR[i % 5], f: i * 2.3, r: 22 + (i % 4) * 9 }; sahne.add(m); return m; });

  const E = new THREE.Euler();
  return (t, dt, kamera) => {
    dag.position.set(kamera.position.x, 0, kamera.position.z);
    pist.SAMANDIRALAR.forEach((s, i) => { s.egim *= Math.exp(-2.2 * dt); const h = dalga(s.x, s.z, t); E.set(Math.sin(t * 1.3 + i) * 0.09 + Math.sin(t * 11) * s.egim * 0.9, 0, Math.cos(t * 1.1 + i * 2) * 0.09 + Math.cos(t * 9) * s.egim * 0.7); sam.setMatrixAt(i, M.compose(v.set(s.x, h - 0.1 - s.egim * 0.6, s.z), Q.setFromEuler(E), o.setScalar(1))); }); sam.instanceMatrix.needsUpdate = true;
    halka.forEach((m, i) => { const h = pist.HALKALAR[i]; m.visible = h.bekle <= 0; m.position.y = 1.5 + dalga(h.x, h.z, t); m.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.06); m.rotation.z = t; });
    yelken.forEach((m, i) => { m.position.y = dalga(m.position.x, m.position.z, t) * 0.7; m.rotation.z = Math.sin(t * 0.8 + i) * 0.07; });
    for (const m of marti) { const u = m.userData, a = t * 0.32 + u.f; m.position.set(u.a.x + Math.cos(a) * u.r, u.a.h + 11 + Math.sin(a * 2) * 2.5, u.a.z + Math.sin(a) * u.r); m.rotation.y = -a + Math.PI; const k = Math.sin(t * 7 + u.f) * 0.55, p = m.geometry.attributes.position; p.setY(2, k); p.setY(5, k); p.needsUpdate = true; }
  };
}

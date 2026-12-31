import * as THREE from 'three';
import { birlestir, boya, mat } from './dunya.js';

/** Kesitlerden gövde örer: her kesit [z, yarımEn, alt, üst, köşelik]. Burun -z yönündedir. */
function orgu(kesit, dilim = 18) {
  const k = [], s = []; kesit.forEach(([z, e, alt, ust, us = 2.6]) => { for (let i = 0; i < dilim; i++) { const t = (i / dilim) * 6.2832, c = Math.cos(t), n = Math.sin(t), p = (v) => Math.sign(v) * Math.abs(v) ** (2 / us); k.push(p(c) * e, (alt + ust) / 2 + (p(n) * (ust - alt)) / 2, z); } });
  for (let j = 0; j < kesit.length - 1; j++) for (let i = 0; i < dilim; i++) { const a = j * dilim + i, b = j * dilim + ((i + 1) % dilim); s.push(a, b, a + dilim, b, b + dilim, a + dilim); }
  for (const [j, y] of [[0, 1], [kesit.length - 1, 0]]) for (let i = 1; i < dilim - 1; i++) { const a = j * dilim; y ? s.push(a, a + i + 1, a + i) : s.push(a, a + i, a + i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(s); g.computeVertexNormals(); return g;
}
const kol = (a, b, r1, r2) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), y = B.clone().sub(A), g = new THREE.CapsuleGeometry(1, 1, 4, 9); const p = g.attributes.position, L = y.length(); for (let i = 0; i < p.count; i++) { const Y = p.getY(i), ust = Y > 0, r = ust ? r2 : r1; p.setXYZ(i, p.getX(i) * r, (ust ? L / 2 : -L / 2) + (Y - (ust ? 0.5 : -0.5)) * r, p.getZ(i) * r); } g.computeVertexNormals(); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), y.normalize())).translate(...A.add(B).multiplyScalar(0.5).toArray()); };

export function motorKur({ govde, yelek }) {
  const koyu = 0x1c232b, ten = 0xd99a6c;
  const parlak = [
    boya(orgu([[-1.72, 0.06, 0.2, 0.3], [-1.5, 0.3, 0.02, 0.42], [-1.05, 0.5, -0.16, 0.52, 3], [-0.3, 0.62, -0.24, 0.5, 3.4], [0.7, 0.64, -0.24, 0.46, 3.6], [1.45, 0.58, -0.18, 0.42, 3.6], [1.6, 0.5, -0.1, 0.36, 3]]), 0xf7f8f6), // tekne
    boya(orgu([[-1.45, 0.1, 0.36, 0.46], [-1.15, 0.36, 0.38, 0.66], [-0.75, 0.44, 0.4, 0.88, 2.4], [-0.35, 0.36, 0.42, 1.0, 2.3], [-0.1, 0.26, 0.44, 0.96, 2.3], [0.15, 0.24, 0.44, 0.76]]), govde), // kaporta
    boya(new THREE.BoxGeometry(0.06, 0.13, 2.3).translate(0.63, 0.2, 0.25), govde), boya(new THREE.BoxGeometry(0.06, 0.13, 2.3).translate(-0.63, 0.2, 0.25), govde),
    boya(new THREE.SphereGeometry(0.255, 18, 14).scale(0.95, 1.05, 1.12).translate(0, 1.93, -0.1), govde), // kask
  ];
  const cam = boya(new THREE.SphereGeometry(0.24, 16, 8, Math.PI * 1.12, Math.PI * 0.76, 1.15, 0.72).scale(1.02, 1.05, 1.2).translate(0, 1.93, -0.1), 0x10161c);
  const donuk = [
    boya(orgu([[0.1, 0.18, 0.44, 0.8], [0.4, 0.27, 0.44, 0.92], [1.0, 0.27, 0.42, 0.9], [1.35, 0.2, 0.4, 0.8]]), koyu), boya(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 12).rotateX(Math.PI / 2).translate(0, 0, 1.68), koyu),
    boya(kol([-0.42, 1.14, -0.36], [0.42, 1.14, -0.36], 0.045, 0.045), koyu), boya(kol([0, 0.9, -0.5], [0, 1.14, -0.36], 0.07, 0.05), koyu),
  ];
  const surucu = [
    boya(kol([0, 0.98, 0.5], [0, 1.52, 0.14], 0.21, 0.26), yelek), boya(new THREE.BoxGeometry(0.5, 0.05, 0.46).rotateX(-0.58).translate(0, 1.2, 0.34), koyu), boya(kol([0, 1.6, 0.06], [0, 1.78, -0.04], 0.09, 0.08), ten), cam,
    ...[-1, 1].flatMap((s) => [boya(kol([s * 0.27, 1.55, 0.1], [s * 0.45, 1.27, -0.06], 0.095, 0.075), ten), boya(kol([s * 0.45, 1.27, -0.06], [s * 0.38, 1.17, -0.34], 0.072, 0.06), ten), boya(new THREE.SphereGeometry(0.075, 8, 6).translate(s * 0.37, 1.16, -0.36), koyu), boya(kol([s * 0.16, 0.95, 0.52], [s * 0.42, 0.88, 0.02], 0.15, 0.12), koyu), boya(kol([s * 0.42, 0.88, 0.02], [s * 0.44, 0.44, 0.3], 0.115, 0.08), koyu)]),
  ];
  const kask = parlak.pop(), grup = new THREE.Group(), g = new THREE.Group(), r = new THREE.Group(), M1 = mat({ roughness: 0.22, metalness: 0.05, envMapIntensity: 0.9 }), M2 = mat({ roughness: 0.7, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(birlestir(parlak), M1), new THREE.Mesh(birlestir(donuk), M2)); r.add(new THREE.Mesh(birlestir(surucu), M2), new THREE.Mesh(kask, M1)); r.position.y = 0; g.add(r); grup.add(g); grup.rotation.order = 'YXZ';
  return { grup, surucu: r, at: () => grup.traverse((m) => m.geometry?.dispose()) };
}

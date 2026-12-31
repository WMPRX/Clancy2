import * as THREE from 'three';
import { dalga } from './dalga.js';

/** Su damlaları: tek Points nesnesi, dönüşümlü havuz. */
export function sprayKur(sahne, N = 1800) {
  const p = new Float32Array(N * 3), v = new Float32Array(N * 3), o = new Float32Array(N * 2), omur = new Float32Array(N), g = new THREE.BufferGeometry(); let i = 0;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('o', new THREE.BufferAttribute(o, 2)); // boy, saydamlık
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uB: { value: 400 } }, vertexShader: 'attribute vec2 o; uniform float uB; varying float vA; void main(){ vA = o.y; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = min(o.x * uB / -q.z, 46.); }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (vA < .01) discard; gl_FragColor = vec4(vec3(.96, .99, 1.), smoothstep(.5, .0, d) * vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const n = new THREE.Points(g, m); n.frustumCulled = false; n.renderOrder = 3; sahne.add(n);
  return {
    boyut: (h) => { m.uniforms.uB.value = h; },
    at(x, y, z, vx, vy, vz, boy, sure) { p.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); o[i * 2] = boy; omur[i] = sure; o[i * 2 + 1] = 0.7; i = (i + 1) % N; },
    guncelle(dt, t) { for (let k = 0; k < N; k++) { if (omur[k] <= 0) { o[k * 2 + 1] = 0; continue; } omur[k] -= dt; const j = k * 3; v[j + 1] -= 11 * dt; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; o[k * 2] += dt * 0.22; o[k * 2 + 1] = Math.min(0.7, omur[k] * 1.5); if (p[j + 1] < dalga(p[j], p[j + 2], t) - 0.1) omur[k] = 0; } g.attributes.position.needsUpdate = g.attributes.o.needsUpdate = true; },
  };
}

/** Dümen suyu: motorun geçtiği yerde suya yapışan, genişleyip sönen köpük şeridi. */
export function izKur(sahne, gurultu, N = 46) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(N * 9), a = new Float32Array(N * 9), ix = []; // uv + saydamlık
  for (let i = 0; i < N - 1; i++) for (const k of [0, 1]) { const q = i * 3 + k; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('b', new THREE.BufferAttribute(a, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { g: gurultu }, vertexShader: 'attribute vec3 b; varying vec3 vB; void main(){ vB = b; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z -= .002 * gl_Position.w * .1; }', fragmentShader: 'uniform sampler2D g; varying vec3 vB; void main(){ float k = abs(vB.x), n = texture2D(g, vec2(vB.x * .11 + .3, vB.y * .034)).b * .5 + texture2D(g, vec2(vB.x * .23, vB.y * .071)).a * .5; float orta = (1. - smoothstep(0., .75, k)) * vB.z * vB.z, kenar = smoothstep(.4, .8, k) * (1. - smoothstep(.8, 1., k)) * .75, s = max(orta, kenar) * vB.z; gl_FragColor = vec4(vec3(.9, .96, .98), smoothstep(.62 - s * .55, .86 - s * .42, n + .06) * min(1., s * 2.2) * .8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const n = new THREE.Mesh(g, m); n.frustumCulled = false; n.renderOrder = 1; sahne.add(n);
  let nokta = [], yol = 0;
  return {
    sil: () => { nokta = []; },
    guncelle(x, z, yaw, suda, hiz, dt, t) {
      const son = nokta[0]; if (son && Math.hypot(x - son.x, z - son.z) > 30) nokta = [];
      if (!son || Math.hypot(x - son.x, z - son.z) > 1.7) { yol += 1.7; nokta.unshift({ x, z, c: Math.cos(yaw), s: -Math.sin(yaw), yas: 0, g: suda ? Math.min(1, hiz / 16) : 0, yol }); nokta.length = Math.min(nokta.length, N - 1); }
      for (const k of nokta) k.yas += dt;
      for (let i = 0; i < N; i++) { const k = i ? nokta[i - 1] : { x, z, c: Math.cos(yaw), s: -Math.sin(yaw), yas: 0, g: nokta[0]?.g ?? 0, yol: yol + 0.5 }, q = k || nokta.at(-1) || { x, z, c: 1, s: 0, yas: 9, g: 0, yol: 0 }, e = 0.55 + Math.min(q.yas, 3) * 1.25, al = k ? q.g * Math.max(0, 1 - q.yas / 2.3) : 0; [-1, 0, 1].forEach((y, j) => { const X = q.x + q.c * e * y, Z = q.z + q.s * e * y, d = (i * 3 + j) * 3; p[d] = X; p[d + 1] = dalga(X, Z, t) + 0.06; p[d + 2] = Z; a[d] = y; a[d + 1] = q.yol; a[d + 2] = al; }); }
      g.attributes.position.needsUpdate = g.attributes.b.needsUpdate = true;
    },
  };
}

import * as THREE from 'three';
import { DALGA_GLSL, EN_YUKSEK } from './dalga.js';
import { ADALAR } from './pist.js';

export const GUNES = new THREE.Vector3(-0.42, 0.34, -0.84).normalize();
const renk = (h) => ({ value: new THREE.Color(h) });
export const ortak = { uT: { value: 0 }, uGurultu: { value: null }, uGunes: { value: GUNES }, uTepe: renk(0x2b86d9), uOrta: renk(0x8fd0ee), uUfuk: renk(0xffdcae) };

function gurultuDokusu(n = 256) { // döşenebilir: RG eğim, B yükseklik, A ince gürültü
  const r = new Float32Array(n * n), kat = (p, g, t) => { const kaf = Float32Array.from({ length: p * p }, () => Math.random()), s = n / p; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / s, v = y / s, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const c = (X, Y) => kaf[(Y % p) * p + (X % p)]; t[y * n + x] += g * ((c(i, j) * (1 - a) + c(i + 1, j) * a) * (1 - b) + (c(i, j + 1) * (1 - a) + c(i + 1, j + 1) * a) * b); } };
  const ince = new Float32Array(n * n); [[4, .5], [8, .26], [16, .14], [32, .07], [64, .03]].forEach(([p, g]) => kat(p, g, r)); [[32, .6], [64, .4]].forEach(([p, g]) => kat(p, g, ince));
  const d = new Uint8Array(n * n * 4), al = (x, y) => r[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; d.set([128 + (al(x + 1, y) - al(x - 1, y)) * 1500, 128 + (al(x, y + 1) - al(x, y - 1)) * 1500, r[i] * 255, ince[i] * 255].map((v) => Math.max(0, Math.min(255, v))), i * 4); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const GOK = `
uniform vec3 uGunes, uTepe, uOrta, uUfuk;
vec3 gok(vec3 d){
  float y = max(d.y, 0.), s = max(dot(d, uGunes), 0.);
  vec3 c = mix(uUfuk, uOrta, smoothstep(0., .2, y)); c = mix(c, uTepe, smoothstep(.12, .75, y));
  return c + vec3(1., .62, .3) * (pow(s, 7.) * .3 + pow(s, 60.) * .5);
}`;
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function gokKur() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: ortak, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${GOK} uniform float uT; uniform sampler2D uGurultu; varying vec3 vD;
    void main(){
      vec3 d = normalize(vD), c = gok(d); float s = max(dot(d, uGunes), 0.);
      if (d.y > .015) { // bulut: iki katman gürültü, güneşe bakan kenar aydınlık
        vec2 p = d.xz / (d.y + .22) * .16 + uT * .0012;
        float n = texture2D(uGurultu, p).b * .68 + texture2D(uGurultu, p * 2.7 + .3).b * .32, n2 = texture2D(uGurultu, p + uGunes.xz * .025).b * .68 + texture2D(uGurultu, p * 2.7 + .3).b * .32;
        float a = smoothstep(.53, .72, n) * smoothstep(.015, .16, d.y);
        vec3 b = mix(vec3(.72, .78, .9), vec3(1.25, 1.12, .96), clamp(.55 + (n - n2) * 7., 0., 1.)) + vec3(1., .6, .3) * pow(s, 12.) * .7;
        c = mix(c, b, a * .88);
      }
      c += vec3(9., 6.6, 4.) * smoothstep(.99935, .9997, s);
      gl_FragColor = vec4(c, 1.); ${SON}
    }` });
  const k = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 20), m); k.frustumCulled = false; k.renderOrder = -2; return k;
}

export function suKur() {
  ortak.uGurultu.value = gurultuDokusu();
  const n = 150, g = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; // oyuncu çevresinde sık, ufukta seyrek ağ
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = (u) => Math.sign(u) * (Math.abs(u) * 60 + Math.abs(u) ** 5 * 1140); p.setXYZ(i, f(x), 0, f(z)); }
  const m = new THREE.ShaderMaterial({
    uniforms: { ...ortak, uAda: { value: ADALAR.map((a) => new THREE.Vector3(a.x, a.z, a.r)) } },
    vertexShader: `uniform float uT; varying vec3 vP; varying float vH; ${DALGA_GLSL}
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec3 d = dalga(w.xz, uT); float u = distance(w.xz, cameraPosition.xz); vH = d.x; w.y = d.x * (1. - smoothstep(160., 420., u)); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; uniform sampler2D uGurultu; uniform vec3 uAda[${ADALAR.length}]; varying vec3 vP; varying float vH; ${GOK} ${DALGA_GLSL}
      void main(){
        vec3 fark = cameraPosition - vP; float u = length(fark); vec3 V = fark / u;
        vec2 e = dalga(vP.xz, uT).yz * (1. - smoothstep(120., 420., u));
        vec4 a = texture2D(uGurultu, vP.xz * .031 + vec2(uT * .017, uT * .011)), b = texture2D(uGurultu, vP.xz * .083 + vec2(-uT * .026, uT * .021));
        vec2 ince = ((a.rg - .5) * .8 + (b.rg - .5) * .75) * (.12 + .88 / (1. + u * .018));
        vec3 N = normalize(vec3(-e.x - ince.x, 1., -e.y - ince.y));
        float f = .02 + .8 * pow(1. - max(dot(N, V), 0.), 5.);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        float sig = 0., kiyi = 0.;
        for (int i = 0; i < ${ADALAR.length}; i++) { float d = distance(vP.xz, uAda[i].xy) - uAda[i].z + (a.b - .5) * 9.; sig = max(sig, 1. - smoothstep(-2., 40., d)); kiyi = max(kiyi, (1. - smoothstep(0., 3.4, d)) + .6 * smoothstep(.75, 1., sin(d * .75 + uT * 1.3)) * (1. - smoothstep(2., 13., d))); }
        float tepe = vH / ${EN_YUKSEK.toFixed(3)};
        vec3 govde = mix(vec3(.0, .075, .15), vec3(.0, .27, .34), clamp(.42 + tepe * .55 + (a.b - .5) * .5, 0., 1.));
        govde = mix(govde, vec3(.06, .62, .6), sig * sig * .9);
        govde += vec3(.02, .34, .3) * pow(max(dot(-V, normalize(uGunes * vec3(1., .2, 1.))), 0.), 3.) * max(tepe + .25, 0.) * .8; // dalga içinden geçen ışık
        vec3 c = mix(govde, gok(R), f);
        float g = max(dot(R, uGunes), 0.); c += vec3(1., .78, .5) * (pow(g, 420.) * 9. + pow(g, 50.) * .45);
        float kopuk = smoothstep(.62, .95, tepe * .72 + b.b * .62) * smoothstep(.38, .7, a.a * .5 + b.a * .5) * (1. - smoothstep(60., 200., u)) * .75;
        kopuk = max(kopuk, kiyi * smoothstep(.3, .62, b.b + a.a * .25)); c = mix(c, vec3(.93, .97, 1.), clamp(kopuk, 0., .92));
        vec3 uf = gok(normalize(vec3(-V.x, .012, -V.z))); c = mix(c, uf, smoothstep(180., 1050., u) * .94);
        gl_FragColor = vec4(c, 1.); ${SON}
      }` });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = -1; return s;
}

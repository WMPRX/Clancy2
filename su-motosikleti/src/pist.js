import { CatmullRomCurve3, Vector3 } from 'three';
import { AYAR } from './ayar.js';

const NOKTA = [[0, 60], [0, -60], [8, -160], [62, -232], [150, -225], [190, -150], [172, -66], [196, 14], [268, 58], [304, 136], [252, 212], [150, 212], [52, 196], [6, 140]];
const egri = new CatmullRomCurve3(NOKTA.map(([x, z]) => new Vector3(x, 0, z)), true, 'centripetal');
export const N = 640;
export const UZUNLUK = egri.getLength();
export const BIRIM = UZUNLUK / N;
export const P = Array.from({ length: N }, (_, i) => {
  const n = egri.getPointAt(i / N), t = egri.getTangentAt(i / N);
  return { x: n.x, z: n.z, tx: t.x, tz: t.z, sx: -t.z, sz: t.x }; // s: sağa bakan birim vektör
});
export const mod = (i) => ((i % N) + N) % N;
P.forEach((p, i) => { // işaretli eğrilik; + sağ viraj
  const a = P[mod(i - 6)], b = P[mod(i + 6)];
  p.egrilik = Math.atan2(a.tx * b.tz - a.tz * b.tx, a.tx * b.tx + a.tz * b.tz) / (12 * BIRIM);
});
/** Yol boyunca metre + yana kayma → konum ve yön. */
export function yer(metre, yan = 0) {
  const p = P[mod(Math.round(metre / BIRIM))];
  return { x: p.x + p.sx * yan, z: p.z + p.sz * yan, yaw: Math.atan2(-p.tx, -p.tz), p };
}
/** En yakın pist noktasını yalnızca yakın çevrede arar; kestirmeden geçmek ilerleme kazandırmaz. */
export function izle(sira, x, z) {
  let en = Infinity, bul = sira;
  for (let k = -14; k <= 14; k++) { const i = mod(sira + k), d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < en) { en = d; bul = i; } }
  const p = P[bul];
  let fark = bul - sira; if (fark > N / 2) fark -= N; if (fark < -N / 2) fark += N;
  return { sira: bul, fark: fark * BIRIM, yan: (x - p.x) * p.sx + (z - p.z) * p.sz };
}

export const ADALAR = [ // x, z, su çizgisindeki yarıçap, yükseklik
  { x: 92, z: -140, r: 34, h: 17 }, { x: 92, z: 70, r: 46, h: 24 }, { x: 222, z: 136, r: 27, h: 12 },
  { x: -78, z: -110, r: 40, h: 26 }, { x: -70, z: 120, r: 34, h: 15 }, { x: 262, z: -120, r: 36, h: 22 }, { x: 110, z: 292, r: 40, h: 20 }, { x: 330, z: 20, r: 30, h: 18 },
];
export const RAMPALAR = [{ m: 0.11, yan: 5 }, { m: 0.44, yan: -4 }, { m: 0.84, yan: 4 }].map(({ m, yan }) => ({ ...yer(m * UZUNLUK, yan), boy: 10, en: 7, yuk: 2.1 }));
export const HALKALAR = [0.05, 0.17, 0.25, 0.33, 0.39, 0.52, 0.6, 0.67, 0.75, 0.91, 0.97].map((m, i) => yer(m * UZUNLUK, [-6, 7, -7, 3, 6, -5, 7, -7, 5, -6, 0][i]));
export const SAMANDIRALAR = Array.from({ length: Math.round(UZUNLUK / 26) }, (_, i) => [-1, 1].map((yon) => ({ ...yer(i * 26 + 13, yon * AYAR.pistYari), yon, egim: 0 }))).flat();

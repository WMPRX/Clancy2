// Dalga tek yerde tanımlıdır; aynı katsayılar hem fiziğe hem GLSL'e gider. Böylece motor gördüğün suyun üstünde yüzer.
const HAM = [ // yön (derece), dalga boyu, yükseklik, hız çarpanı
  [20, 47, 0.46, 1], [-38, 29, 0.27, 1], [75, 17, 0.13, 1.1], [140, 10.5, 0.06, 1.2],
];
export const DALGALAR = HAM.map(([d, boy, yuk, h]) => {
  const k = (Math.PI * 2) / boy, a = (d * Math.PI) / 180;
  return { x: Math.cos(a) * k, z: Math.sin(a) * k, a: yuk, w: Math.sqrt(9.8 * k) * h * 0.8 };
});
export const EN_YUKSEK = DALGALAR.reduce((t, d) => t + d.a, 0);

export function dalga(x, z, t) {
  let y = 0;
  for (const d of DALGALAR) y += d.a * Math.sin(d.x * x + d.z * z - d.w * t);
  return y;
}
const f = (n) => n.toFixed(5);
export const DALGA_GLSL = `
vec3 dalga(vec2 p, float t){ // x: yükseklik, yz: eğim
  vec3 s = vec3(0.); float a;
  ${DALGALAR.map((d) => `a = ${f(d.x)}*p.x + ${f(d.z)}*p.y - ${f(d.w)}*t; s += ${f(d.a)}*vec3(sin(a), ${f(d.x)}*cos(a), ${f(d.z)}*cos(a));`).join('\n  ')}
  return s;
}`;

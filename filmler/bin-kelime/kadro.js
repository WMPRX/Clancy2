// Karakterler. arthur 22 yaşında; 12 ve 16 yaş aynı yüzün küçük hâli.
const A = { hairStyle: 'mop', hair: '#4a2f22', skin: '#f1c49a', top: '#4d7a86', topType: 'cardigan', shirt: '#f3ead6', pants: '#4b4f6b', shoes: '#7a4a30', sole: '#e9dcc0', nose: 'line', iris: '#4f7f5a', neck: .05, legs: .14, torso: .03, slim: .92, headSize: .95 };
const TK = { topType: 'jacket', shirt: '#ffffff', shoes: '#1b1822', sole: '#1b1822', neck: .045, res: .7 };
export const cast = {
  arthur: A,
  arthur16: { ...A, legs: .06, torso: 0, headSize: 1, scale: .93, top: '#7a8f6a', topType: 'hoodie' },
  arthur12: { ...A, legs: 0, torso: 0, headSize: 1.06, scale: .80, top: '#c98a3a', topType: 'hoodie', pants: '#5a6a86' },
  walter: { hairStyle: 'side', hair: '#e8e5de', skin: '#e9b98f', top: '#efe6d4', topType: 'vest', vest: '#7a5a3c', shirt: '#efe6d4', pants: '#5a5148', shoes: '#4a3328', nose: 'big', beard: 'mustache', beardC: '#efece4', glasses: true, glassC: '#8a6a3a', neck: .05, bags: 1, bulk: .96, blush: '#e09a80', browC: '#d8d4ca' },
  nora: { hairStyle: 'bun', hair: '#b5482a', skin: '#f8cfae', top: '#6f9f8a', topType: 'shirt', vest: null, shirt: '#fff', pants: '#8a4f62', shoes: '#6b3a30', nose: 'line', iris: '#3f7fa0', neck: .05, slim: .90, bulk: .92, belt: '#f3ead6', stripe: '#f3ead6', legs: .06 },
  vance: { ...TK, hairStyle: 'quiff', hair: '#c9a24a', fade: '#a5843c', skin: '#eeb48c', top: '#5b2036', tie: '#e3b23c', pants: '#4a1a2c', nose: 'big', belly: .85, bulk: 1.16, legs: .10, torso: .04, neck: .055, iris: '#4a7fc0', headSize: 1.02, browT: .042, res: 1 },
  av1: { ...TK, hairStyle: 'short', hair: '#2a2430', skin: '#f0c39a', top: '#2f3550', tie: '#b8353a', glasses: true, nose: 'ball' },
  av2: { ...TK, hairStyle: 'long', hair: '#6b3a26', skin: '#f3cba8', top: '#3d3a4a', tie: '#4a8f7a', nose: 'line', slim: .92 },
  av3: { ...TK, hairStyle: 'side', hair: '#8a8078', skin: '#d8a074', top: '#26303f', tie: '#d8a63a', nose: 'big', belly: .6, bulk: 1.08, beard: 'mustache', beardC: '#8a8078' },
  av4: { ...TK, hairStyle: 'flat', hair: '#1f1a22', skin: '#8a5a3c', top: '#3a4a5a', tie: '#c05a8a', nose: 'ball', glasses: true },
  av5: { ...TK, hairStyle: 'bun', hair: '#d8b25a', skin: '#f7d6b8', top: '#4a2f4a', tie: '#5a78c0', nose: 'line', glasses: true, glassC: '#8a2f36' },
  av6: { ...TK, hairStyle: 'spiky', hair: '#7a4a2a', skin: '#e0aa7c', top: '#2c3a36', tie: '#d8793a', nose: 'ball' },
  ogretmen: { hairStyle: 'bun', hair: '#cfcbd2', skin: '#efc3a0', top: '#7a5a8a', topType: 'cardigan', shirt: '#f3ead6', pants: '#4a4458', shoes: '#5b3a30', nose: 'line', glasses: true, glassC: '#8a3a4a', neck: .05, bags: 1, bulk: .95, browC: '#b8b2bc' },
  hoca: { hairStyle: 'bun', hair: '#5b4038', skin: '#efc3a0', top: '#4a7a6a', topType: 'cardigan', shirt: '#f3ead6', pants: '#4a4458', shoes: '#5b3a30', nose: 'line', glasses: true, glassC: '#8a3a4a', neck: .05, res: .8 },
  doktor: { hairStyle: 'short', hair: '#4a4048', skin: '#d8a074', top: '#f6f8fa', topType: 'jacket', shirt: '#9cc8d8', tie: '#3f6f9f', pants: '#4a5a78', shoes: '#f0ece4', nose: 'ball', glasses: true, neck: .05, res: .8 },
  memur: { hairStyle: 'short', hair: '#3a3040', skin: '#efc3a0', top: '#2f5f8a', topType: 'uniform', pants: '#26303f', nose: 'big', beard: 'mustache', hat: { type: 'cap', color: '#1f4a70' }, neck: .045, res: .6 },
  firinci: { hairStyle: 'short', hair: '#8a7a6a', skin: '#f0bd94', top: '#fbf7ec', topType: 'shirt', pants: '#7a8a9a', nose: 'big', beard: 'mustache', beardC: '#7a6a5a', belly: .9, bulk: 1.12, hat: { type: 'beanie', color: '#ffffff', pom: false }, neck: .05, res: .7 },
  bekci: { hairStyle: 'short', hair: '#2a2430', skin: '#e0aa7c', top: '#33406a', topType: 'uniform', pants: '#26304a', shoes: '#1b1822', sole: '#1b1822', belt: '#1b1822', nose: 'ball', hat: { type: 'cap', color: '#2a355a' }, bulk: 1.10, neck: .05, legs: .10, res: .7 },
  bekci2: { hairStyle: 'short', hair: '#6a4a30', skin: '#8a5a3c', top: '#33406a', topType: 'uniform', pants: '#26304a', shoes: '#1b1822', sole: '#1b1822', belt: '#1b1822', nose: 'big', beard: 'mustache', beardC: '#2a2026', hat: { type: 'cap', color: '#2a355a' }, bulk: 1.05, neck: .05, legs: .04, res: .7 },
  k1: { hairStyle: 'short', hair: '#2c2230', skin: '#c98d62', top: '#d8793a', topType: 'hoodie', pants: '#4a5a78', nose: 'ball', neck: .05, res: .7 },
  k2: { hairStyle: 'long', hair: '#3a2a26', skin: '#f7cda9', top: '#c05a8a', topType: 'cardigan', shirt: '#fff', pants: '#4a4f6b', nose: 'line', neck: .05, res: .7, iris: '#5a7a3a' },
  k3: { hairStyle: 'flat', hair: '#8a5a34', skin: '#f0c39a', top: '#5a78c0', topType: 'shirt', pants: '#5b4f48', nose: 'big', neck: .05, res: .7, stubble: .5 },
  k4: { hairStyle: 'curly', hair: '#2a1d1a', skin: '#8a5a3c', top: '#e3b63c', topType: 'hoodie', pants: '#3a5a86', nose: 'ball', neck: .05, res: .7 },
  k5: { hairStyle: 'side', hair: '#b8b0a8', skin: '#eeb890', top: '#8fae4a', topType: 'cardigan', shirt: '#f3ead6', pants: '#5a5148', nose: 'big', belly: .7, beard: 'full', beardC: '#c9c2b8', neck: .05, res: .7 },
  k6: { hairStyle: 'spiky', hair: '#c9803a', skin: '#f8cfae', top: '#4a8f7a', topType: 'tee', pants: '#5a4a78', nose: 'line', neck: .05, res: .7 },
  spiker: { ...TK, hairStyle: 'quiff', hair: '#3a2a2a', skin: '#e9b48c', top: '#2f5f8a', tie: '#d8483a', pants: '#26303f', nose: 'line', headSize: .96, legs: .06 },
  zengin1: { hairStyle: 'side', hair: '#e8e2d8', skin: '#f3c39a', top: '#2a2536', topType: 'jacket', shirt: '#fff', tie: '#b8353a', pants: '#2a2536', shoes: '#15121c', nose: 'big', belly: 1, bulk: 1.14, beard: 'mustache', beardC: '#e8e2d8', neck: .05, res: .7 },
  zengin2: { hairStyle: 'bun', hair: '#d8a63a', skin: '#f8d3b4', top: '#7a2f5a', topType: 'shirt', scarf: null, pants: '#7a2f5a', nose: 'line', iris: '#5a3a8a', chain: '#f2d26a', neck: .05, res: .7 },
};
for (let i = 1; i < 7; i++) cast['c' + i] = { ...cast['k' + i], scale: .80, legs: 0, belly: 0, beard: null, stubble: 0, bulk: .95, headSize: 1.06, hairStyle: ['short', 'long', 'mop', 'curly', 'flat', 'spiky'][i - 1], nose: i === 5 ? 'ball' : cast['k' + i].nose, hair: ['#2c2230', '#3a2a26', '#8a5a34', '#2a1d1a', '#6a4a3a', '#c9803a'][i - 1] };

for (const n in cast) { const c = cast[n]; if (c.topType !== 'uniform') c.collar = false; if (/^av/.test(n)) c.pants = c.top; }

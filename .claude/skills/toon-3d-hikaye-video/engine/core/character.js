// Parametric toon character: big round head (~1/3 of height), inflated clothes, short legs, two-bone IK,
// and a face drawn in the shader (lids, pupils, brows, mouth) so every expression is a handful of numbers.
import * as THREE from 'three';
import { toon } from './toon.js';
import { glb } from './kit.js';
import { sdfGeometry, sdfDist } from './sdf.js';
import { planGrip, gripGeometry, gripBasis, handAxis } from './grip.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), C = c => new THREE.Color(c);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const INKC = '#1c1526';
/** Blender models worn by characters (blender/modeller.py). The player loads them once before the first scene, so the constructor stays synchronous. */
export const ASSETS = {}; export async function loadAssets() { ASSETS.gozluk ??= await glb('/blender/gozluk.glb'); }

// Joint positions in the rest pose (metres, 1.72 tall with hair). The shoulders never move: a longer torso or longer legs grow DOWNWARDS
// and the whole rig is lifted by J.drop, so every pose, grip and sip written for the standard body also fits a tall one.
function joints({ legs = 0, torso = 0, neck = 0, shoulders = 0, arms = 1 }) {
  const Y = y => y - torso * clamp((.97 - y) / .37), D = legs + torso, J = { hips: [0, Y(.56), 0], spine: [0, Y(.74), 0], chest: [0, Y(.92), 0], neck: [0, 1.10, 0], head: [0, 1.17 + neck, 0] };
  for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R', x = .175 + shoulders; J['sh' + k] = [x * s, 1.0, 0]; J['el' + k] = [(x + .155 * arms) * s, 1 - .155 * arms, 0]; J['wr' + k] = [(x + .295 * arms) * s, 1 - .295 * arms, 0]; J['hip' + k] = [.095 * s, .53 - torso, 0]; J['kn' + k] = [.10 * s, .30 - torso - legs * .5, .012]; J['an' + k] = [.10 * s, .075 - D, 0]; }
  return Object.assign(J, { Y, drop: D, reach: .417 * (arms - 1), stride: 1 + legs / .455 }); }
const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', shL: 'chest', elL: 'shL', wrL: 'elL', shR: 'chest', elR: 'shR', wrR: 'elR', hipL: 'hips', knL: 'hipL', anL: 'knL', hipR: 'hips', knR: 'hipR', anR: 'knR' };
const BONES = Object.keys(PARENT);
const geoCache = new Map(); const cached = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };

const EYE = { head: 'uniform vec4 uEye; uniform vec4 uPup; uniform vec3 uLid,uIris,uScl; uniform float uLidInk;', surface: /* glsl */`
  { vec2 e=vUv2*2.-1.; float up=mix(-1.08,1.12,uEye.x)+uEye.z*e.x+(1.-e.x*e.x)*uEye.w-.0; float dn=mix(-1.12,.95,uEye.y)-(1.-e.x*e.x)*.12;
    vec2 p=e-uPup.xy; float r=length(p); base=uScl; flat_=.75;
    if(uPup.w>0.&&r<uPup.w){base=uIris; if(r>uPup.w*.86) base*=.45;}
    if(r<uPup.z) base=vec3(.055,.045,.075); if(length(p-vec2(-.30,.36)*uPup.z)<uPup.z*.30) base=vec3(1.);
    if(e.y>up-.18&&e.y<=up) base*=.86;
    if(e.y>up){float t=smoothstep(0.,.55,e.y-up); base=uLid*mix(vec3(.96,.82,.79),vec3(1.),t); flat_=.15;} if(e.y<dn){base=uLid*vec3(.97,.90,.88); flat_=.15;}
    float lw=.055*uLidInk; if(abs(e.y-up)<lw&&uEye.x<1.0) base=vec3(.11,.08,.15); if(abs(e.y-dn)<lw*.6&&uEye.y>.02) base=vec3(.11,.08,.15);
    if(length(e)>1.-.07*uLidInk) base=vec3(.11,.08,.15); }` };
// strokes on the head: brows, nose, mouth, blush, stubble. Coordinates = arc length on the head in head radii.
const FACE = { head: /* glsl */`uniform vec4 uBrowL,uBrowR,uMouth,uMouth2,uBlush; uniform vec3 uBrowC,uBlushC,uHeadC; uniform float uNose,uBags,uStub,uBrowT;
  float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
  float brow(vec2 p,vec4 b,float s){ // b: height, tilt(+ = angry), bend, half length
    p.x=p.x*s-.40; float c=cos(b.y),k=sin(b.y); p.y-=b.x; p=vec2(c*p.x-k*p.y,k*p.x+c*p.y); float x=clamp(p.x,-b.w,b.w); return length(p-vec2(x,b.z*(1.-x*x/(b.w*b.w)))); }`,
  surface: /* glsl */`{ vec2 p=vUv2; bool on=false; vec3 k=vec3(.11,.08,.15); flat_=.8;
    vec2 bl=(vec2(abs(p.x),p.y)-uBlush.xy)/uBlush.zw; if(length(bl)<1.){base=uHeadC*uBlushC; on=true; flat_=.3;}
    if(uStub>0.&&p.y<-.32&&length((p-vec2(0.,-.62))/vec2(.62,.40))<1.){base=uHeadC*mix(vec3(1.),vec3(.72,.74,.80),uStub); on=true; flat_=.2;}
    if(uBags>0.){float y=-.30-.05*(1.-pow((abs(p.x)-.40)/.2,2.)); if(abs(abs(p.x)-.40)<.17&&abs(p.y-y)<.012*uBags){base=uHeadC*vec3(.72,.60,.62); on=true;}}
    if(uNose>0.){float x=p.x/.07; if(abs(x)<1.&&abs(p.y+.33+.035*(1.-x*x))<.016){base=uHeadC*vec3(.70,.42,.36);on=true;}}
    // mouth: x offset, y, half width, smile | open height, open width, skew, teeth
    vec2 m=p-uMouth.xy; float w=uMouth.z; float t=m.x/w;
    if(uMouth2.x>.01){ vec2 o=vec2(m.x/uMouth2.y,(m.y+uMouth2.x*.2)/uMouth2.x); float ex=o.y>0.?mix(2.,5.,clamp(uMouth.w*4.,0.,1.)):2.; float r=pow(abs(o.x),2.)+pow(abs(o.y),ex)*(o.y>0.?mix(1.,5.,clamp(uMouth.w*3.,0.,1.)):1.);
      if(r<1.){base=vec3(.30,.06,.09); if(length((o-vec2(0.,-.85))/vec2(.75,.7))<1.) base=vec3(.86,.36,.36); if(uMouth2.w>.5&&o.y>.28-uMouth.w*.8) base=vec3(.98,.97,.93); on=true;} else if(r<1.+.10/max(uMouth2.x,.06)*.55){base=k;on=true;} }
    else { float y=uMouth.w*(t*t-1.)*.6+uMouth2.z*m.x; float d=abs(t)<1.?abs(m.y-y)/sqrt(1.+pow(uMouth.w*1.2*t/w+uMouth2.z,2.)):length(m-vec2(sign(m.x)*w,uMouth2.z*sign(m.x)*w)); if(d<.020){base=k;on=true;}
      if(uMouth.w>.03){vec2 c=vec2(w,uMouth2.z*w); if(seg(m,c+vec2(-.035,.035),c+vec2(.03,-.045))<.016){base=k;on=true;}} }
    if(min(brow(p,uBrowL,1.),brow(p,uBrowR,-1.))<uBrowT){base=uBrowC;on=true;}
    if(!on) discard; }` };

const CLOTH = { head: 'uniform vec3 uShirt,uTrim,uTie,uBelt,uStripe,uVest,uBtn; uniform vec4 uKind; uniform float uEmblem,uTor; uniform vec3 uEmbC,uChain; uniform vec4 uBruise; uniform vec2 uBand;', surface: /* glsl */`{ vec3 r=vO; r.y=r.y<.60-uTor?r.y+uTor:(r.y<.97?.97-(.97-r.y)*.37/(.37+uTor):r.y); float ax=abs(r.x); vec3 b0=base; // rest-space paint: crisp at any distance, follows the skin
  if(uStripe.x>=0.&&ax<.235&&fract(r.y*10.5)<.42) base=uStripe;
  if(r.z>0.){ float w=uKind.x+max(0.,r.y-uKind.y)*uKind.z; if(uKind.w>.5&&ax<w&&r.y>uKind.y-(uKind.z>.3?0.:1.)){ base=uShirt; if(uTie.x>=0.&&ax<.020+max(0.,.98-r.y)*.07&&r.y>.70) base=uTie; if(uEmblem>.5){vec2 e=(r.xy-vec2(0.,.86))/.042; float a=atan(e.y,e.x); if(length(e)<.72+.38*abs(cos(2.*a))) base=uEmbC;} }
    else if(uKind.w>.5&&uKind.w<1.5&&ax<w+.020&&r.y>.5) base=b0*.74;
    if(uKind.w>1.5&&uKind.w<2.5&&ax<w+.030+max(0.,r.y-.86)*.18&&r.y>uKind.y) base=(ax>w)?b0*.78:base;
    if(uKind.w<.5&&uTie.x>=0.&&ax<.018+max(0.,1.-r.y)*.06&&r.y>.72) base=uTie;
    if(uBtn.x>=0.){ if(ax<.0045) base=b0*.6; vec2 q=vec2(ax-.058,fract(r.y*9.)/9.-.055); if(length(q)<.014) base=uBtn; } }
  if(uVest.x>=0.&&ax<.158&&r.y>.655&&r.y<1.0){ base=uVest*(ax<.006&&r.z>0.?.6:1.); if(r.z>0.&&abs(ax-.09)<.045&&abs(r.y-.74)<.04) base=uVest*.86; if(r.z>0.&&abs(ax-.10)<.016&&r.y>.93) base=uVest*.45; }
  if(uKind.w>2.5&&r.z>0.&&r.y<1.02){ float w=uKind.x+max(0.,r.y-uKind.y)*uKind.z; if(ax>w&&ax<w+.009) base=fract(r.y*70.)<.5?vec3(.80,.82,.86):vec3(.50,.52,.58); // zip teeth
    float lp=w+.012+.062*smoothstep(.80,.90,r.y)*(1.-smoothstep(.985,1.03,r.y)); if(ax>w+.009&&r.y>.80&&r.y<1.02){ if(ax<lp) base=b0*1.38+.02; else if(ax<lp+.005) base=b0*.45; }
    float sl=abs(ax-.118-(r.y-.74)*.35); if(sl<.0045&&abs(r.y-.735)<.034) base=vec3(.78,.80,.85); if(ax>w&&abs(r.y-.612)<.0035) base=b0*.6; }
  if(uChain.x>=0.&&r.z>0.&&ax<.075){ float y=.925+ax*ax*11.; if(abs(r.y-y)<.0070) base=uChain*(fract(ax*62.)<.62?1.:.55); vec2 pd=vec2(r.x,(r.y-.895)*.6); if(length(pd)<.0165) base=length(pd)<.0125?uChain:uChain*.5; }
  if(uBruise.w>0.&&r.z>0.){ vec2 q=(r.xy-uBruise.xy)/uBruise.z; float d=length(q)+(fbm(vec3(r.xy*38.,2.))-.5)*.75; base=mix(base,vec3(.80,.70,.34),.75*uBruise.w*smoothstep(1.15,.85,d)); base=mix(base,vec3(.42,.20,.46),.85*uBruise.w*smoothstep(.85,.40,d)); base=mix(base,vec3(.26,.12,.34),.7*uBruise.w*smoothstep(.45,.10,d)); } // bruise: x, y, radius, strength in rest space
  if(uBand.y>uBand.x&&r.y>uBand.x&&r.y<uBand.y&&ax<.27) base=vec3(.97,.95,.90)*(fract(r.y*24.+r.x*1.6)<.10?.80:1.); // wrapped bandage
  if(uBelt.x>=0.&&r.y<.622&&r.y>.578) base=(r.z>0.&&ax<.030&&uKind.w>=0.)?vec3(.92,.74,.28):uBelt; mk=step(length(base-b0),.10); }` };
const NOC = () => new THREE.Color(-1, -1, -1);

function headRoundGeo(R, sc) { // decal shell over the face, uv = arc length / R
  const g = new THREE.BufferGeometry(), P = [], N = [], U = [], I = [], nx = 40, ny = 36; const X = 1.25, Y0 = -1.15, Y1 = 1.05;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = -X + 2 * X * i / nx, v = Y0 + (Y1 - Y0) * j / ny, a = u, b = v; const n = V3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); P.push(n.x * R * sc[0] * 1.006, n.y * R * sc[1] * 1.006, n.z * R * sc[2] * 1.006); N.push(n.x, n.y, n.z); U.push(u * Math.cos(b * .6), v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function eyeGeo() { return cached('eye', () => { const g = new THREE.BufferGeometry(), P = [], N = [], U = [], I = [], nr = 10, na = 36; for (let r = 0; r <= nr; r++) for (let a = 0; a <= na; a++) { const t = r / nr, A = a / na * Math.PI * 2, x = Math.cos(A) * t, y = Math.sin(A) * t, z = Math.sqrt(Math.max(0, 1 - t * t)); P.push(x, y, z); N.push(x, y, z); U.push(x * .5 + .5, y * .5 + .5); } for (let r = 0; r < nr; r++) for (let a = 0; a < na; a++) { const k = r * (na + 1) + a; I.push(k, k + na + 1, k + na + 2, k, k + na + 2, k + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }); }

export const EXPR = { // brow: height,tilt,bend | lid: top,bottom,tilt | mouth: smile,open,openW,skew,teeth | pupil size
  deadpan: { bl: [.36, .0, .015], br: [.40, -.06, .05], lid: [.50, 0, 0], m: [.10, 0, .12, .05, 0], pup: .17 },
  smug:    { bl: [.36, .05, .01], br: [.46, -.10, .07], lid: [.46, .06, 0], m: [.16, 0, .12, .14, 0], pup: .17 },
  asleep:  { bl: [.38, -.08, .03], br: [.38, -.08, .03], lid: [.0, .10, 0], m: [.0, .045, .07, 0, 0], pup: .17 },
  sip:     { bl: [.40, -.06, .04], br: [.40, -.06, .04], lid: [.02, .08, 0], m: [.12, 0, .1, 0, 0], pup: .17 },
  happy:   { bl: [.46, -.06, .08], br: [.46, -.06, .08], lid: [.80, .12, 0], m: [.24, .13, .22, 0, 1], pup: .24 },
  shock:   { bl: [.58, -.10, .09], br: [.58, -.10, .09], lid: [1.05, 0, 0], m: [0, .17, .12, 0, 0], pup: .13 },
  fear:    { bl: [.52, -.42, .04], br: [.52, -.42, .04], lid: [1.02, 0, 0], m: [-.12, .07, .2, 0, 1], pup: .12 },
  angry:   { bl: [.30, .38, -.02], br: [.30, .38, -.02], lid: [.70, .10, -.22], m: [-.14, 0, .14, 0, 0], pup: .19 },
  shout:   { bl: [.30, .44, -.02], br: [.30, .44, -.02], lid: [.86, .08, -.20], m: [.06, .24, .22, 0, 1], pup: .16 },
  worry:   { bl: [.46, -.30, .05], br: [.46, -.30, .05], lid: [.90, 0, .06], m: [-.10, 0, .10, 0, 0], pup: .20 },
  suspicious: { bl: [.28, .16, .0], br: [.42, -.02, .06], lid: [.42, .22, -.04], m: [-.04, 0, .11, .06, 0], pup: .19 },
  blank:   { bl: [.44, 0, .04], br: [.44, 0, .04], lid: [.98, 0, 0], m: [0, 0, .08, 0, 0], pup: .15 },
};

export class Character {
  constructor(look = {}) {
    const L = this.look = { skin: '#f3c79d', hair: '#5a3825', hairStyle: 'mop', top: '#6d7f63', topType: 'cardigan', shirt: '#efe6d2', pants: '#4b5a78', shoes: '#efe9dc', sole: '#ffffff', nose: 'line', noseC: null, eyeR: .29, eyeGap: .36, eyeY: .04, headScale: [1.03, .97, 1], bulk: 1, belly: 0, ink: 3.6, step: .015, res: 1, ears: true, blush: '#f0a184', iris: null, sclera: '#fffdf6', hat: null, beard: null, glasses: false, tie: null, scale: 1, legs: 0, torso: 0, neck: 0, shoulders: 0, arms: 1, slim: 1, headSize: 1, boots: false, bare: false, shorts: false, bruise: null, bandage: null, chain: null, shades: false, bags: 0, stubble: 0, browT: .034, ...look };
    this.R = .262; this.J = joints(L); this.group = new THREE.Group(); this.rig = new THREE.Group(); this.group.add(this.rig); this.b = {}; this.rest = {}; this.id = Math.random();
    for (const n of BONES) { const b = this.b[n] = new THREE.Bone(); b.name = n; const p = PARENT[n], a = this.J[n], o = p ? this.J[p] : [0, 0, 0]; b.position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); this.rest[n] = b.position.clone(); (p ? this.b[p] : this.rig).add(b); }
    this.rig.updateMatrixWorld(true); this.skel = new THREE.Skeleton(BONES.map(n => this.b[n])); this.rig.position.y = this.J.drop; this.group.scale.setScalar(L.scale); // both after the skeleton: it stores the unscaled rest pose
    this.expr = structuredClone(EXPR.deadpan); this.look2 = [0, 0]; this.blinkAmt = 0; this._body(); this._head(); this.props = []; this._hands(); this.pose('stand');
  }
  mat(o) { return toon({ ink: this.look.ink, ...o }); }
  skin(geo, mat) { const m = new THREE.SkinnedMesh(geo, mat); m.frustumCulled = false; this.rig.add(m); m.bind(this.skel, new THREE.Matrix4()); return m; }
  _body() {
    const L = this.look, B = L.bulk, T = L.topType, J = this.J, Y = J.Y, D = J.drop, W = L.slim, sx = L.shoulders, st = L.step / L.res, sleeve = T === 'tee' ? .5 : 1, top = L.top, key = o => JSON.stringify(o);
    const torso = [
      { t: 'ell', c: [0, Y(.80), .0 + L.belly * .03], r: [.205 * B * W, .225 + L.torso * .4, (.158 + L.belly * .07) * B], bone: 'spine', color: top, k: .07 },
      { t: 'cap', a: [0, Y(.60), L.belly * .02], b: [0, .96, 0], ra: .172 * B * W, rb: .135 * B, fz: .80, bone: 'hips', color: top, k: .07 },
      { t: 'ell', c: [0, .97, 0], r: [.185 * B + sx, .115, .125 * B], bone: 'chest', color: top, k: .07 },
      { t: 'cap', a: [0, Y(.61), L.belly * .02], b: [0, Y(.63), L.belly * .02], ra: .185 * B * W, rb: .183 * B * W, fz: .82, bone: 'hips', color: top, k: .03 }];
    for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R', a = this.J['sh' + k], e = this.J['el' + k], w = this.J['wr' + k]; const we = e.map((v, i) => v + (w[i] - v) * .94);
      torso.push({ t: 'cap', a, b: e, ra: .088 * B, rb: .080 * B, bone: 'sh' + k, color: top, k: .055 }); 
      if (sleeve === 1) torso.push({ t: 'cap', a: e, b: we, ra: .080 * B, rb: .071 * B, bone: 'el' + k, color: top, k: .03 }, { t: 'cap', a: we, b: we.map((v, i) => v + (w[i] - e[i]) * .02), ra: .076 * B, rb: .076 * B, bone: 'el' + k, color: top, k: .008 }); }
    torso.push({ t: 'box', c: [0, Y(.562) - .25, 0], h: [.4, .25, .4], rad: .001, sub: true, k: .015 });
    const dark = C(top).multiplyScalar(.72), kind = { cardigan: [.062, .80, .10, 1], hoodie: [.070, .80, .10, 1], jacket: [.004, .78, .42, 2], biker: [.070, .74, .16, 3] }[T] ?? [0, 0, 0, 0], N0 = v => ({ value: v ? C(v) : NOC() });
    const cu = { uShirt: { value: C(L.shirt) }, uTrim: { value: dark }, uTie: N0(L.tie), uBelt: N0(L.belt), uStripe: N0(L.stripe), uVest: N0(T === 'vest' ? (L.vest ?? '#b98f4a') : null), uBtn: N0(T === 'uniform' ? (L.button ?? '#e8b93c') : null), uKind: { value: new THREE.Vector4(...kind) }, uTor: { value: L.torso }, uChain: N0(L.chain), uEmblem: { value: L.emblem ? 1 : 0 }, uEmbC: { value: C(L.emblem ?? '#3f9b4a') }, uBruise: { value: new THREE.Vector4(...(L.bruise ?? [0, 0, .1, 0])) }, uBand: { value: new THREE.Vector2(...(L.bandage ?? [0, 0])) } }; this.cloth = cu;
    this.solids = torso.filter(p => !p.sub).map(p => ({ ...p })); if (T === 'tee') for (const s of ['L', 'R']) this.solids.push({ t: 'cap', a: this.J['el' + s], b: this.J['wr' + s], ra: .052 * B, rb: .048 * B, bone: 'el' + s });
    const pk = key([torso, st]);
    this.torso = this.skin(cached(pk, () => sdfGeometry(torso, { step: st, k: .06, bones: BONES, soft: .07 })), this.mat({ vertexColors: true, mat: T === 'cardigan' || T === 'hoodie' || T === 'sweater' ? 'knit' : T === 'biker' ? 'leather' : L.bare ? 'skin' : 'cotton', ...(T === 'biker' ? { variant: 1, gloss: .22 } : {}), ...CLOTH, uniforms: cu, ...(L.shine ? { gloss: L.shine } : {}) }));
    if (T === 'tee') for (const s of ['L', 'R']) { const p = [{ t: 'cap', a: this.J['sh' + s].map((v, i) => v + (this.J['el' + s][i] - v) * .8), b: this.J['wr' + s], ra: .056 * B, rb: .048 * B, bone: 'sh' + s, color: L.skin }, { t: 'cap', a: this.J['el' + s], b: this.J['wr' + s], ra: .052 * B, rb: .048 * B, bone: 'el' + s, color: L.skin }]; this.skin(cached(key(p), () => sdfGeometry(p, { step: st, bones: BONES })), this.mat({ vertexColors: true, mat: 'skin' })); }
    const legs = [{ t: 'ell', c: [0, Y(.555), 0], r: [.168 * B * W, .085, .130 * B], bone: 'hips', color: L.pants, k: .04 }], shoes = [];
    for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R'; legs.push({ t: 'cap', a: this.J['hip' + k], b: this.J['kn' + k], ra: .092 * B * W, rb: .084 * W, bone: 'hip' + k, color: L.pants, k: .02 }, { t: 'cap', a: this.J['kn' + k], b: [this.J['an' + k][0], .125 - D, 0], ra: (L.shorts ? .072 : .084) * W, rb: (L.shorts ? .062 : .080) * W, bone: 'kn' + k, color: L.shorts ? L.skin : L.pants, k: L.shorts ? .006 : .02 });
      const x = this.J['an' + k][0]; shoes.push({ t: 'ell', c: [x, .062 - D, L.boots ? .066 : .055], r: L.boots ? [.063, .056, .146] : [.074, .062, .125], bone: 'an' + k, color: L.shoes, k: .02 }, { t: 'ell', c: [x, .085 - D, -.01], r: [.070, .07, .075], bone: 'an' + k, color: L.shoes, k: .03 }, { t: 'box', c: [x, -.02 - D, .03], h: [.12, .02, .2], rad: .001, sub: true, k: .004 }); if (L.boots) shoes.push({ t: 'cap', a: [x, .10 - D, -.010], b: [x, .17 - D, -.006], ra: .060, rb: .060, bone: 'an' + k, color: L.shoes, k: .02 }, { t: 'box', c: [x, .008 - D, -.045], h: [.046, .016, .034], rad: .006, bone: 'an' + k, color: L.sole, k: .004 }); }
    this.solids.push(...legs);
    this.legs = this.skin(cached(key([legs, st]), () => sdfGeometry(legs, { step: st, bones: BONES, soft: .05 })), this.mat({ vertexColors: true, mat: L.shorts ? 'cotton' : 'denim' }));
    const sole = C(L.sole); this.shoes = this.skin(cached(key([shoes, L.sole, D, st]), () => sdfGeometry(shoes, { step: .012 / L.res, bones: BONES, soft: .02, paint: (x, y) => y + D < (L.boots ? .030 : .022) ? sole : null })), this.mat({ vertexColors: true, mat: 'leather' }));
    const collar = (prims, o = {}) => this.skin(cached(key([prims, st]), () => sdfGeometry(prims, { step: .012 / L.res, bones: BONES, soft: .05 })), this.mat({ vertexColors: true, mat: 'cotton', ...o }));
    if (T === 'hoodie') collar([{ t: 'tor', c: [0, 1.055, -.03], R: .125, r: .052, sx: 1.12, rot: [.32, 0, 0], bone: 'chest', color: top }, { t: 'ell', c: [0, 1.03, -.155], r: [.135, .095, .06], bone: 'chest', color: top, k: .06 }, { t: 'box', c: [0, 1.0, .17], h: [.05, .14, .09], rad: .01, sub: true, k: .02 }]);
    else if (T === 'cardigan') collar([{ t: 'tor', c: [0, 1.055, -.005], R: .112, r: .030, sx: 1.08, rot: [.24, 0, 0], bone: 'chest', color: '#' + dark.getHexString() }, { t: 'box', c: [0, 1.03, .17], h: [.062, .12, .11], rad: .01, sub: true, k: .015 }]);
    else if (T === 'biker') { const dk = '#' + dark.getHexString(); collar([{ t: 'tor', c: [0, 1.062, -.012], R: .112, r: .026, sx: 1.12, rot: [.30, 0, 0], bone: 'chest', color: top }, { t: 'tor', c: [0, 1.092, -.020], R: .122, r: .022, sx: 1.12, rot: [.34, 0, 0], bone: 'chest', color: top, k: .03 }, { t: 'box', c: [0, 1.05, .17], h: [.070, .14, .13], rad: .01, sub: true, k: .015 }], { mat: 'leather', variant: 1, gloss: .22 }); // stand-up collar, open at the throat
      collar([{ t: 'tor', c: [0, 1.052, .004], R: .092, r: .016, sx: 1.05, rot: [.26, 0, 0], bone: 'chest', color: L.shirt }]); }
    else if (T === 'jacket' || T === 'shirt' || T === 'uniform') collar([{ t: 'tor', c: [0, 1.062, .0], R: .098, r: .026, sx: 1.05, rot: [.22, 0, 0], bone: 'chest', color: T === 'uniform' ? top : L.shirt }]);
    else if (!L.bare) collar([{ t: 'tor', c: [0, 1.06, 0], R: .098, r: .022, sx: 1.05, rot: [.2, 0, 0], bone: 'chest', color: top }]);
    if (L.scarf) collar([{ t: 'tor', c: [0, 1.075, .005], R: .108, r: .042, sx: 1.05, rot: [.12, 0, 0], bone: 'neck', color: L.scarf }, { t: 'cap', a: [.07, 1.05, .12], b: [.10, .84, .16], ra: .036, rb: .040, fz: .6, bone: 'chest', color: L.scarf }]);
  }
  _head() {
    const L = this.look, R = this.R, H = this.head = new THREE.Group(), s = L.headScale; this.b.head.add(H); H.position.set(0, R * .82 * L.headSize, .012); H.scale.setScalar(L.headSize); const st = .014 / L.res;
    const pr = [{ t: 'ell', c: [0, 0, 0], r: [R * s[0], R * s[1], R * s[2]], color: L.skin }]; if (L.jaw) pr.push({ t: 'ell', c: [0, -R * .5, R * .12], r: [R * .72 * L.jaw, R * .52, R * .7], color: L.skin, k: .08 });
    if (L.ears) for (const k of [1, -1]) pr.push({ t: 'ell', c: [k * R * s[0] * .99, -R * .06, -R * .05], r: [.034, .056, .040], color: L.skin, k: .02 });
    if (L.nose === 'ball') pr.push({ t: 'ell', c: [0, -R * .20, R * s[2] * 1.02], r: [.050, .046, .050], color: L.noseC ?? L.skin, k: .006 }); if (L.nose === 'big') pr.push({ t: 'ell', c: [0, -R * .22, R * s[2] * 1.06], r: [.070, .058, .070], color: L.noseC ?? L.skin, k: .008 });
    pr.push({ t: 'cap', a: [0, -R * .75, -.012], b: [0, -R * 1.22 - L.neck * 1.1, -.012], ra: .080, rb: .084, color: L.skin, k: .008 });
    const skinC = C(L.skin); this.idHead = 0; const hm = this.mat({ vertexColors: true, soft: .45, mat: 'skin' }); this.headMat = hm; H.add(new THREE.Mesh(cached('H' + JSON.stringify([pr, st]), () => sdfGeometry(pr, { step: st })), hm));
    const fu = this.fu = { uBrowL: { value: new THREE.Vector4() }, uBrowR: { value: new THREE.Vector4() }, uMouth: { value: new THREE.Vector4() }, uMouth2: { value: new THREE.Vector4() }, uBlush: { value: new THREE.Vector4(.62, -.30, .15, .085) }, uBrowC: { value: C(L.browC ?? L.hair).multiplyScalar(L.browC ? 1 : .55) }, uBlushC: { value: C(L.blush ?? '#ffffff').lerp(C('#ffffff'), .0).multiply(C('#ffffff')) }, uHeadC: { value: skinC }, uNose: { value: L.nose === 'line' ? 1 : 0 }, uBags: { value: L.bags }, uStub: { value: L.stubble }, uBrowT: { value: L.browT } };
    fu.uBlushC.value.setRGB(1, .80, .76); if (!L.blush) fu.uBlush.value.set(9, 9, .1, .1);
    const fm = this.mat({ ...FACE, mat: 'skin', soft: .45, uniforms: fu, id: 0, cast: false }); fm.uniforms.uId.value = hm.uniforms.uId.value; this.faceMesh = new THREE.Mesh(cached('F' + s, () => headRoundGeo(R, s)), fm); H.add(this.faceMesh);
    this.eyes = [1, -1].map(k => { const u = { uEye: { value: new THREE.Vector4(.5, 0, 0, .05) }, uPup: { value: new THREE.Vector4(0, 0, .17, L.iris ? .42 : 0) }, uLid: { value: C(L.lid ?? L.skin) }, uIris: { value: C(L.iris ?? '#000') }, uScl: { value: C(L.sclera) }, uLidInk: { value: L.lidInk ?? 1 } };
      const m = new THREE.Mesh(eyeGeo(), this.mat({ ...EYE, uniforms: u, soft: .5, ink: 1.2, cast: false })); const a = k * L.eyeGap * 1.10, b = L.eyeY, n = V3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); m.position.set(n.x * R * s[0] * .955, n.y * R * s[1] * .955, n.z * R * s[2] * .955); m.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(n.x * .86, n.y, n.z).normalize()); const r = L.eyeR * R; m.scale.set(r, r * (L.eyeTall ?? 1.02), r * .42); H.add(m); return { m, u, k }; });
    this._hair(H, R, s, st); this.face('deadpan');
  }
  _hair(H, R, s, st) {
    const L = this.look, h = L.hair, add = (p, o = {}) => { const m = new THREE.Mesh(cached('h' + JSON.stringify([p, o.step ?? st]), () => sdfGeometry(p, { step: o.step ?? st, k: o.k ?? .03 })), this.mat({ vertexColors: true, mat: 'hair', paintScale: 2.2, ...o })); H.add(m); return m; };
    const cap = (low, g = 1.05, front = .52) => [{ t: 'ell', c: [0, R * .02, -R * .02], r: [R * s[0] * g, R * s[1] * g, R * s[2] * g], color: h }, { t: 'box', c: [0, -R * 1.0 + low * R, R * .2], h: [R * 2, R, R * 2], rad: .001, sub: true, k: .02, rot: [-front, 0, 0] }];
    const S = L.hairStyle, P = []; const spike = (az, el, len, r = .06, tilt = 0, base = .9) => { const n = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), t = n.clone().applyAxisAngle(V3(0, 0, 1), tilt), a = n.clone().multiplyScalar(R * base), b = a.clone().addScaledVector(t, len); P.push({ t: 'cap', a: a.toArray(), b: b.toArray(), ra: r, rb: .004, color: h, k: .03 }); };
    if (S === 'mop') { // bed-head mop: soft overlapping locks swept to one side, one rebellious tuft
      P.push(...cap(.44, 1.045, .42)); const lock = (a0, y0, a1, y1, r0, r1, out = 1.07) => { const q = (a, y, o) => { const c = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.sin(a) * c * R * o, y * R * o, Math.cos(a) * c * R * o]; }, m = q((a0 + a1) / 2, (y0 + y1) / 2 + .06, out + .07); P.push({ t: 'cap', a: q(a0, y0, out), b: m, ra: r0, rb: r0 * .95, color: h, k: .010 }, { t: 'cap', a: m, b: q(a1, y1, out), ra: r0 * .95, rb: r1, color: h, k: .006 }); };
      lock(.75, .93, .98, .20, .056, .012); lock(.45, .95, .62, .42, .058, .012, 1.09); lock(.10, .96, .26, .54, .058, .012, 1.10); lock(-.25, .95, -.12, .48, .058, .012, 1.10); lock(-.55, .93, -.52, .36, .056, .012, 1.08); lock(-.80, .90, -.92, .14, .054, .012);
      for (let i = 0; i < 7; i++) { const a = 1.42 + i * .55; lock(a - .15, .72, a, -.30 - .08 * (i % 2), .066, .016, 1.05); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; lock(a, .80, a + .5, .52, .056, .020, 1.08); }
      P.push({ t: 'cap', a: [-.02, R * 1.0, -.02], b: [.02, R * 1.26, -.03], ra: .040, rb: .030, color: h, k: .02 }, { t: 'cap', a: [.02, R * 1.26, -.03], b: [.088, R * 1.36, -.04], ra: .030, rb: .008, color: h, k: .01 }, { t: 'cap', a: [.02, R * .98, -.06], b: [-.085, R * 1.26, -.09], ra: .038, rb: .008, color: h, k: .02 }); add(P, { gloss: .10, step: .010 / L.res }); }
    else if (S === 'spiky') { P.push(...cap(.40, 1.05, .45)); for (let i = 0; i < 9; i++) spike(-1.3 + i * .33, .62 + .1 * (i % 2), .10, .055, 0, .92); for (let i = 0; i < 14; i++) spike(i * 2.4, 1.0 + .35 * ((i * 7) % 5) / 5, .11, .06); for (let i = 0; i < 7; i++) spike(1.8 + i * .45, .2 + .3 * (i % 2), .09, .06); add(P, { gloss: .1 }); }
    else if (S === 'quiff') { // undercut: tight sides, thick top combed up from the forehead and back, a little higher on one side
      add([{ t: 'ell', c: [0, R * .02, -R * .02], r: [R * s[0] * 1.022, R * s[1] * 1.03, R * s[2] * 1.03], color: L.fade ?? h }, { t: 'box', c: [0, -R * .72, R * .2], h: [R * 2, R, R * 2], rad: .001, sub: true, k: .02, rot: [-.66, 0, 0] }], { gloss: .04 });
      const at = (x, y, z) => [x * R * s[0], y * R * s[1], z * R * s[2]]; for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, x = u * .60, j = (i % 2) * .05, y0 = .66 - .07 * u + j * .5, z0 = Math.sqrt(Math.max(.1, 1 - x * x - y0 * y0)), up = .10 + .13 * (1 - u * u) - .05 * u, w = .054 - .010 * u * u, m = at(x + .20, .96 + up + j, .76 - .16 * Math.max(0, u)), c = at(Math.min(.74, x + .40), 1.00 + up * .9, .16 - j);
        P.push({ t: 'cap', a: at(x - .06, y0, z0), b: m, ra: w * .55, rb: w, color: h, k: .006 }, { t: 'cap', a: m, b: c, ra: w, rb: w * .95, color: h, k: .004 }, { t: 'cap', a: c, b: at(x * .8 + .16, .80 - .3 * j, -.70 - j * 2), ra: w * .95, rb: .008, color: h, k: .006 }); }
      P.push({ t: 'ell', c: at(.02, .70, -.02), r: [R * .66, R * .34, R * .72], color: h, k: .02 }, { t: 'cap', a: at(.62, 1.02, .56), b: at(1.02, .74, .66), ra: .034, rb: .004, color: h, k: .008 }, { t: 'cap', a: at(.30, 1.14, .74), b: at(.72, 1.12, .98), ra: .034, rb: .004, color: h, k: .008 }); add(P, { gloss: .16, step: .009 / L.res }); }
    else if (S === 'short') { add(cap(.42, 1.045, .42), { gloss: .06 }); }
    else if (S === 'flat') { P.push(...cap(.42, 1.04, .40), { t: 'box', c: [0, R * .98, -.01], h: [R * .82, R * .30, R * .80], rad: .05, color: h, k: .03 }); add(P); }
    else if (S === 'bun') { P.push(...cap(.40, 1.05, .46), { t: 'ell', c: [0, R * 1.18, -R * .30], r: [.095, .085, .095], color: h, k: .012 }); add(P, { gloss: .1 }); }
    else if (S === 'long') { add(cap(.38, 1.06, .46), { gloss: .1 }); P.push({ t: 'ell', c: [0, R * .02, -R * .16], r: [R * s[0] * 1.03, R * s[1] * .98, R * s[2] * .95], color: h, k: .05 }, { t: 'cap', a: [0, -R * .10, -R * .56], b: [0, -R * 1.35, -R * .62], ra: R * .80, rb: R * .66, fz: .55, color: h, k: .10 }); for (const k of [1, -1]) P.push({ t: 'cap', a: [k * R * .92, R * .30, R * .10], b: [k * R * .98, -R * 1.0, R * .06], ra: .052, rb: .034, color: h, k: .04 }); add(P, { gloss: .1 }); }
    else if (S === 'curly') { P.push(...cap(.40, 1.06, .46)); for (let i = 0; i < 34; i++) { const y = .16 + .84 * i / 34, a = i * 2.399, q = Math.sqrt(1 - y * y); if (Math.cos(a) * q > .55 && y < .55 || L.hat && y > .34) continue; P.push({ t: 'ell', c: [Math.sin(a) * q * R * 1.03, y * R * 1.03, Math.cos(a) * q * R * 1.0], r: [.062, .058, .062], color: h, k: .012 }); } add(P); }
    else if (S === 'side') { P.push({ t: 'tor', c: [0, R * .05, -R * .22], R: R * .97, r: .058, color: h }, { t: 'box', c: [0, R * .05, R * 1.10], h: [R * 2, .3, R * .95], rad: .001, sub: true, k: .02 }); add(P); }
    const h2 = L.hat; if (h2) { const hc = h2.color ?? '#2e3d6b';
      if (h2.type === 'cap') { add([{ t: 'cap', a: [0, R * .62, -.01], b: [0, R * .82, -.01], ra: R * .96, rb: R * 1.0, color: hc, k: .02 }, { t: 'box', c: [0, -R * .52, 0], h: [1, R, 1], rad: .001, sub: true, k: .01 }, { t: 'box', c: [0, R * 2.05, 0], h: [1, R * .95, 1], rad: .001, sub: true, k: .05 }]); add([{ t: 'ell', c: [0, R * .98, R * .02], r: [R * 1.22, .05, R * 1.18], color: hc }]); add([{ t: 'ell', c: [0, R * .50, R * .86], r: [R * .66, .020, R * .46], color: h2.visor ?? '#1d1a28', k: .01 }], { step: .009 }); add([{ t: 'ell', c: [0, R * .74, R * 1.0], r: [.034, .034, .016], color: '#eec23f' }], { step: .008 }); }
      if (h2.type === 'beanie') { add([{ t: 'ell', c: [0, R * .16, -.01], r: [R * 1.09, R * 1.06, R * 1.09], color: hc }, { t: 'box', c: [0, -R * .62, 0], h: [1, R, 1], rad: .001, sub: true, k: .01, rot: [-.12, 0, 0] }]); add([{ t: 'tor', c: [0, R * .42, -.012], R: R * .99, r: .036, rot: [-.12, 0, 0], color: '#' + C(hc).multiplyScalar(.82).getHexString() }]); if (h2.pom !== false) add([{ t: 'ell', c: [0, R * 1.28, -.02], r: [.055, .05, .055], color: h2.pomC ?? '#f3ead6' }]); }
      if (h2.type === 'hard') { add([{ t: 'ell', c: [0, R * .30, 0], r: [R * 1.14, R * .98, R * 1.16], color: hc }, { t: 'box', c: [0, -R * .60, 0], h: [1, R, 1], rad: .001, sub: true, k: .01 }], { gloss: .15 }); add([{ t: 'ell', c: [0, R * .42, R * .10], r: [R * 1.28, .022, R * 1.36], color: hc, k: .01 }], { step: .01 }); } }
    const b = L.beard, bc = L.beardC ?? h; if (b === 'mustache' || b === 'full') { const P2 = []; for (const k of [1, -1]) P2.push({ t: 'cap', a: [k * .012, -R * .40, R * 1.0], b: [k * R * .50, -R * .52, R * .86], ra: .034, rb: .012, color: bc, k: .012 }); add(P2, { step: .009 }); }
    if (b === 'full') add([{ t: 'ell', c: [0, -R * .40, R * .16], r: [R * .98, R * .72, R * .93], color: bc }, { t: 'ell', c: [0, -R * .02, R * .78], r: [R * .60, R * .56, R * .52], sub: true, k: .03 }, { t: 'box', c: [0, R * .85, 0], h: [1, R * .85, 1], rad: .001, sub: true, k: .03 }, { t: 'ell', c: [0, -R * .56, R * 1.12], r: [.05, .03, .06], sub: true, k: .02 }]);
    if (b === 'goatee') add([{ t: 'cap', a: [0, -R * .82, R * .66], b: [0, -R * 1.05, R * .62], ra: .046, rb: .022, color: bc }]);
    if (L.glasses) { const g = new THREE.Group(), m = this.mat({ color: L.glassC ?? '#2a2433', ink: 0, cast: false }); for (const e of this.eyes) { const t = new THREE.Mesh(cached('gl', () => new THREE.TorusGeometry(1, .085, 8, 32)), m); t.position.copy(e.m.position).multiplyScalar(1.10); t.quaternion.copy(e.m.quaternion); t.scale.setScalar(e.m.scale.x * 1.16); g.add(t); } const br = new THREE.Mesh(cached('glb', () => new THREE.CapsuleGeometry(.008, .05, 4, 8)), m); br.rotation.z = Math.PI / 2; br.position.set(0, L.eyeY * R, R * s[2] * 1.12); g.add(br); H.add(g); }
    if (L.shades && ASSETS.gozluk) { const g = this.specs = new THREE.Group(), m = ASSETS.gozluk.clone(), M = { Cerceve: { color: L.shadesC ?? '#17141f', gloss: .22, ink: 1.6, mat: 'plain' }, Cam: { color: L.lensC ?? '#241f33', gloss: .6, ink: 1.4, mat: 'glass' }, Metal: { color: L.chain ?? '#e3b23c', gloss: .4, ink: .8, mat: 'gold' } }; // modelled in Blender for headScale .96/.98, eyeR .27
      m.traverse(o => { if (o.isMesh) o.material = this.mat({ cast: false, ...(M[o.name] ?? M.Cerceve) }); }); m.scale.set(s[0] / .96, 1, s[2] / .98); m.position.y = (L.eyeY - .04) * R; g.add(m); H.add(g); this.shades(L.shades === 'low' ? 1 : 0); }
  }
  _hands() { // mitten with three fingers; rest frame: -Y along the forearm, +Z thumb side
    const L = this.look, c = L.gloves ?? L.skin, st = .009 / L.res; this.hands = {};
    const F = (curl, sp = 1) => { const p = [{ t: 'ell', c: [0, -.050, 0], r: [.034, .050, .044], color: c }]; for (let i = 0; i < 3; i++) { const z = (i - 1) * .027 * sp, a = [0, -.082, z], m = [curl * .022, -.118 + curl * .012, z * 1.1], e = [curl * .050, -.138 + curl * .058, z * 1.1]; p.push({ t: 'cap', a, b: m, ra: .0185, rb: .0175, color: c, k: .012 }, { t: 'cap', a: m, b: e, ra: .0175, rb: .0155, color: c, k: .006 }); } p.push({ t: 'cap', a: [.004, -.030, .034], b: [.010 + curl * .030, -.066, .066 - curl * .012], ra: .019, rb: .016, color: c, k: .014 }); return p; };
    const shapes = { relax: F(.45), open: F(0, 1.35), grip: F(1.15), fist: F(1.5, .85), point: F(1.5, .9).concat([{ t: 'cap', a: [0, -.085, .027], b: [0, -.165, .030], ra: .0185, rb: .015, color: c, k: .008 }]) };
    for (const s of ['L', 'R']) { const g = new THREE.Group(), k = s === 'L' ? 1 : -1; const o = this.hands[s] = { g, m: {} }; const mt = this.mat({ vertexColors: true, mat: 'skin', ink: Math.min(this.look.ink, 3) });
      for (const n in shapes) { const m = new THREE.Mesh(cached('hd' + n + c + st, () => sdfGeometry(shapes[n], { step: st, k: .014 })), mt); m.scale.set(-k * 1.12, 1.12, 1.12); if (k > 0) { m.scale.x = -1.12; } m.visible = n === 'relax'; g.add(m); o.m[n] = m; }
      mt.side = THREE.DoubleSide; g.quaternion.setFromUnitVectors(V3(0, -1, 0), V3(...this.J['wr' + s]).sub(V3(...this.J['el' + s])).normalize()); this.b['wr' + s].add(g); g.userData.q0 = g.quaternion.clone(); }
  }
  hand(s, shape, roll = 0, flex = 0) { const o = this.hands[s]; o.shape = shape; for (const n in o.m) o.m[n].visible = n === shape && !o.busy; o.g.quaternion.copy(o.g.userData.q0).multiply(Q().setFromAxisAngle(V3(0, 1, 0), roll * (s === 'L' ? 1 : -1))).multiply(Q().setFromAxisAngle(V3(0, 0, 1), flex)); }
  // ---- posing (character space: +Z forward, +X = character's left) ----
  reset() { for (const n of BONES) { this.b[n].quaternion.identity(); this.b[n].position.copy(this.rest[n]); } }
  _aim(bone, restDir, dir) { const p = this.b[bone].parent, q = Q(); p.getWorldQuaternion(q); const gq = Q(); this.rig.getWorldQuaternion(gq); q.premultiply(gq.invert()); const d = dir.clone().applyQuaternion(q.invert()).normalize(); this.b[bone].quaternion.setFromUnitVectors(restDir, d); this.b[bone].updateMatrixWorld(true); }
  _local(bone) { const v = V3(); this.b[bone].getWorldPosition(v); return this.rig.worldToLocal(v); }
  _ik(a, b, c, target, hint, minL = 0) {
    const ra = V3(...this.J[a]), rb = V3(...this.J[b]), rc = V3(...this.J[c]), l1 = ra.distanceTo(rb), l2 = rb.distanceTo(rc); this.b[a].quaternion.identity(); this.b[b].quaternion.identity(); this.rig.updateMatrixWorld(true);
    const o = this._local(a), t = V3(...target), d = t.clone().sub(o); let D = clamp(d.length(), Math.abs(l1 - l2) + .02 + minL, (l1 + l2) * .999); const n = d.normalize(); const h = V3(...hint).addScaledVector(n, -V3(...hint).dot(n)).normalize();
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), el = n.clone().multiplyScalar(x).addScaledVector(h, y);
    this._aim(a, rb.clone().sub(ra).normalize(), el); this._aim(b, rc.clone().sub(rb).normalize(), n.clone().multiplyScalar(D).sub(el));
  }
  arm(s, target, hint) { const k = s === 'L' ? 1 : -1; this._ik('sh' + s, 'el' + s, 'wr' + s, target, hint ?? [k * .9, -.35, -.55]); }
  leg(s, foot, hint = [0, 0, 1], pitch = 0) { this._ik('hip' + s, 'kn' + s, 'an' + s, [foot[0], foot[1] + this.J.anL[1], foot[2]], hint); const q = Q(), g = Q(); this.b['an' + s].parent.getWorldQuaternion(q); this.rig.getWorldQuaternion(g); q.premultiply(g.invert()); this.b['an' + s].quaternion.copy(q.invert()).multiply(Q().setFromEuler(new THREE.Euler(pitch, (s === 'L' ? 1 : -1) * .16, 0))); }
  spine(bend = 0, twist = 0, side = 0) { for (const [n, w] of [['spine', .45], ['chest', .55]]) this.b[n].rotation.set(bend * w, twist * w, side * w); }
  headTo(yaw = 0, pitch = 0, roll = 0) { this.b.neck.rotation.set(pitch * .3, yaw * .3, roll * .3); this.b.head.rotation.set(pitch * .7, yaw * .7, roll * .7); }
  face(e, o = {}) { const x = typeof e === 'string' ? EXPR[e] : e; this.expr = structuredClone({ ...x, ...o }); this._face(); return this; }
  blend(a, b, t) { const A = EXPR[a] ?? a, B = EXPR[b] ?? b, m = (p, q) => Array.isArray(p) ? p.map((v, i) => i === 4 ? (t < .5 ? p[i] : q[i]) : v + (q[i] - v) * t) : p + (q - p) * t; this.expr = Object.fromEntries(Object.keys(A).map(k => [k, m(A[k], B[k])])); this._face(); }
  /** Sunglasses (look.shades): 0 = over the eyes, 1 = slid down the nose so the eyes look over them, null = taken off. */
  shades(k) { const g = this.specs; if (!g) return this; g.visible = k != null; if (k != null) { g.position.set(0, -this.R * .27 * k, this.R * .10 * k); g.rotation.x = .10 * k; } return this; }
  /** Fingertip to a point (character space), k 0..1 from wherever the arm is now. Call after pose()/headTo(). */
  touch(s, pt, k = 1, hint) { const d = s === 'L' ? 1 : -1, u = k * k * (3 - 2 * k), P = V3(...pt), o = this.hands[s]; this.rig.updateMatrixWorld(true); const w = this._local('wr' + s).lerp(P.clone().add(V3(d * .085, -.145, .070)), u); w.z += Math.sin(u * Math.PI) * .10; this.arm(s, w.toArray(), hint ?? [d, -.8, .1]); this.hand(s, u > .25 ? 'point' : 'relax', -.3);
    const b = Q(), g = Q(); this.b['wr' + s].getWorldQuaternion(b); this.rig.getWorldQuaternion(g); b.premultiply(g.invert()).invert(); const q = b.multiply(Q().setFromUnitVectors(V3(0, -1, 0), P.sub(w).normalize())); o.g.quaternion.slerp(q, u); return this; }
  /** One finger on the bridge of the sunglasses: k = how far the hand is up, slide = shades() position. */
  fixShades(k, slide = 0, s = 'R') { this.shades(slide); if (k <= 0) return this; this.group.updateMatrixWorld(true); const p = this.rig.worldToLocal(this.head.localToWorld(V3(0, (this.look.eyeY + .10 - .27 * slide) * this.R, this.R * (1.20 + .10 * slide)))); return this.touch(s, p.toArray(), k); }
  gaze(x, y) { this.look2 = [x, y]; this._face(); }        // -1..1
  blink(a) { this.blinkAmt = a; this._face(); }
  talk(a) { this.talkAmt = a; this._face(); }               // 0..1 jaw opening, overrides the mouth
  _face() { const e = this.expr, u = this.fu; u.uBrowL.value.set(e.bl[0], e.bl[1], e.bl[2], .165); u.uBrowR.value.set(e.br[0], e.br[1], e.br[2], .165); const my = this.look.nose === 'line' ? -.56 : -.60, tk = this.talkAmt ?? 0; u.uMouth.value.set((this.look.mouthX ?? .02), my, .15, e.m[0]); u.uMouth2.value.set(Math.max(e.m[1], tk * .15), Math.max(e.m[2] * (tk > .05 ? .9 : 1), .06), e.m[3], e.m[4]);
    for (const q of this.eyes) { const l = e.lid, b = 1 - this.blinkAmt; q.u.uEye.value.set(Math.max(.20, l[0] * b), l[1] + this.blinkAmt * .20 + (l[0] < .1 ? .16 : 0), l[2] * -q.k, .04); q.u.uPup.value.set(this.look2[0] * .46 - q.k * .10, this.look2[1] * .42 - .02, e.pup, this.look.iris ? .40 : 0); } }
  // ---- library of poses; t in seconds, all pure functions so any frame can be rendered alone ----
  pose(name, t = 0, o = {}) {
    this.reset(); this.posed = o.mug ? 'mug' : name; const b = this.b, br = Math.sin(t * 2.1 + (o.ph ?? 0) * 6), S = ['L', 'R'], k = { L: 1, R: -1 }, amp = o.amp ?? 1; this.lift = 0; const H = this.J.hips[1], { drop: D, reach: A, stride: Sd } = this.J, wx = this.look.shoulders * .8;
    const stand = (sx = .10) => { for (const s of S) this.leg(s, [k[s] * sx, 0, 0]); }, relax = () => { for (const s of S) { this.arm(s, [k[s] * (.285 + wx), .60 - A + br * .004, .04]); this.hand(s, 'relax', -.3); } };
    for (const p of this.props) p.sip = 0; const cup = (x, y, z, hint = [-.8, -.6, -.2], s = 'R') => { const q = this.held(s); if (q) this.bring(s, [x - (q.plan.top > .3 ? .11 : 0), y, z], hint); else { this.arm(s, [x, y - .055, z - .045], hint); this.hand(s, 'grip', .1); } };
    const pockets = () => { for (const s of S) { this.arm(s, [k[s] * .135, .700, .075], [k[s], -.15, -.7]); this.hand(s, 'pocket'); } }; // hands disappear into the jacket
    const breathe = () => { b.chest.scale.setScalar(1 + br * .008); this.headTo(0, br * .012, 0); };
    if (name === 'stand') { this.spine(.03, 0, 0); stand(); relax(); breathe(); }
    else if (name === 'pockets') { this.spine(-.03, 0, .02); stand(.105); pockets(); breathe(); }
    else if (name === 'mug') { this.spine(.02, 0, .02); stand(); relax(); breathe(); cup(-.12, .945 + br * .004, .32); }
    else if (name === 'sip') { this.spine(-.05, 0, 0); stand(); relax(); this.headTo(0, -.16, 0); if (this.held('R')) { cup(-.12, .945, .32); this.sip(1); } else { this.arm('R', [-.055, 1.085, .315], [-1, -.35, .1]); this.hand('R', 'grip', .1); } }
    else if (name === 'walk' || name === 'run' || name === 'shamble' || name === 'march') {
      const run = name === 'run', sh = name === 'shamble', f = o.freq ?? (run ? 2.6 : sh ? .95 : 1.35) / Sd, p = t * f * Math.PI * 2 + (o.ph ?? 0) * 6.28, st = (o.stride ?? (run ? .30 : sh ? .13 : .19) * Sd) * amp, lift = run ? .17 : sh ? .035 : .075, bob = Math.abs(Math.sin(p)) * (run ? .055 : .024); b.hips.position.y = H - .018 + bob; b.hips.position.x = Math.sin(p) * (sh ? .04 : .014); b.hips.rotation.y = Math.sin(p) * .10;
      this.spine(run ? .20 : sh ? .16 : .03, -Math.sin(p) * (run ? .22 : .13), sh ? Math.sin(p) * .10 : Math.sin(p) * .03);
      for (const s of S) { const q = p + (s === 'L' ? 0 : Math.PI), z = Math.sin(q) * st, up = Math.max(0, Math.cos(q)) * lift; this.leg(s, [k[s] * .085, up, z], [0, 0, 1], -Math.cos(q) * (run ? .5 : .28) * (Math.cos(q) > 0 ? -1 : .5));
        const a = -Math.sin(q); if (sh) { this.arm(s, [k[s] * .20, .90 + a * .03 + (s === 'L' ? .05 : -.06), .36], [k[s], -.4, 0]); this.hand(s, 'open', -1.2, .5); } else if (run) { this.arm(s, [k[s] * .24, .82 + a * .10, .10 + a * .20], [k[s] * .5, -.3, -1]); this.hand(s, 'fist'); } else { this.arm(s, [k[s] * (.275 + wx), .615 - A + Math.abs(a) * .012, .03 + a * .15 * amp]); this.hand(s, 'relax', -.3); } }
      this.headTo(sh ? Math.sin(p * .5) * .12 : 0, run ? -.12 : 0, sh ? .18 + Math.sin(p) * .08 : -Math.sin(p) * .03);
      if (o.pockets) pockets(); if (o.mug) cup(-.12, .945 + bob * .4, .32); }
    else if (name === 'sit') { const sy = o.seat ?? .40; b.hips.position.y = sy + .10 - D; b.hips.position.z = -.02; this.spine(o.slouch ?? .06, 0, 0); for (const s of S) this.leg(s, [k[s] * .13, o.feet ?? 0, .33 + this.look.legs * .4], [0, 1, .3]); for (const s of S) { this.arm(s, [k[s] * .17, sy + .23 - D, .24], [k[s], -.2, -.6]); this.hand(s, 'relax', -1.3); } breathe(); if (o.mug) cup(-.12, sy + .565 - this.look.legs, .33); }
    else if (name === 'lie') { this.spine(0, 0, 0); for (const s of S) { this.leg(s, [k[s] * .10, 0, 0]); this.arm(s, [k[s] * .10, .80, .19], [k[s], -.1, .2]); this.hand(s, 'relax', -1.4); } b.chest.scale.setScalar(1 + br * .02); }
    else if (name === 'shock') { stand(.13); this.spine(-.12, 0, 0); for (const s of S) { this.arm(s, [k[s] * .36, 1.10 + Math.sin(t * 40) * .006, .12], [k[s] * .6, -1, -.2]); this.hand(s, 'open', -.6); } this.headTo(0, -.08, 0); }
    else if (name === 'cheer') { stand(.13); this.spine(-.1, 0, 0); for (const s of S) { this.arm(s, [k[s] * .30, 1.42 + Math.sin(t * 11 + k[s]) * .03, .02], [k[s], 0, -.3]); this.hand(s, 'fist'); } b.hips.position.y = H + Math.abs(Math.sin(t * 5.5)) * .03; }
    else if (name === 'point') { stand(); relax(); const s = o.side ?? 'R', d = o.dir ?? [k[s] * .25, .02, 1], n = V3(...d).normalize().multiplyScalar(.40); this.arm(s, [this.J['sh' + s][0] + n.x, this.J['sh' + s][1] + n.y, n.z], [k[s] * .4, -1, 0]); this.hand(s, 'point', -.2); this.spine(.06, k[s] * -.12, 0); }
    else if (name === 'arms') { stand(); this.spine(-.03); this.arm('L', [-.11, .845, .185], [1, -.5, .1]); this.arm('R', [.11, .875, .175], [-1, -.5, .1]); this.hand('L', 'relax', -1.2); this.hand('R', 'relax', -1.2); breathe(); }
    else if (name === 'salute') { stand(); relax(); this.arm('R', [-.20, 1.33, .20], [-1, -.1, -.1]); this.hand('R', 'open', -.4, .4); }
    else if (name === 'phone') { stand(); relax(); this.headTo(.06, .22, 0); if (this.held('L')) this.bring('L', [.05, 1.0, .40], [.8, -.7, 0]); else { this.arm('L', [.09, .96, .28], [.8, -.7, 0]); this.hand('L', 'grip', .3); } }
    else if (name === 'show') { stand(); relax(); breathe(); const s = o.side ?? 'L', u = o.k ?? 1; this.bring(s, [k[s] * (.24 + .09 * u), .84 + .43 * u + br * .004, .30 - .05 * u]); } // small object held up next to the face, o.k 0..1 raises it
    else if (name === 'reach') { stand(); this.spine(.14); for (const s of S) { this.arm(s, [k[s] * .13, o.h ?? .95, .42], [k[s], -.6, 0]); this.hand(s, 'open', -1.0, .3); } }
    this.rig.updateMatrixWorld(true); for (const p of this.props) if (p.plan?.upright && p.obj.visible && this._forearm(p.side).y < -.55) this.bring(p.side, [k[p.side] * .13, .945 + (b.hips.position.y - H), .32], [k[p.side] * .8, -.6, -.2]); // nobody carries a full cup in a dangling hand
    for (const p of this.props) if (p.plan?.hang && p.obj.visible && this._forearm(p.side).y < -.55) { const w = this._local('wr' + p.side), X = .20 * this.look.bulk + p.plan.wide + .022 - p.plan.W.x; if (Math.abs(w.x) < X) this.arm(p.side, [k[p.side] * X, w.y + .012, w.z]); } // a case hangs beside the leg, not in it
    this._props(); return this;
  }
  // ---- holding: the hand is shaped around the object (grip.js); poses move the wrist, the object follows in the fingers ----
  /** hold(obj, 'R'|'L', {grip:{type,at,axis,r}, face:[x,y,z], tilt}); two-handed objects ignore the side and sit at p.at. grip:false = old manual offset, only for things that do not touch the hand. */
  hold(obj, side = 'R', { grip = {}, face = null, tilt = 0, at = null, off = [0, 0, 0], yaw = 0 } = {}) {
    this.rig.add(obj); const p = { obj, side, face, tilt, at, off, yaw, sip: 0, plan: null }; this.props = this.props.filter(q => q.obj !== obj); this.props.push(p); obj.traverse(o => { if (o.userData.tableOnly) o.visible = false; });
    if (grip !== false) { const L = this.look, P = p.plan = planGrip(obj, L.gloves ?? L.skin, { ...grip, bulk: L.bulk }), st = .0075 / Math.max(.7, L.res); p.hands = (P.type === 'two' ? ['L', 'R'] : [side]).map(s => { const m = new THREE.Mesh(cached('gr' + s + st + JSON.stringify((s === 'L' && P.PL) || P.P, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v), () => gripGeometry(P, s, st)), this.mat({ vertexColors: true, mat: 'skin', ink: Math.min(L.ink, 3) })); this.rig.add(m); return { s, m }; }); }
    this._props(); return p; }
  /** How deep a held object cuts into the character's own sleeves, body and head (metres, >0 = overlapping), and into what. */
  clash(p) { const R = this.R, s = this.look.headScale, v = V3(), w = V3(); let d = 0, at = ''; this.rig.updateMatrixWorld(true); const m = new THREE.Matrix4().compose(p.obj.position, p.obj.quaternion, V3(1, 1, 1)).premultiply(this.rig.matrixWorld), inv = {}; for (const q of this.solids) inv[q.bone] ??= this.b[q.bone].matrixWorld.clone().invert(); const hi = this.head.matrixWorld.clone().invert();
    for (const t of p.plan.pts) { w.copy(t).applyMatrix4(m); for (const q of this.solids) { const j = this.J[q.bone]; v.copy(w).applyMatrix4(inv[q.bone]); const e = -sdfDist(q, v.x + j[0], v.y + j[1], v.z + j[2]); if (e > d) { d = e; at = /^el|^sh/.test(q.bone) ? 'kol yeni' : 'gövde'; } } v.copy(w).applyMatrix4(hi); const h = (1 - Math.hypot(v.x / (R * s[0]), v.y / (R * s[1]), v.z / (R * s[2]))) * R * Math.min(...s) - .012; if (h > d) { d = h; at = 'kafa'; } } return { d, at }; }
  drop(obj) { for (const p of this.props) if (p.obj === obj) { p.hands?.forEach(h => { this.rig.remove(h.m); this.hands[h.s].busy = false; const o = this.hands[h.s]; for (const n in o.m) o.m[n].visible = n === (o.shape ?? 'relax'); }); obj.traverse(o => { if (o.userData.tableOnly) o.visible = true; }); } this.props = this.props.filter(p => p.obj !== obj); this.rig.remove(obj); }
  held(s) { return this.props.find(p => p.plan && p.plan.type !== 'two' && p.side === s && p.obj.visible); }
  _forearm(s) { return this._local('wr' + s).sub(this._local('el' + s)).normalize(); }
  _solve(p, s) { const M = v => s === 'L' ? V3(-v.x, v.y, v.z) : v.clone(), P = p.plan, f = p.face ? V3(...p.face) : P.type === 'flat' ? this._eyes().sub(p.pos ?? V3(.05, .98, .3)).add(V3(0, 0, -.16)) : null; const R = gripBasis(P, M(this._forearm(s)), { tilt: p.tilt + p.sip, face: f && M(f) }), W = P.W.clone().applyQuaternion(R); const q = s === 'L' ? Q().set(R.x, -R.y, -R.z, R.w) : R; return { q, W: M(W) }; } // mirrored rotation for the left hand
  _eyes() { return this.rig.worldToLocal(this.head.localToWorld(V3(0, .02, .16))); }
  /** Put the held OBJECT (not the wrist) somewhere, in character space. */
  bring(s, pos, hint) { const p = this.held(s), kk = s === 'L' ? 1 : -1; hint ??= p?.plan.type === 'pinch' ? [kk * .4, -1, .1] : [kk * .8, -.6, -.2]; if (!p) { this.arm(s, pos, hint); return this; } const t = V3(...pos); let w = t.clone(); for (let i = 0; i < 4; i++) { p.pos = t; const { W } = this._solve(p, s); w = t.clone().add(W); this.arm(s, w.toArray(), hint); } this._props(); return this; }
  mouth() { const R = this.R, s = this.look.headScale; return this.rig.worldToLocal(this.head.localToWorld(V3(0, -.58 * R * s[1], R * s[2] * .82))); }
  /** 0..1: lift the held cup from where it is to the lips and tip it. Call after pose()/headTo(). */
  sip(k, s = 'R') { const p = this.held(s); if (!p) return this; this.rig.updateMatrixWorld(true); this._props(); const a = p.pos.clone(), u = k * k * (3 - 2 * k); p.sip = .50 * u; const th = p.tilt + p.sip, rim = V3(0, p.plan.top, -p.plan.rim * .9).applyAxisAngle(V3(1, 0, 0), -th), t = this.mouth().add(V3(0, .004, .006)).sub(rim), sd = s === 'L' ? 1 : -1; const c = a.lerp(t, u).add(V3(0, 0, Math.sin(k * Math.PI) * .02)); return this.bring(s, c.toArray(), [sd * (.8 + .2 * u), -.6 + .15 * u, -.2 + .15 * u]); }
  _props() { for (const h of ['L', 'R']) this.hands[h].busy = false;
    for (const p of this.props) { const P = p.plan; if (!P) { const w = V3(0, -.075, 0), h = this.hands[p.side].g; h.updateWorldMatrix(true, false); this.rig.worldToLocal(w.applyMatrix4(h.matrixWorld)); p.obj.position.copy(w).add(V3(...p.off)); p.obj.rotation.set(p.tilt, p.yaw, 0); continue; }
      const on = p.obj.visible; for (const h of p.hands) { h.m.visible = on; if (on) this.hands[h.s].busy = true; } if (!on) continue; let O, q;
      if (P.type === 'two') { q = Q().setFromEuler(new THREE.Euler(p.tilt, p.yaw, 0)); O = V3(...(p.at ?? [0, .80, Math.max(.34, (.158 + this.look.belly * .07) * this.look.bulk + .035 + P.back)])).add(V3(0, this.b.hips.position.y - this.J.hips[1], 0)); p.miss = 0; for (const h of p.hands) { const k = h.s === 'L' ? 1 : -1, Z = (h.s === 'L' && P.WL) || P.W, W = V3(-k * Z.x, Z.y, Z.z).applyQuaternion(q).add(O); this.arm(h.s, W.toArray(), [k * 1.3, -.5, -.3]); p.miss = Math.max(p.miss, this._local('wr' + h.s).distanceTo(W)); h.m.position.copy(O); h.m.quaternion.copy(q); } p.bend = 0; }
      else { const S = this._solve(p, p.side), w = this._local('wr' + p.side); q = S.q; O = w.sub(S.W); const h = p.hands[0]; h.m.position.copy(O); h.m.quaternion.copy(q); p.bend = this._forearm(p.side).angleTo(handAxis(P, q)); p.miss = 0; }
      p.pos = O.clone(); const lf = P.type !== 'two' && p.side === 'L', oq = q.clone().multiply(lf ? P.qL : P.qi); p.obj.quaternion.copy(oq); p.obj.position.copy(O).sub((lf ? P.atL : P.at).clone().applyQuaternion(oq)); p.set = [p.obj.position.clone(), oq]; }
    for (const s of ['L', 'R']) { const o = this.hands[s]; for (const n in o.m) o.m[n].visible = !o.busy && n === (o.shape ?? 'relax'); } }
  at(x, y, z, ry = 0) { this.group.position.set(x, y, z); this.group.rotation.y = ry; return this; }
  eyeWorld() { const v = V3(0, 0, .2); this.head.updateWorldMatrix(true, false); return v.applyMatrix4(this.head.matrixWorld); }
  headPos() { const v = V3(); this.head.getWorldPosition(v); return v; }
}

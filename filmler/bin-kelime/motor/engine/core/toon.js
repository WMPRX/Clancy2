// Cel-shading core: one material for everything, own shadow map, screen-space ink pass,
// jittered sub-frame accumulation (motion blur + anti-aliasing) and the final grade.
// Colours are display-referred (what you type is what you see): ColorManagement stays off.
import * as THREE from 'three';
import { MATS, SURF_HEAD, SURF_MAIN } from './surface.js';
THREE.ColorManagement.enabled = false;

export const NOISE = /* glsl */`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vnoise(p)*.55+vnoise(p*2.03+7.1)*.28+vnoise(p*4.1+3.3)*.17;}
`;

function fbmTexture(S = 64, P = 16) { // tileable fbm, 16 noise cells per tile
  const h = (x, y, z, p, s) => { let a = Math.imul((x % p) + 1, 374761393) + Math.imul((y % p) + 1, 668265263) + Math.imul((z % p) + 1, 2147483647) + Math.imul(s, 1274126177); a = Math.imul(a ^ a >>> 13, 1274126177); return ((a ^ a >>> 16) >>> 0) / 4294967295; }, sm = t => t * t * (3 - 2 * t), mx = (a, b, t) => a + (b - a) * t;
  const n = (x, y, z, p, s) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = sm(x - i), g = sm(y - j), l = sm(z - k), q = (a, b, c) => h(i + a, j + b, k + c, p, s); return mx(mx(mx(q(0, 0, 0), q(1, 0, 0), f), mx(q(0, 1, 0), q(1, 1, 0), f), g), mx(mx(q(0, 0, 1), q(1, 0, 1), f), mx(q(0, 1, 1), q(1, 1, 1), f), g), l); };
  const d = new Uint8Array(S * S * S); let i = 0; for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = x / S * P, b = y / S * P, c = z / S * P; d[i++] = 255 * (n(a, b, c, P, 1) * .55 + n(a * 2, b * 2, c * 2, P * 2, 2) * .28 + n(a * 4, b * 4, c * 4, P * 4, 3) * .17); }
  const t = new THREE.Data3DTexture(d, S, S, S); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }

// Uniforms shared by every material; set once per sub-frame.
export const G = {
  uPass: { value: 0 }, uTime: { value: 0 }, uTime0: { value: 0 }, uStep: { value: 1 }, uCacheC: { value: null }, uCacheD: { value: null }, uCacheVP: { value: new THREE.Matrix4() },
  uShadowMap: { value: null }, uShadowMat: { value: new THREE.Matrix4() }, uShadowTexel: { value: 1 / 2048 },
  uSun: { value: new THREE.Vector3(.5, .8, .4).normalize() },
  uKey: { value: new THREE.Color('#ffffff') }, uShade: { value: new THREE.Color('#8f8fb8') },
  uAmbTop: { value: new THREE.Color('#ffffff') }, uAmbBot: { value: new THREE.Color('#d8d4e4') },
  uFog: { value: new THREE.Color('#e9e1d2') }, uFogRange: { value: new THREE.Vector2(60, 260) },
  uDetail: { value: 1 }, uPaint: { value: 1 }, uFbm: { value: fbmTexture() }, uShRot: { value: new THREE.Vector2(1, 0) },
  uLampPos: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -999, 0, 1)) },
  uLamps: { value: 0 }, uLampCol: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) },
};

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 color; attribute vec4 aLimb;            // aLimb: pivot.xyz-less crowd rig (type, pivotY, side, _)
attribute vec4 aCrowd;                                   // per instance: phase, amp, speed, lean
attribute vec3 aTint, aTint2;
uniform float uTime, uPass, uHasColor, uCrowd;
varying vec3 vCol, vN, vW, vO, vNO; varying vec2 vUv2; varying float vZ;
#ifdef LITE
uniform mat4 uCacheVP,uPM; uniform float uTime0; uniform highp sampler2D uPBone; varying vec4 vPrev;
mat4 pbone(float i){int j=int(i)*4; ivec2 z=textureSize(uPBone,0); ivec2 k=ivec2(j%z.x,j/z.x); return mat4(texelFetch(uPBone,k,0),texelFetch(uPBone,k+ivec2(1,0),0),texelFetch(uPBone,k+ivec2(2,0),0),texelFetch(uPBone,k+ivec2(3,0),0));}
#endif
void main(){
  vec3 objectNormal=normal, transformed=position; vUv2=uv; vO=position; vNO=normal;
  vCol=mix(vec3(1.),color,uHasColor);
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
   if(uCrowd>.5){
    // cheap crowd rig: arms and legs swing around their pivots, the body bobs and leans
    float ph=aCrowd.x+uTime*aCrowd.z, a=aCrowd.y;
    float sw=0.;
    if(aLimb.x>.5&&aLimb.x<1.5) sw=sin(ph)*a*aLimb.z;                         // legs
    if(aLimb.x>1.5&&aLimb.x<2.5) sw=-sin(ph)*a*.7*aLimb.z-aLimb.w*aCrowd.w;   // arms (aCrowd.w lifts them forward)
    float c=cos(sw),s=sin(sw); vec3 q=transformed; q.y-=aLimb.y;
    if(aLimb.x>.5){transformed.y=aLimb.y+q.y*c-q.z*s; transformed.z=q.y*s+q.z*c;
      objectNormal=vec3(objectNormal.x,objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c);}
    transformed.y+=abs(cos(ph))*a*.05; transformed.x+=sin(ph)*a*.035*transformed.y;
    vCol=color.x>1.5?aTint:(color.x<-1.5?mix(vec3(.15,.12,.18),mix(vec3(.42,.26,.16),vec3(.80,.62,.34),step(.82,fract(aCrowd.x*7.31))),step(.45,fract(aCrowd.x*7.31))):(color.x<-.5?aTint2:color));                         // 2=top colour, -1=skin/2nd colour
   }
   M=modelMatrix*instanceMatrix;
  #endif
  vec4 w=M*vec4(transformed,1.); vW=w.xyz; vN=normalize(mat3(M)*objectNormal);
  vec4 mv=viewMatrix*w; vZ=-mv.z; gl_Position=projectionMatrix*mv;
  #ifdef LITE
   #ifdef USE_SKINNING
    vec4 b0=bindMatrix*vec4(position,1.); vPrev=uCacheVP*vec4(((pbone(skinIndex.x)*b0)*skinWeight.x+(pbone(skinIndex.y)*b0)*skinWeight.y+(pbone(skinIndex.z)*b0)*skinWeight.z+(pbone(skinIndex.w)*b0)*skinWeight.w).xyz,1.);
   #elif defined(USE_INSTANCING)
    vPrev=uCacheVP*w;
   #else
    vPrev=uCacheVP*(uPM*vec4(transformed,1.));   // where this point was in the shaded frame
   #endif
  #endif
}`;

const FRAG_HEAD = /* glsl */`
precision highp float;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
varying vec3 vCol, vN, vW, vO, vNO; varying vec2 vUv2; varying float vZ;
uniform float uPass,uTime,uId,uInk,uTex,uPaint,uShadowTexel,uFlat,uGlow,uOpacity,uGloss,uRecv,uPaintScale,uSoft,uFogK;

#ifdef CLIP
uniform mat4 uClipM; uniform vec2 uClipE;
#endif
uniform vec3 uColor,uSun,uKey,uShade,uAmbTop,uAmbBot,uFog; uniform vec2 uFogRange,uRepeat;
uniform sampler2D uShadowMap,uMap; uniform int uStep; uniform highp sampler3D uFbm; uniform vec2 uShRot; uniform mat4 uShadowMat; uniform vec4 uLampPos[6]; uniform vec3 uLampCol[6]; uniform int uLamps;
${NOISE.replace(/float fbm[^\n]*\n/, 'float fbm(vec3 p){return texture(uFbm,p/16.).r;}\n')}
float shadow(vec3 w,vec3 n){
  vec4 p=uShadowMat*vec4(w+n*.03,1.); vec3 c=p.xyz/p.w*.5+.5;
  if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.) return 1.;
  float s=0.; float z=c.z-.0012; vec2 pc=c.xy/uShadowTexel; int i=0; // four wide probes agree almost everywhere: only the edge of a shadow pays for the soft filter
  { ivec2 b=ivec2(floor(pc)); vec4 d=vec4(texelFetch(uShadowMap,b+ivec2(-2,-2),0).r,texelFetch(uShadowMap,b+ivec2(3,-2),0).r,texelFetch(uShadowMap,b+ivec2(-2,3),0).r,texelFetch(uShadowMap,b+ivec2(3,3),0).r); float q=dot(step(vec4(z),d),vec4(1.)); if(q<.5) i=99; if(q>3.5){i=99;s=16.;} }
  do{ if(i<16){ // rotated taps: a wide, smooth edge
    float a=(float(i)+.5)*2.399963, r=sqrt((float(i)+.5)/16.)*2.1; vec2 o=vec2(cos(a),sin(a))*r; vec2 q=pc+o-.5; vec2 f=fract(q); ivec2 b=ivec2(floor(q));
    vec4 d=vec4(texelFetch(uShadowMap,b,0).r,texelFetch(uShadowMap,b+ivec2(1,0),0).r,texelFetch(uShadowMap,b+ivec2(0,1),0).r,texelFetch(uShadowMap,b+ivec2(1,1),0).r);
    vec4 k=step(vec4(z),d); s+=mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y); } i+=uStep; } while(i<16);
  s*=.25;
  return smoothstep(.25,.75,s*.25);
}
`;
const FRAG_MAIN = /* glsl */`
void main(){
  #ifdef CLIP
  {vec3 kl=(uClipM*vec4(vW,1.)).xyz; if(abs(kl.x)>uClipE.x||abs(kl.y)>uClipE.y) discard;}
  #endif
  vec3 base=uColor*vCol; float a=uOpacity, mk=1.; float ink=uInk; float id=uId; float flat_=uFlat; vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
  if(uTex>.5){vec4 t=texture2D(uMap,vUv2*uRepeat); base*=t.rgb; a*=t.a;}
  /*SURFACE*/
  #ifdef CUT
  if(a<.02||(uPass>.5&&a<.5)) discard;
  #endif
  if(uPass>.5){ o0=vec4(gl_FragCoord.z,0.,0.,1.); o1=vec4(0.); return; }
  /*DETAIL*/
  // gouache: broad blotches + dry-brush streaks, fixed to the object so nothing swims
  vec3 q=vO*uPaintScale; float blot=texture(uFbm,(q*1.6+id*3.7)/16.).r, streak=texture(uFbm,(q*vec3(2.2,9.,2.2)+id)/16.).r;
  float paint=((blot-.5)*.15+(streak-.5)*.045)*uPaint*(1.-flat_);
  float nl=dot(Nb,uSun); float sh=mix(1.,shadow(vW,N),uRecv);
  float lit=smoothstep(-.10,.26,nl+(blot-.5)*.22)*sh;           // one soft step, edge broken up by the paint
  lit=mix(lit,1.,max(flat_,uSoft));
  vec3 amb=mix(uAmbBot,uAmbTop,N.y*.5+.5);
  vec3 c=base*mix(uShade,uKey,lit)*mix(amb,vec3(1.),flat_*.6);
  c*=1.+paint; c+=paint*.12*vec3(.5,.1,-.4);                     // warm in the light blotches, cool in the dark
  float rel=mix((Nb.y-N.y)*.45,dot(Nb-N,uSun),lit); c*=1.+clamp(rel*1.15,-.42,.42)*(1.-flat_); c+=addc*mix(.45,1.,lit);   // relief stays readable in full light and in shade
  vec3 V=normalize(cameraPosition-vW);
  float rim=pow(1.-max(dot(N,V),0.),3.)*(1.-flat_); c+=rim*lit*.10*uKey;
  if(glo>0.){vec3 hv=normalize(V+uSun); c+=glo*smoothstep(.93,.97,max(dot(Nb,hv),0.)+(streak-.5)*.05)*lit;}
  for(int i=0;i<uLamps;i++){vec3 d=uLampPos[i].xyz-vW; float r=uLampPos[i].w; float k=max(0.,1.-length(d)/r); k*=k; c+=base*uLampCol[i]*k*(.55+.45*max(dot(N,normalize(d)),0.));}
  c=mix(c,base,uGlow);
  float fog=smoothstep(uFogRange.x,uFogRange.y,vZ); c=mix(c,uFog,fog*.92*uFogK);
  o0=vec4(c,a);
  #ifdef TRANS
  o1=vec4(0.); return;
  #endif
  o1=vec4(id+ink*.01, vZ, N.x*.5+.5+floor((N.y*.5+.5)*255.)*2., fog);   // id.ink | view depth | packed normal | fog
}`;

// Sub-frame shader: geometry, id and normal are exact, the colour comes from the frame shaded once at full quality (R.shade).
const FRAG_LITE = /* glsl */`
in vec4 vPrev; uniform highp sampler2D uCacheC,uCacheD;
void main(){
  #ifdef CLIP
  {vec3 kl=(uClipM*vec4(vW,1.)).xyz; if(abs(kl.x)>uClipE.x||abs(kl.y)>uClipE.y) discard;}
  #endif
  vec3 base=uColor*vCol; float a=uOpacity, mk=1.; float ink=uInk; float id=uId; float flat_=uFlat; vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
  /*SURFACE*/
  ivec2 sz=textureSize(uCacheD,0); vec2 q=(vPrev.xy/vPrev.w*.5+.5)*vec2(sz); q=clamp(q,vec2(.5),vec2(sz)-.5); ivec2 b=ivec2(floor(q)), hi=sz-1; // a strip that just came in from outside continues the paint at the picture edge
  #define SAME(o) (floor(texelFetch(uCacheD,clamp(b+o,ivec2(0),hi),0).x)==floor(id)?1.:0.)
  float w0=SAME(ivec2(0)), w1=SAME(ivec2(3,1)), w2=SAME(ivec2(-3,-1)), w3=SAME(ivec2(-1,5)), w4=SAME(ivec2(1,-5)); vec2 o=w0>.5?vec2(0.):w1>.5?vec2(3.,1.):w2>.5?vec2(-3.,-1.):w3>.5?vec2(-1.,5.):vec2(1.,-5.); float ok=max(max(w0,max(w1,w2)),max(w3,w4))*step(.01,vPrev.w);
  float fog=smoothstep(uFogRange.x,uFogRange.y,vZ); vec3 far_=mix(base*mix(uShade,uKey,.8),uFog,fog*.92*uFogK);
  o0=vec4(mix(far_,textureLod(uCacheC,(q+o)/vec2(sz),0.).rgb,ok),1.);
  o1=vec4(id+ink*.01, vZ, N.x*.5+.5+floor((N.y*.5+.5)*255.)*2., fog);
}`;

let nextId = 1;
export function toon(o = {}) {
  const mt = MATS[o.mat ?? 'none']; if (mt === undefined) throw new Error('malzeme yok: ' + o.mat);
  const u = {
    ...G, uPM: { value: new THREE.Matrix4() }, uPBone: { value: null }, uAxis: { value: o.axis ?? 0 }, uVar: { value: o.variant ?? 0 }, uWall: { value: new THREE.Color(o.wall ?? '#ffffff') }, uId: { value: o.id ?? (nextId = (nextId * 1 + 1) % 2000) + 1 }, uInk: { value: (o.ink ?? 2.6) },
    uColor: { value: new THREE.Color(o.color ?? '#ffffff') }, uHasColor: { value: o.vertexColors ? 1 : 0 },
    uMap: { value: o.map ?? null }, uTex: { value: o.map ? 1 : 0 }, uRepeat: { value: new THREE.Vector2(...(o.repeat ?? [1, 1])) },
    uFlat: { value: o.flat ?? 0 }, uGlow: { value: o.glow ?? 0 }, uOpacity: { value: o.opacity ?? 1 }, uGloss: { value: o.gloss ?? 0 },
    uRecv: { value: o.receive === false ? 0 : 1 }, uPaintScale: { value: o.paintScale ?? 1 }, uCrowd: { value: o.crowd ? 1 : 0 }, uSoft: { value: o.soft ?? 0 }, uFogK: { value: o.fog === false ? 0 : 1 },
    ...(o.uniforms ?? {}),
  };
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VERT.replace(/attribute /g, 'in ').replace(/varying /g, 'out '),
    fragmentShader: (FRAG_HEAD + (mt ? SURF_HEAD.replace(/vWsafe/g, 'vW') : '') + (o.head ?? '') + FRAG_MAIN.replace('/*SURFACE*/', o.surface ?? '').replace('/*DETAIL*/', SURF_MAIN)).replace(/varying /g, 'in ').replace(/texture2D/g, 'texture'),
    defines: { MAT: mt, ...(o.transparent ? { TRANS: 1 } : {}), ...(o.transparent || o.cutout ? { CUT: 1 } : {}) }, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true,
    polygonOffset: !!o.offset, polygonOffsetFactor: o.offset ?? 0, polygonOffsetUnits: o.offset ?? 0,
  });
  if (!o.transparent) { // the light twin shares every uniform
    const L = m.userData.lite = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: m.vertexShader, fragmentShader: (FRAG_HEAD.replace(/uniform highp sampler3D uFbm;/, 'uniform highp sampler3D uFbm;') + (mt ? SURF_HEAD.replace(/vWsafe/g, 'vW') : '') + (o.head ?? '') + FRAG_LITE.replace('/*SURFACE*/', () => /discard/.test(o.surface ?? '') ? o.surface : '')).replace(/varying /g, 'in ').replace(/texture2D/g, 'texture'), defines: { MAT: mt, LITE: 1, ...(o.cutout ? { CUT: 1 } : {}) }, side: m.side, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
    Object.defineProperty(m, 'side', { get: () => L.side, set: v => { L.side = v; } }); }
  m.userData.live = !!o.surface && !o.once; // crisp lines painted by code (faces, clothes, digits) are shaded in every sub-frame, soft ones once
  m.userData.toon = true; m.userData.cast = o.cast !== false && !o.transparent; return m;
}

const FSQ = new THREE.BufferGeometry();
FSQ.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const pass = (fs, uniforms, extra = {}) => new THREE.Mesh(FSQ, new THREE.ShaderMaterial({
  uniforms, depthTest: false, depthWrite: false, ...extra,
  vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs }));

const INK = /* glsl */`
precision highp float; precision highp sampler3D; varying vec2 v; uniform sampler2D tC,tD,tW; uniform sampler3D uFbm; uniform vec2 uPx; uniform float uS,uWobble,uInkMul,uRad; uniform int uStep; uniform vec3 uInkCol; uniform vec2 uDir[12];
vec3 nrm(float p){float y=floor(p*.5); float x=p-y*2.; vec2 n=vec2(x,y/255.)*2.-1.; return vec3(n,sqrt(max(0.,1.-dot(n,n))));}
#define FETCH(o) texelFetch(tD,clamp(ivec2(P+(o)),ivec2(0),hi),0)
void main(){
  ivec2 hi=textureSize(tD,0)-1; vec2 P=gl_FragCoord.xy; vec4 c=texelFetch(tC,ivec2(P),0), d=texelFetch(tD,ivec2(P),0);
  P+=(texelFetch(tW,ivec2(P),0).rg-.5)*1.7*uWobble*uS; // the hand is never perfectly steady
  float id=floor(d.x), ik=fract(d.x)*100., e=0., k=ik; vec3 n=nrm(d.z);
  // Most of the screen has no edge at all. Four probes just outside the pen radius decide that; the full ring runs only near a discontinuity.
  // The work sits in while-loops on purpose: software renderers skip a loop with no live pixels but always pay for both sides of an if.
  float hit=0., R0=2.6*uS*uInkMul*uRad;
  for(int i=4;i<12;i+=2){ vec4 q=FETCH(uDir[i]*max(R0,1.6*uS)); k=max(k,fract(q.x)*100.); hit=max(hit,step(.0001,abs(q.x-d.x))+step(.02*d.y,abs(q.y-d.y))+step(.5,abs(q.z-d.z))); }
  int i=(k>=.05&&hit>0.)?0:12; float R=k*.5*uS*uInkMul*uRad;
  // two rings: how far the nearest discontinuity is decides the line, so width is constant in pixels
  do{ bool inner=i<4; vec4 s=FETCH(uDir[i]*R*(inner?.55:1.)); float ks=fract(s.x)*100., mn=min(ik,ks), mx=max(ik,ks);
    if(i<12&&!(mx<.05||(s.x==d.x&&abs(s.y-d.y)<.02*d.y&&!inner))){
    float near=d.y<=s.y?ik:ks;                                                // the front object owns the outline
    float idE=step(.5,abs(floor(s.x)-id))*step(.05,mn+mx*step(.05,near));
    float zE=smoothstep(.035,.07,abs(s.y-d.y)/max(.3,min(s.y,d.y)))*step(.05,mn), nE=inner?smoothstep(.62,.95,1.-dot(n,nrm(s.z)))*step(.05,mn):0.;
    e=max(e,max(idE,max(zE,nE))*(1.-max(min(s.w,d.w),0.)*.75)*(inner?1.:.92)); } i+=uStep; } while(i<12);
  vec3 o=mix(c.rgb,uInkCol,min(e,1.)*.96); gl_FragColor=vec4(pow(max(o,0.),vec3(1.35)),1.);
}`;

const WOB = /* glsl */`
precision highp float; precision highp sampler3D; varying vec2 v; uniform sampler3D uFbm;
void main(){ gl_FragColor=vec4(texture(uFbm,vec3(v*vec2(10.,5.6),.1)).r,texture(uFbm,vec3(v*vec2(10.,5.6),.6)).r,0.,1.); }`; // the pen's wobble never changes: drawn once, read once per pixel

const GRADE = /* glsl */`
precision highp float; varying vec2 v; uniform sampler2D tC,tH; uniform float uH,uN,uVig,uSat,uCon,uGrain,uFade,uTime,uSpeed,uAspect,uFlash; uniform vec3 uTint,uFlashCol; uniform vec2 uSpeedC;
${NOISE}
void main(){
  vec3 c=texture2D(tC,v).rgb/uN; if(uH>0.) c=(c+texture2D(tH,v).rgb/uH)*.5; c=pow(max(c,0.),vec3(1./1.35));
  vec2 p=(v-.5)*vec2(uAspect*.62,1.); float r=dot(p,p);
  c*=mix(1.,.0,clamp(smoothstep(.16,1.05,r)*uVig,0.,1.));
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=(c-.5)*uCon+.5; c*=uTint;
  if(uSpeed>0.){vec2 q=v-uSpeedC; q.x*=uAspect; float a=atan(q.y,q.x); float n=vnoise(vec3(a*38.,floor(uTime*24.),2.)); float ln=smoothstep(.66,.8,n)*smoothstep(.34,.75,length(q)+n*.12); c=mix(c,vec3(1.,.98,.92),ln*.55*uSpeed);}
  c+=(h13(vec3(gl_FragCoord.xy,7.))-.5)*uGrain;
  c=mix(c,uFlashCol,uFlash); gl_FragColor=vec4(c*(1.-uFade),1.);
}`;

export const SOFT = { aniso: 8 }; // lowered automatically on software renderers
export class ToonRenderer {
  constructor(canvas, w, h, { shadowSize = 2048 } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.autoClear = false; this.r.extensions.get('EXT_float_blend'); const di = this.r.getContext().getExtension('WEBGL_debug_renderer_info'); this.gpu = di ? this.r.getContext().getParameter(di.UNMASKED_RENDERER_WEBGL) : ''; if (/swiftshader|llvmpipe/i.test(this.gpu)) SOFT.aniso = 4;
    this.w = w; this.h = h; const F = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(w, h, { ...F, count: 2 });
    this.main.textures[1].type = THREE.FloatType; this.main.textures[1].minFilter = this.main.textures[1].magFilter = THREE.NearestFilter;
    this.cache = this.main.clone(); this.pj = new THREE.Matrix4();
    this.acc = new THREE.WebGLRenderTarget(w, h, { ...F, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.acc2 = this.acc.clone(); this.wob = new THREE.WebGLRenderTarget(w, h, { ...F, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.sm = new THREE.WebGLRenderTarget(shadowSize, shadowSize, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.dummy = new THREE.DataTexture(new Float32Array([1, 1, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); this.dummy.needsUpdate = true;
    G.uShadowTexel.value = 1 / shadowSize; this.sun = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
    this.cam0 = new THREE.Camera(); this.sc = s => { const x = new THREE.Scene(); x.add(s); return x; };
    this.ink = pass(INK, {
      tC: { value: this.main.textures[0] }, tD: { value: this.main.textures[1] }, uPx: { value: new THREE.Vector2(1 / w, 1 / h) },
      uS: { value: h / 1080 }, uWobble: { value: .8 }, uFbm: G.uFbm, tW: { value: this.wob.texture }, uStep: G.uStep, uInkMul: { value: 1 }, uRad: { value: 1 }, uDir: { value: Array.from({ length: 12 }, () => new THREE.Vector2()) }, uInkCol: { value: new THREE.Color('#1c1526') } },
      { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.grade = pass(GRADE, { tC: { value: this.acc.texture }, tH: { value: this.acc2.texture }, uH: { value: 0 }, uN: { value: 1 }, uVig: { value: .42 }, uSat: { value: 1.06 }, uCon: { value: 1.03 }, uGrain: { value: .014 },
      uFade: { value: 0 }, uTime: G.uTime, uSpeed: { value: 0 }, uSpeedC: { value: new THREE.Vector2(.5, .5) }, uAspect: { value: w / h }, uTint: { value: new THREE.Color(1, 1, 1) }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color('#fff') } });
    this.wobS = this.sc(pass(WOB, { uFbm: G.uFbm })); this.inkS = this.sc(this.ink); this.gradeS = this.sc(this.grade); this.shadowRange = 14;
  }
  look(L) { // apply a lighting preset
    G.uKey.value.set(L.key); G.uShade.value.set(L.shade); G.uAmbTop.value.set(L.ambTop); G.uAmbBot.value.set(L.ambBot); G.uFog.value.set(L.fog);
    G.uFogRange.value.set(...L.fogRange); G.uSun.value.set(...L.sun).normalize(); const g = this.grade.material.uniforms;
    g.uVig.value = L.vig ?? .42; g.uSat.value = L.sat ?? 1.06; g.uCon.value = L.con ?? 1.03; g.uTint.value.set(L.tint ?? '#ffffff'); this.bg = new THREE.Color(L.fog);
  }
  shadowPass(scene, focus) {
    const R = this.shadowRange, s = this.sun, d = G.uSun.value; Object.assign(s, { left: -R, right: R, top: R, bottom: -R, near: .1, far: 160 }); s.updateProjectionMatrix();
    s.up.set(Math.abs(d.y) > .98 ? 1 : 0, Math.abs(d.y) > .98 ? 0 : 1, 0); s.position.copy(focus).addScaledVector(d, 80); s.lookAt(focus); s.updateMatrixWorld();
    const t = 2 * R * G.uShadowTexel.value, inv = s.matrixWorldInverse, p = new THREE.Vector3().copy(focus).applyMatrix4(inv); // snap to texels: no shimmering
    s.translateX(-(p.x % t)); s.translateY(-(p.y % t)); s.updateMatrixWorld();
    G.uShadowMat.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse);
    const hid = []; scene.traverseVisible(o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.isMesh && (!m.userData.toon || !m.userData.cast || o.userData.noShadow)) hid.push(o); });
    hid.forEach(o => o.visible = false); G.uPass.value = 1; G.uShadowMap.value = this.dummy;
    this.r.setRenderTarget(this.sm); this.r.setClearColor(0xffffff, 1); this.r.clear(); this.r.render(scene, s);
    hid.forEach(o => o.visible = true); G.uPass.value = 0; G.uShadowMap.value = this.sm.texture;
  }
  /** keep = the previous frame's samples count as half of this one (almost still pictures only) */
  begin(keep = false) { if (!this.wobOk && G.uFbm.value) { this.r.setRenderTarget(this.wob); this.r.render(this.wobS, this.cam0); this.wobOk = true; } const pn = this.n, t = this.acc; this.acc = this.acc2; this.acc2 = t; const u = this.grade.material.uniforms; u.tC.value = this.acc.texture; u.tH.value = this.acc2.texture; u.uH.value = keep ? pn : 0; this.n = 0; this.r.setRenderTarget(this.acc); this.r.setClearColor(0, 0); this.r.clear(); }
  /** Shade every opaque surface once, at the middle of the shutter. The sub-frames only carry these colours to where each surface moved (vPrev). live(o) = true keeps full shading in every sub-frame. */
  shade(scene, cam, focus, all = false) {
    this.shadowPass(scene, focus); const glass = [], L = this.list = []; scene.traverseVisible(o => { if (!o.isMesh) return; const m = o.material; if (!Array.isArray(m) && m.transparent) glass.push(o); else L.push(o); });
    this.r.setRenderTarget(this.cache); this.r.setClearColor(this.bg ?? 0x888888, 0); this.r.clear(); G.uCacheC.value = G.uCacheD.value = this.dummy; glass.forEach(o => o.visible = false); this.r.render(scene, cam); glass.forEach(o => o.visible = true);
    this.vc = cam.matrixWorldInverse.clone(); const bones = new Set();
    for (const o of L) { const d = o.userData; if (!d.pm) { d.pm = new THREE.Matrix4(); d.full = o.material; d.lite = Array.isArray(o.material) ? o.material.map(m => m.userData.lite) : o.material.userData.lite; o.onBeforeRender = (r, sc, cm, g, m) => { const u = m.uniforms; if (!u?.uPM) return; u.uPM.value = d.pm; u.uPBone.value = o.skeleton?.prev ?? this.dummy; m.uniformsNeedUpdate = true; }; }
      d.full = o.material; d.pm.copy(o.matrixWorld); d.live = all || !d.lite || (o.isInstancedMesh ? d.moves : !!d.full.userData?.live); const k = o.skeleton; if (k && !bones.has(k)) { bones.add(k); const t = k.boneTexture; if (!t) { d.live = true; continue; } k.prev ??= new THREE.DataTexture(new Float32Array(t.image.data.length), t.image.width, t.image.height, THREE.RGBAFormat, THREE.FloatType); k.prev.image.data.set(t.image.data); k.prev.needsUpdate = true; } }
  }
  sub(scene, cam, jx = 0, jy = 0, q = this.n) {
    cam.setViewOffset(this.w, this.h, jx, jy, this.w, this.h); cam.updateMatrixWorld(); G.uCacheC.value = this.cache.textures[0]; G.uCacheD.value = this.cache.textures[1]; G.uCacheVP.value.multiplyMatrices(cam.projectionMatrix, this.vc);
    for (const o of this.list) if (!o.userData.live) o.material = o.userData.lite;
    this.r.setRenderTarget(this.main); this.r.setClearColor(this.bg ?? 0x888888, 0); this.r.clear(); this.r.render(scene, cam);
    for (const o of this.list) o.material = o.userData.full;
    const iu = this.ink.material.uniforms; iu.uDir.value.forEach((d, i) => { const a = i < 4 ? i * Math.PI / 2 + q * .4854 : i * Math.PI / 4 + .39 + q * .4854; d.set(Math.cos(a), Math.sin(a)); }); iu.uRad.value = .80 + .45 * ((q * .618 + .3) % 1); // rotate and breathe the kernel: soft line edges after averaging
    this.r.setRenderTarget(this.acc); this.r.render(this.inkS, this.cam0); this.n++; cam.clearViewOffset();
  }
  end() { this.grade.material.uniforms.uN.value = this.n; this.r.setRenderTarget(null); this.r.render(this.gradeS, this.cam0); }
}

export const LOOKS = {
  day:    { sun: [.62, .72, .52],  key: '#fffef4', shade: '#a3a2bd', ambTop: '#ffffff', ambBot: '#dcd6e2', fog: '#e8e4da', fogRange: [70, 300], vig: .40, sky: ['#6fb7e2', '#dcebf0', '#f3ead6'], cloud: '#ffffff' },
  morning:{ sun: [.66, .60, .50],   key: '#fffbea', shade: '#a9a3b6', ambTop: '#ffffff', ambBot: '#ddd3da', fog: '#eee0c8', fogRange: [60, 260], vig: .42, sky: ['#b9b4b8', '#e6dac8', '#f2dfb4'], cloud: '#cdb9c0' },
  sunset: { sun: [-.75, .32, .3], key: '#ffe2c4', shade: '#8b7fae', ambTop: '#f4e4f0', ambBot: '#cdbcd8', fog: '#e9b48e', fogRange: [50, 240], vig: .45, sky: ['#7a4fa6', '#d98fa0', '#ffc169'], cloud: '#f5b9a6' },
  dusk:   { sun: [.5, .7, .45],   key: '#c9c6ee', shade: '#6f6ca6', ambTop: '#e6e2ff', ambBot: '#b7b0dc', fog: '#8a78b4', fogRange: [50, 230], vig: .50, sky: ['#4a3a78', '#8a4f96', '#f29a62'], cloud: '#3d2f63' },
  night:  { sun: [.4, .8, .4],    key: '#a9b2e4', shade: '#585c98', ambTop: '#dfe3ff', ambBot: '#a3a5d4', fog: '#2c3568', fogRange: [40, 220], vig: .55, sky: ['#10163f', '#1f2b69', '#35437f'], cloud: '#1b2454' },
  indoor: { sun: [.35, .85, .5],  key: '#fffaf0', shade: '#a3a2bb', ambTop: '#ffffff', ambBot: '#d9d3de', fog: '#dcdde4', fogRange: [60, 240], vig: .46, sky: ['#9cc4dc', '#dcebf0', '#f3ead6'], cloud: '#ffffff' },
  warm:   { sun: [-.4, .8, .5],   key: '#ffe9c8', shade: '#94809a', ambTop: '#fff2e2', ambBot: '#cfb9c4', fog: '#5b4660', fogRange: [40, 200], vig: .55, sky: ['#10163f', '#1f2b69', '#35437f'], cloud: '#1b2454' },
  storm:  { sun: [.3, .85, .4],   key: '#c4d2d4', shade: '#6d7f90', ambTop: '#eef6f6', ambBot: '#b2c0c6', fog: '#5f7680', fogRange: [30, 150], vig: .55, sky: ['#2c3f4e', '#4b6470', '#7d9298'], cloud: '#263642' },
};

/** nesneyi yerel bir dikdörtgenin dışında çizme (dev ekran): M = dünya→ekran dönüşümü */
export function clipTo(root, M, hw, hh) { root.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.uniforms && m.userData.toon) { m.uniforms.uClipM = { value: M }; m.uniforms.uClipE = { value: new THREE.Vector2(hw, hh) }; for (const q of [m, m.userData.lite]) if (q) { q.uniforms.uClipM = m.uniforms.uClipM; q.uniforms.uClipE = m.uniforms.uClipE; q.defines = { ...q.defines, CLIP: 1 }; q.needsUpdate = true; } } }); }

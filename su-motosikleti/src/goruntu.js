import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
import { gokKur, GUNES, suKur } from './su.js';

export function goruntuKur(yer) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, stencil: false, powerPreference: 'high-performance' });
  yer.prepend(renderer.domElement);
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(62, 1, 0.3, 3000), gok = gokKur(), su = suKur();
  // Gökyüzünün kendisi yansıma haritası olur: gövdeler sahneyle aynı ışıkta parlar.
  const pm = new THREE.PMREMGenerator(renderer), ks = new THREE.Scene(); ks.add(gok); sahne.environment = pm.fromScene(ks, 0, 1, 3000).texture; sahne.environmentIntensity = 0.55; pm.dispose();
  sahne.add(gok, su, new THREE.HemisphereLight(0xcfeaff, 0x2a8f96, 1.1)); const g = new THREE.DirectionalLight(0xffdcae, 3.1); g.position.copy(GUNES).multiplyScalar(100); sahne.add(g);
  sahne.fog = new THREE.Fog(0xe2dcc8, 220, 1500);

  const zincir = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  zincir.addPass(new RenderPass(sahne, kamera));
  zincir.addPass(new EffectPass(kamera, new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.05, luminanceSmoothing: 0.2, intensity: 0.75 }), new SMAAEffect(), new VignetteEffect({ darkness: 0.32, offset: 0.3 }), new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));

  // Telefon yavaşsa önce çözünürlük, en sonda efekt zinciri düşer.
  const dokunmatik = matchMedia('(pointer: coarse)').matches, KADEME = [dokunmatik ? 1.6 : 2, 1.3, 1, 0.8, 0.7]; let kademe = 0, ort = 16, bekle = 3;
  const boyutla = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, KADEME[kademe])); zincir.setSize(innerWidth, innerHeight);
    kamera.aspect = innerWidth / innerHeight; boyutla.dik = kamera.aspect < 0.8; kamera.updateProjectionMatrix(); boyutla.olay?.(renderer.domElement.height);
  };
  addEventListener('resize', boyutla);
  return {
    renderer, sahne, kamera, boyutla, get kademe() { return kademe; },
    ciz(dt, ham) {
      gok.position.copy(kamera.position); su.position.set(Math.round(kamera.position.x / 0.8) * 0.8, 0, Math.round(kamera.position.z / 0.8) * 0.8);
      const sade = kademe === KADEME.length - 1; renderer.toneMapping = sade ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
      sade ? renderer.render(sahne, kamera) : zincir.render(dt);
      if (ham < 0.25) { ort += (ham * 1000 - ort) * 0.04; bekle -= ham; if (bekle < 0 && ort > 24 && kademe < KADEME.length - 1) { kademe++; ort = 17; bekle = 2.5; boyutla(); } }
    },
  };
}

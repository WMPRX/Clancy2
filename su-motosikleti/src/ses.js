import { ZZFX, zzfx } from 'zzfx';

const son = {}; let motor, kapali = false;
const cal = (ad, s, ara = 80) => (g = 1) => { const t = performance.now(); if (kapali || t - (son[ad] ?? -1e9) < ara) return; son[ad] = t; zzfx(...[(s[0] ?? 1) * g, ...s.slice(1)]); };
export const ses = {
  sayim: cal('sayim', [1, 0, 440, .01, .08, .12, 1, 1.2]), basla: cal('basla', [1.3, 0, 880, .01, .25, .35, 1, 1.2]),
  halka: cal('halka', [.9, 0, 620, .02, .08, .25, 0, 1.4, 0, 0, 310, .06]), samandira: cal('samandira', [1.2, .05, 120, .01, .02, .18, 1, 2, -4, 0, 0, 0, 0, 3], 250),
  inis: cal('inis', [1, .1, 70, .01, .05, .4, 4, .6, 0, 0, 0, 0, 0, 9], 250), tur: cal('tur', [1, 0, 523, .02, .2, .3, 1, 1.4, 0, 0, 262, .1]), bitis: cal('bitis', [1.2, 0, 392, .04, .5, .7, 1, 1.4, 0, 0, 196, .14, .14]), tik: cal('tik', [.5, 0, 700, 0, .02, .04, 1]),
};
/** İlk dokunuşta çağrılır; tarayıcılar sesi o zamana kadar kapalı tutar. */
export function sesAc() {
  const c = ZZFX.audioContext; c.resume(); if (motor) return;
  const cikis = c.createGain(), suz = c.createBiquadFilter(), kazanc = c.createGain(); suz.type = 'lowpass'; suz.Q.value = 3; cikis.gain.value = 0; cikis.connect(c.destination); suz.connect(kazanc).connect(cikis);
  const osc = [['sawtooth', 1, .5], ['square', .5, .32], ['sawtooth', 1.503, .2]].map(([t, k, g]) => { const o = c.createOscillator(), G = c.createGain(); o.type = t; G.gain.value = g; o.connect(G).connect(suz); o.start(); return [o, k]; });
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const g = c.createBufferSource(), gs = c.createBiquadFilter(), gk = c.createGain(); g.buffer = b; g.loop = true; gs.type = 'bandpass'; gs.Q.value = .5; g.connect(gs).connect(gk).connect(cikis); g.start();
  motor = { c, cikis, suz, kazanc, osc, gs, gk };
}
export function motorSesi(hiz, turbo, temas, acik) {
  if (!motor) return; const t = motor.c.currentTime, y = (p, v, s = .08) => p.setTargetAtTime(v, t, s), h = Math.max(0, hiz) / 30, f = 48 + h * 92 + (temas ? 0 : 45) + (turbo ? 26 : 0);
  y(motor.cikis.gain, acik && !kapali ? 1 : 0); for (const [o, k] of motor.osc) y(o.frequency, f * k); y(motor.suz.frequency, 260 + h * 900 + (turbo ? 700 : 0)); y(motor.kazanc.gain, .05 + h * .035); y(motor.gs.frequency, 500 + h * 1300); y(motor.gk.gain, temas ? h * .1 : .015);
}
export const sesiKapat = (k) => { kapali = k; ZZFX.volume = k ? 0 : .3; };

import RAPIER from '@dimforge/rapier3d-compat';
import { AYAR } from './ayar.js';
import { dalga } from './dalga.js';
import * as pist from './pist.js';

export const ADIM = 1 / 60;
const { UZUNLUK, P, mod, BIRIM } = pist;
const sinir = (x, a, b) => Math.min(b, Math.max(a, x));
const aci = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Yarışın tamamı: fizik, sürüş, yapay zekâ, sıralama. Çizim bilmez, bu yüzden ekransız da denenebilir. */
export async function yarisKur(olay) {
  await RAPIER.init();
  const dunya = new RAPIER.World({ x: 0, y: 0, z: 0 }); // yerçekimi suyun kaldırmasıyla birlikte aşağıda uygulanır
  dunya.timestep = ADIM;
  for (const a of pist.ADALAR) dunya.createCollider(RAPIER.ColliderDesc.cylinder(15, a.r + 0.5).setTranslation(a.x, 0, a.z).setFriction(0));
  for (const r of pist.RAMPALAR) {
    const b = r.boy / 2, e = r.en / 2; // kama: giriş ucu suyun altında
    const uc = new Float32Array([-e, -0.6, b, e, -0.6, b, -e, r.yuk, -b, e, r.yuk, -b, -e, -0.6, -b, e, -0.6, -b]);
    dunya.createCollider(RAPIER.ColliderDesc.convexHull(uc).setTranslation(r.x, 0, r.z).setRotation({ x: 0, y: Math.sin(r.yaw / 2), z: 0, w: Math.cos(r.yaw / 2) }).setFriction(0).setRestitution(0).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Min));
  }

  const S = { t: 0, sure: 0, durum: 'bekle', sayac: 0, guc: 1, yarisci: [], bitenler: 0 };
  for (let i = 0; i <= AYAR.rakip; i++) {
    const govde = dunya.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setCanSleep(false).enabledRotations(false, true, false).setAngularDamping(0));
    dunya.createCollider(RAPIER.ColliderDesc.capsule(0.95, 0.55).setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }).setMass(1).setFriction(0).setRestitution(0.35), govde);
    S.yarisci.push({ no: i, ben: i === 0, govde });
  }

  function konumla(y, x, z, yaw) {
    const h = dalga(x, z, S.t) + 0.1;
    y.govde.setTranslation({ x, y: h, z }, true); y.govde.setLinvel({ x: 0, y: 0, z: 0 }, true); y.govde.setAngvel({ x: 0, y: 0, z: 0 }, true);
    y.govde.setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }, true);
    Object.assign(y, { x, y: h, z, yaw, ox: x, oy: h, oz: z, oyaw: yaw, vx: 0, vy: 0, vz: 0, ileri: 0, yanHiz: 0, h, hava: 0, suda: true, donus: 0, takili: 0 });
  }
  S.hazirla = (guc) => {
    Object.assign(S, { sure: 0, durum: 'bekle', guc, bitenler: 0 });
    for (const y of S.yarisci) {
      const kutu = y.ben ? AYAR.rakip : y.no - 1; // oyuncu en arkadan başlar
      const m = -8 - Math.floor(kutu / 2) * 8 - (kutu % 2) * 4, k = pist.yer(m, kutu % 2 ? 4.5 : -4.5);
      Object.assign(y, { sira: mod(Math.round(m / BIRIM)), yol: m, enYol: m, yan: 0, turbo: 0.35, turboda: false, bitis: 0, turBas: 0, enIyi: 0, ters: 0, disarida: false, carpBekle: 0, serit: ((y.no * 37) % 5) * 3.4 - 6.8, hedefSerit: 0, huy: 0.965 + ((y.no * 53) % 7) * 0.011, girdi: { yon: 0, turbo: false, drift: false } });
      konumla(y, k.x, k.z, k.yaw);
    }
    for (const h of pist.HALKALAR) h.bekle = 0;
    sirala();
  };
  S.basla = () => { S.durum = 'sayim'; S.sayac = 3.6; S.sonSayi = 4; };

  function pilot(y) { // rakipler ve yarışı bitiren oyuncu aynı kumandayı kullanır
    const bak = 9 + y.ileri * 0.62, on = P[mod(y.sira + Math.round(bak / BIRIM))], uzak = P[mod(y.sira + Math.round((bak * 2.1) / BIRIM))];
    if (Math.random() < 0.006) y.serit = (Math.random() * 2 - 1) * 9;
    let serit = sinir(y.serit * 0.6 + uzak.egrilik * 330, -10, 10); // viraja içten gir
    for (const d of S.yarisci) if (d !== y) { // önündekinin arkasında kalma
      const ara = d.yol - y.yol; if (ara > 0 && ara < 12 && Math.abs(d.yan - y.yan) < 2.6) serit += d.yan > y.yan ? -5 : 5;
    }
    y.hedefSerit += (sinir(serit, -11, 11) - y.hedefSerit) * 0.05;
    const hx = on.x + on.sx * y.hedefSerit - y.x, hz = on.z + on.sz * y.hedefSerit - y.z;
    const fark = aci(Math.atan2(-hx, -hz) - y.yaw);
    y.girdi.yon = sinir(-fark * 2.6, -1, 1);
    y.girdi.drift = Math.abs(fark) > 0.62 && y.ileri > 20;
    y.girdi.turbo = y.turbo > (y.turboda ? 0.05 : 0.7) && Math.abs(uzak.egrilik) < 0.011 && Math.abs(fark) < 0.2;
  }

  function sur(y) {
    const g = y.govde, k = g.translation(), v = g.linvel(), q = g.rotation(), dt = ADIM;
    y.ox = y.x; y.oy = y.y; y.oz = y.z; y.oyaw = y.yaw;
    y.x = k.x; y.y = k.y; y.z = k.z; y.yaw = 2 * Math.atan2(q.y, q.w);
    const fx = -Math.sin(y.yaw), fz = -Math.cos(y.yaw), rx = -fz, rz = fx;
    let vf = v.x * fx + v.z * fz, vr = v.x * rx + v.z * rz, vy = v.y;
    const h = dalga(y.x, y.z, S.t), yuzey = (h - y.h) / dt; y.h = h;
    const bat = h + 0.35 - y.y, rampada = pist.RAMPALAR.some((r) => { const dx = y.x - r.x, dz = y.z - r.z, c = Math.cos(r.yaw), s = Math.sin(r.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < r.en / 2 + 0.6 && Math.abs(lz) < r.boy / 2 + 1; });
    const suda = bat > -0.3, temas = suda || rampada;

    vy -= AYAR.yerCekimi * dt;
    if (bat > 0) vy += (Math.min(bat, 1.2) * 62 - (vy - sinir(yuzey, -7, 7)) * (vy < yuzey ? 7 : 3.2)) * dt;

    if (temas && y.hava > 0) { if (y.hava > 0.45) { y.turbo = Math.min(1, y.turbo + y.hava * AYAR.ucusDoldur); olay('inis', y, y.hava); } y.hava = 0; }
    if (!temas) y.hava += dt;

    const e = y.girdi, yaris = S.durum === 'yaris';
    y.turboda = yaris && e.turbo && y.turbo > 0 && (y.turboda || y.turbo > 0.08);
    if (y.turboda) y.turbo = Math.max(0, y.turbo - AYAR.turboHarca * dt);
    const kayma = Math.abs(vr);
    y.driftte = yaris && e.drift && temas && vf > 9 && Math.abs(e.yon) > 0.25;
    if (y.driftte) y.turbo = Math.min(1, y.turbo + AYAR.driftDoldur * dt * (0.4 + kayma / 9));
    if (temas) {
      let carpan = 1;
      if (!y.ben) { const ben = S.yarisci[0], ara = ben.yol - y.yol; carpan = S.guc * y.huy * (1 + sinir(ara / 900, -0.07, 0.07)); } // hafif lastik bağ
      if (Math.abs(y.yan) > AYAR.pistYari + 5) carpan *= 0.72;
      const tavan = (y.turboda ? AYAR.turboHiz : AYAR.hiz) * carpan * (e.drift ? 0.8 : 1), gaz = yaris ? 1 : 0;
      vf += gaz ? (vf < tavan ? AYAR.ivme * (y.turboda ? 1.7 : 1) * (1 - Math.max(vf, 0) / tavan) + 1.2 : -(vf - tavan) * 0.9) * dt : -vf * 1.6 * dt;
      const once = Math.abs(vr); vr *= Math.exp(-(y.driftte ? 1.15 : 3.3) * dt); vf += (once - Math.abs(vr)) * 0.45;
    }
    const donus = -e.yon * AYAR.donus * (y.driftte ? 1.5 : 1) * sinir(vf / 11, 0.25, 1) * (temas ? 1 : 0.35) * (yaris ? 1 : 0);
    y.donus += (donus - y.donus) * (1 - Math.exp(-9 * dt));
    g.setAngvel({ x: 0, y: y.donus, z: 0 }, true);
    g.setLinvel({ x: fx * vf + rx * vr, y: vy, z: fz * vf + rz * vr }, true);
    Object.assign(y, { ileri: vf, yanHiz: vr, vx: v.x, vy, vz: v.z, suda, temas });

    const iz = pist.izle(y.sira, y.x, y.z); y.sira = iz.sira; y.yol += iz.fark; y.yan = iz.yan;
    if (!yaris) return;
    y.disarida = Math.abs(y.yan) > AYAR.pistYari + 5;
    y.ters = P[y.sira].tx * fx + P[y.sira].tz * fz < -0.35 ? y.ters + dt : 0;
    y.takili = Math.abs(vf) < 3 && S.sure > 4 ? y.takili + dt : 0;
    if (Math.abs(y.yan) > 62 || y.takili > 2.5) { const d = pist.yer(y.sira * BIRIM, sinir(y.yan, -6, 6)); konumla(y, d.x, d.z, d.yaw); olay('kurtar', y); return; }

    y.carpBekle -= dt;
    for (const s of pist.SAMANDIRALAR) if (y.carpBekle < 0 && Math.abs(s.x - y.x) < 1.5 && Math.abs(s.z - y.z) < 1.5 && y.y < h + 1.8) { s.egim = 1; y.carpBekle = 0.6; g.setLinvel({ x: v.x * 0.72, y: vy, z: v.z * 0.72 }, true); olay('samandira', y); }
    for (const a of pist.HALKALAR) if (a.bekle <= 0 && Math.hypot(a.x - y.x, a.z - y.z) < 2.6 && y.y < h + 3) { a.bekle = 6; y.turbo = Math.min(1, y.turbo + AYAR.halkaDoldur); olay('halka', y); }

    const tur = Math.floor(y.yol / UZUNLUK), onceki = Math.floor(y.enYol / UZUNLUK);
    if (y.yol > y.enYol) y.enYol = y.yol;
    if (tur > onceki && !y.bitis) {
      if (tur > 0) { const s = S.sure - y.turBas; y.enIyi = y.enIyi ? Math.min(y.enIyi, s) : s; }
      y.turBas = S.sure;
      if (tur >= AYAR.tur) { y.bitis = S.sure; y.derece = ++S.bitenler; olay('bitti', y); } else if (tur > 0) olay('tur', y, tur + 1);
    }
  }
  function sirala() {
    S.siralama = [...S.yarisci].sort((a, b) => (a.bitis && b.bitis ? a.bitis - b.bitis : a.bitis ? -1 : b.bitis ? 1 : b.yol - a.yol));
    S.siralama.forEach((y, i) => { y.derece = i + 1; });
  }

  S.adim = (girdi, otopilot) => {
    S.t += ADIM;
    if (S.durum === 'sayim') { S.sayac -= ADIM; const n = Math.ceil(S.sayac); if (n !== S.sonSayi && n <= 3) { S.sonSayi = n; olay('sayim', null, n); if (n <= 0) S.durum = 'yaris'; } }
    if (S.durum === 'yaris') S.sure += ADIM;
    for (const a of pist.HALKALAR) a.bekle = Math.max(0, (a.bekle || 0) - ADIM);
    for (const y of S.yarisci) { if (y.ben && !y.bitis && !otopilot) Object.assign(y.girdi, girdi); else pilot(y); sur(y); }
    dunya.step();
    sirala();
  };
  /** Yarışı bitirmeyenlerin süresini kalan yola göre kestirir. */
  S.sonuc = () => S.siralama.map((y) => ({ no: y.no, ben: y.ben, sure: y.bitis || S.sure + (AYAR.tur * UZUNLUK - y.yol) / Math.max(20, y.yol / Math.max(1, S.sure)), kesin: !!y.bitis, enIyi: y.enIyi }));
  return S;
}

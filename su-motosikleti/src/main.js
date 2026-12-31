import * as THREE from 'three';
import { AYAR, RAKIPLER, RENKLER, ZORLUK } from './ayar.js';
import { dalga } from './dalga.js';
import { dunyaKur } from './dunya.js';
import { izKur, sprayKur } from './efekt.js';
import { girdiKur } from './girdi.js';
import { goruntuKur } from './goruntu.js';
import { motorKur } from './motor.js';
import * as pist from './pist.js';
import { motorSesi, ses, sesAc, sesiKapat } from './ses.js';
import { ortak } from './su.js';
import { ADIM, yarisKur } from './yaris.js';

const $ = (id) => document.getElementById(id), kisik = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), aci = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const saat = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`.replace('.', ',');
const kayit = { oku(a, v) { try { return JSON.parse(localStorage.getItem('dalga-' + a)) ?? v; } catch { return v; } }, yaz(a, v) { try { localStorage.setItem('dalga-' + a, JSON.stringify(v)); } catch { /* gizli pencere */ } } };
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

let ekran = 'menu', sarsinti = 0, otopilot = false, zorluk = kayit.oku('zorluk', 'orta'), renk = kayit.oku('renk', 0);
const G = goruntuKur($('oyun')), { sahne, kamera } = G;
const guncelleDunya = dunyaKur(sahne), sprey = sprayKur(sahne);
G.boyutla.olay = (h) => sprey.boyut(h * 0.8); G.boyutla();
const oku = girdiKur({ bolge: $('kol'), turbo: $('turbo'), drift: $('drift') });

const S = await yarisKur((tur, y, d) => {
  if (tur === 'sayim') { $('buyuk').textContent = d > 0 ? d : 'Bas gaza!'; canlandir($('buyuk')); d > 0 ? ses.sayim() : ses.basla(); return; }
  if (tur === 'inis') { patlat(y, Math.min(110, 40 + d * 50)); if (y.ben && !y.bitis) { sarsinti = Math.min(0.5, d * 0.4); ses.inis(Math.min(1, d)); if (d > 0.8) bildir(`Uçuş ${d.toFixed(1).replace('.', ',')} sn`); navigator.vibrate?.(25); } }
  if (!y?.ben || otopilot && tur !== 'bitti') return;
  if (tur === 'halka') { ses.halka(); bildir('Turbo doldu'.replace('doldu', y.turbo > 0.99 ? 'tam dolu' : '+30')); }
  if (tur === 'samandira') { ses.samandira(); sarsinti = 0.35; navigator.vibrate?.(40); }
  if (tur === 'kurtar') bildir('Piste geri alındın');
  if (tur === 'tur') { ses.tur(); bildir(d === AYAR.tur ? 'Son tur!' : `${d}. tur`); }
  if (tur === 'bitti') { ses.bitis(); setTimeout(sonuc, 1600); $('buyuk').textContent = `${y.derece}. sıra`; canlandir($('buyuk')); }
});

const motorlar = [], izler = S.yarisci.map(() => izKur(sahne, ortak.uGurultu)), golge = S.yarisci.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2).scale(0.8, 1, 1.9), new THREE.MeshBasicMaterial({ color: 0x00202e, transparent: true, opacity: 0.4, depthWrite: false })); m.renderOrder = 2; sahne.add(m); return m; });
function motorTak(i, r) { if (motorlar[i]) { sahne.remove(motorlar[i].grup); motorlar[i].at(); } motorlar[i] = { ...motorKur(r), pitch: 0, roll: 0, yat: 0 }; sahne.add(motorlar[i].grup); }
RAKIPLER.forEach((r, i) => motorTak(i + 1, r)); motorTak(0, RENKLER[renk]);

function patlat(y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, h = 2 + Math.random() * 4; sprey.at(y.x, y.h + 0.1, y.z, y.vx * 0.5 + Math.cos(a) * h, 2 + Math.random() * 5, y.vz * 0.5 + Math.sin(a) * h, 0.08 + Math.random() * 0.24, 0.9); } }
function canlandir(el) { el.classList.remove('gel'); void el.offsetWidth; el.classList.add('gel'); }
function bildir(m) { $('bildirim').textContent = m; canlandir($('bildirim')); }

// ---- Çizim: iki fizik adımı arası yumuşatılır
const goz = new THREE.Vector3(), bak = new THREE.Vector3(), kam = { yaw: 0, y: 0, mesafe: 8 }, k = {};
function yarisciCiz(y, i, a, dt) {
  const m = motorlar[i], g = m.grup, x = y.ox + (y.x - y.ox) * a, h = y.oy + (y.y - y.oy) * a, z = y.oz + (y.z - y.oz) * a, yaw = y.oyaw + aci(y.yaw - y.oyaw) * a, t = S.t;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), hiz = Math.max(0, y.ileri), on = dalga(x + fx * 1.5, z + fz * 1.5, t), ar = dalga(x - fx * 1.5, z - fz * 1.5, t), sa = dalga(x - fz, z + fx, t), so = dalga(x + fz, z - fx, t);
  const pitch = y.temas ? Math.atan2(on - ar, 3) * 0.8 + hiz * 0.0028 + (y.turboda ? 0.07 : 0) : THREE.MathUtils.clamp(y.vy * 0.045, -0.35, 0.4), yon = y.girdi.yon * Math.min(1, hiz / 12);
  m.pitch = kisik(m.pitch, pitch, y.temas ? 9 : 4, dt); m.roll = kisik(m.roll, Math.atan2(sa - so, 2) * 0.6 - yon * (y.driftte ? 0.62 : 0.42), 7, dt); m.yat = kisik(m.yat, yon, 8, dt);
  g.position.set(x, h - 0.12, z); g.rotation.set(m.pitch, yaw + (y.driftte ? -yon * 0.22 : 0), m.roll); m.surucu.rotation.z = -m.yat * 0.28; m.surucu.position.set(m.yat * 0.16, y.turboda ? -0.05 : 0, y.turboda ? -0.06 : 0);
  izler[i].guncelle(x - fx * 1.3, z - fz * 1.3, yaw, y.temas, hiz, dt, t);
  const yy = dalga(x, z, t), hv = h - yy; golge[i].visible = hv > 0.7; golge[i].position.set(x, yy + 0.08, z); golge[i].rotation.y = yaw; golge[i].material.opacity = THREE.MathUtils.clamp(0.5 - hv * 0.05, 0.12, 0.42);
  if (y.temas && hiz > 7 && (y.ben || (x - kamera.position.x) ** 2 + (z - kamera.position.z) ** 2 < 4900)) { // kıç jeti ve yan serpinti
    const adet = (y.ben ? 230 : 60) * dt * Math.min(1.6, hiz / 22) * (y.turboda ? 1.7 : 1), n = Math.floor(adet + Math.random()), d = () => Math.random() - 0.5;
    for (let j = 0; j < n; j++) { if (Math.random() < 0.45) sprey.at(x - fx * 1.7 + d() * 0.3, h, z - fz * 1.7 + d() * 0.3, y.vx * 0.35 + d() * 2, 2.6 + Math.random() * (y.turboda ? 5 : 3), y.vz * 0.35 + d() * 2, 0.07 + Math.random() * 0.15, 0.75); else { const s = (Math.random() < 0.5 + yon * 0.4 ? 1 : -1), g2 = 2 + Math.random() * 3 + Math.abs(y.yanHiz) * 0.4; sprey.at(x + fx * 0.5 - fz * s * 0.6, yy + 0.1, z + fz * 0.5 + fx * s * 0.6, y.vx * 0.6 - fz * s * g2, 1.2 + Math.random() * 2.2, y.vz * 0.6 + fx * s * g2, 0.05 + Math.random() * 0.13, 0.65); } }
  }
  if (y.ben) Object.assign(k, { x, y: h, z, yaw });
}
function kameraCiz(dt) {
  const b = S.yarisci[0], dik = G.boyutla.dik; let fov = dik ? 74 : 60;
  if (ekran === 'menu') { const t = S.t * 0.13 + 2.6, r = dik ? 7.6 : 6.4; goz.set(k.x + Math.sin(t) * r, 0, k.z + Math.cos(t) * r); goz.y = Math.max(dalga(goz.x, goz.z, S.t) + 1, 1.9); bak.set(k.x, k.y + (dik ? -0.9 : 0.5), k.z); if (!dik) { bak.x += Math.cos(t) * 1.5; bak.z -= Math.sin(t) * 1.5; } kamera.position.copy(goz); }
  else {
    const vy = b.ileri > 6 ? Math.atan2(-b.vx, -b.vz) : k.yaw; kam.yaw += aci(k.yaw + aci(vy - k.yaw) * 0.45 - kam.yaw) * (1 - Math.exp(-5.5 * dt));
    kam.y = kisik(kam.y, k.y, 5, dt); kam.mesafe = kisik(kam.mesafe, (dik ? 8.6 : 6.9) + (b.turboda ? 1.3 : 0), 3, dt);
    goz.set(k.x + Math.sin(kam.yaw) * kam.mesafe, kam.y + (dik ? 3.7 : 3.4), k.z + Math.cos(kam.yaw) * kam.mesafe); goz.y = Math.max(goz.y, dalga(goz.x, goz.z, S.t) + 0.9); kamera.position.copy(goz);
    if (!azHareket) { sarsinti *= Math.exp(-6 * dt); kamera.position.x += (Math.random() - 0.5) * sarsinti; kamera.position.y += (Math.random() - 0.5) * sarsinti; fov += Math.max(0, b.ileri - 16) * 0.55; }
    bak.set(k.x - Math.sin(kam.yaw) * 7, kam.y + (dik ? 0.2 : 1), k.z - Math.cos(kam.yaw) * 7);
  }
  kamera.lookAt(bak); kamera.fov = kisik(kamera.fov, fov, 5, dt); kamera.updateProjectionMatrix();
}

// ---- Gösterge
const harita = $('harita'), hc = harita.getContext('2d'), xs = pist.P.map((p) => p.x), zs = pist.P.map((p) => p.z), HX = Math.min(...xs), HZ = Math.min(...zs), HO = 144 / Math.max(Math.max(...xs) - HX, Math.max(...zs) - HZ), hx = (x) => 10 + (x - HX) * HO, hz = (z) => 10 + (z - HZ) * HO;
harita.width = 20 + (Math.max(...xs) - HX) * HO; harita.height = 20 + (Math.max(...zs) - HZ) * HO; let haritaBekle = 0;
function gosterge(dt) {
  const b = S.yarisci[0], tur = Math.min(AYAR.tur, Math.max(1, Math.floor(b.enYol / pist.UZUNLUK) + 1)), yaz = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
  yaz('sira', String(b.derece)); yaz('tur', `Tur ${tur}/${AYAR.tur}`); yaz('sure', saat(b.bitis || S.sure)); yaz('hiz', String(Math.round(Math.max(0, b.ileri) * 3.6)));
  $('turbo').style.setProperty('--d', b.turbo.toFixed(3)); $('turbo').classList.toggle('hazir', b.turbo > 0.3);
  $('uyari').textContent = b.bitis || S.durum !== 'yaris' ? '' : b.ters > 0.9 ? 'Ters yöndesin' : b.disarida ? 'Şamandıraların içine dön' : '';
  if ((haritaBekle -= dt) > 0) return; haritaBekle = 0.1;
  hc.clearRect(0, 0, harita.width, harita.height); hc.beginPath(); pist.P.forEach((p, i) => (i ? hc.lineTo(hx(p.x), hz(p.z)) : hc.moveTo(hx(p.x), hz(p.z)))); hc.closePath(); hc.lineJoin = 'round'; hc.strokeStyle = 'rgba(6,40,52,.75)'; hc.lineWidth = 10; hc.stroke(); hc.strokeStyle = '#fff'; hc.lineWidth = 4; hc.stroke();
  for (let i = S.yarisci.length - 1; i >= 0; i--) { const y = S.yarisci[i]; hc.beginPath(); hc.arc(hx(y.x), hz(y.z), i ? 5 : 8, 0, 7); hc.fillStyle = '#' + (i ? RAKIPLER[i - 1] : RENKLER[renk]).govde.toString(16).padStart(6, '0'); hc.fill(); hc.lineWidth = i ? 1.5 : 3; hc.strokeStyle = i ? '#06303c' : '#fff'; hc.stroke(); }
}

// ---- Ekranlar
function goster(e) { ekran = e; document.body.dataset.ekran = e; const o = { menu: 'basla', dur: 'devam', sonuc: 'tekrar' }[e]; if (o && matchMedia('(pointer: fine)').matches) $(o).focus(); }
function basla() { sesAc(); otopilot = false; S.hazirla(ZORLUK[zorluk].guc); izler.forEach((i) => i.sil()); Object.assign(kam, { yaw: S.yarisci[0].yaw, y: S.yarisci[0].y }); $('uyari').textContent = $('buyuk').textContent = ''; $('bildirim').classList.remove('gel'); S.basla(); goster('yaris'); }
function menu() { S.hazirla(ZORLUK[zorluk].guc); izler.forEach((i) => i.sil()); goster('menu'); rekorYaz(); }
function sonuc() {
  if (ekran !== 'yaris') return; const r = S.sonuc(), i = r.findIndex((x) => x.ben), rekor = kayit.oku('rekor-' + zorluk, 0), yeni = !rekor || r[i].sure < rekor; if (yeni) kayit.yaz('rekor-' + zorluk, r[i].sure);
  $('sonucBaslik').textContent = i === 0 ? 'Kazandın' : `${i + 1}. oldun`; $('sonucAlt').textContent = `En iyi turun ${saat(r[i].enIyi)}. ${yeni ? 'Yeni rekor!' : `Rekorun ${saat(rekor)}.`}`;
  $('liste').replaceChildren(...r.map((x, n) => { const l = document.createElement('li'); l.className = x.ben ? 'ben' : ''; for (const m of [String(n + 1), x.ben ? 'Sen' : RAKIPLER[x.no - 1].ad, (x.kesin ? '' : '~') + saat(x.sure)]) l.append(Object.assign(document.createElement('span'), { textContent: m })); return l; })); goster('sonuc');
}
const rekorYaz = () => { const r = kayit.oku('rekor-' + zorluk, 0); $('rekor').textContent = r ? `${ZORLUK[zorluk].ad} rekorun ${saat(r)}` : `${AYAR.tur} tur, ${AYAR.rakip} rakip`; };
const secim = (kap, liste, simdi, sec) => { const ciz = (s) => [...kap.children].forEach((b, i) => b.setAttribute('aria-pressed', String(liste[i][0] === s))); kap.append(...liste.map(([id, ad, r]) => { const b = document.createElement('button'); b.type = 'button'; r == null ? (b.textContent = ad) : (b.style.setProperty('--r', '#' + r.toString(16).padStart(6, '0')), b.setAttribute('aria-label', ad)); b.addEventListener('click', () => { ses.tik(); sec(id); ciz(id); }); return b; })); ciz(simdi); };
secim($('zorluk'), Object.entries(ZORLUK).map(([i, z]) => [i, z.ad]), zorluk, (z) => { zorluk = z; kayit.yaz('zorluk', z); rekorYaz(); });
secim($('renk'), RENKLER.map((r, i) => [i, r.ad, r.govde]), renk, (r) => { renk = r; kayit.yaz('renk', r); motorTak(0, RENKLER[r]); });
let sessiz = kayit.oku('sessiz', false); const sesYaz = () => { sesiKapat(sessiz); for (const b of document.querySelectorAll('.sesDugme')) { b.setAttribute('aria-pressed', String(sessiz)); b.setAttribute('aria-label', sessiz ? 'Sesi aç' : 'Sesi kapat'); } }; sesYaz();
for (const b of document.querySelectorAll('.sesDugme')) b.addEventListener('click', () => { sessiz = !sessiz; kayit.yaz('sessiz', sessiz); sesYaz(); });
$('basla').addEventListener('click', basla); $('tekrar').addEventListener('click', basla); $('bastan').addEventListener('click', basla); for (const i of ['menuye', 'menuye2']) $(i).addEventListener('click', menu);
const duraklat = () => ekran === 'yaris' && !S.yarisci[0].bitis && goster('dur'); $('durdur').addEventListener('click', duraklat); $('devam').addEventListener('click', () => { sesAc(); goster('yaris'); });
addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') ekran === 'dur' ? goster('yaris') : duraklat(); }); document.addEventListener('visibilitychange', () => document.hidden && duraklat());

// ---- Döngü
let once = performance.now(), birikim = 0;
function kare(simdi) {
  requestAnimationFrame(kare); const ham = (simdi - once) / 1000, dt = Math.min(ham, 0.1); once = simdi;
  if (ekran !== 'dur') { birikim += dt; const g = oku(dt); while (birikim >= ADIM) { S.adim(g, otopilot || ekran === 'menu'); birikim -= ADIM; } }
  ciz(ekran === 'dur' ? 0 : dt, ham);
}
function ciz(dt, ham = 1) {
  ortak.uT.value = S.t; S.yarisci.forEach((y, i) => yarisciCiz(y, i, birikim / ADIM, dt)); sprey.guncelle(dt, S.t); kameraCiz(dt); guncelleDunya(S.t, dt, kamera); gosterge(dt);
  const b = S.yarisci[0]; motorSesi(b.ileri, b.turboda, b.temas, ekran === 'yaris'); G.ciz(dt, ham);
}
menu(); ciz(0.016); G.renderer.compile(sahne, kamera); $('yukleniyor').remove(); requestAnimationFrame((t) => { once = t; kare(t); });

if (import.meta.env.DEV || location.hash === '#test') window.__oyun = { S, G, basla, pilot: (v) => { otopilot = v; }, ekran: () => ekran, ilerlet(sn, girdi) { for (let i = 0; i < sn * 60; i++) { S.adim(girdi || {}, !girdi); if (i % 3 === 0) ciz_(0.05); } }, bilgi: () => G.renderer.info.render };
function ciz_(dt) { ortak.uT.value = S.t; S.yarisci.forEach((y, i) => yarisciCiz(y, i, 1, dt)); sprey.guncelle(dt, S.t); kameraCiz(dt); }

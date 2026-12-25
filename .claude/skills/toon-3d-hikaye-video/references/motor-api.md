# Motor başvurusu

## İçindekiler
1. Dosya akışı · 2. `script.json` · 3. `film.js` · 4. Sahne bağlamı `x` · 5. Kamera · 6. Karakter · 7. Set ve nesneler · 8. Efektler · 9. Kalabalık · 10. Işık · 11. Komutlar · 12. Hız · 13. Sorun giderme

## 1. Dosya akışı
```
script.json ──voice.mjs──► build/voice/*.wav+json ──timeline.mjs──► timeline.json ──► still / render / mix ──► video.mp4
film.js (görüntü) ───────────────────────────────────────────────────────┘
```
Zamanı `script.json` ve gerçek ses belirler; `film.js` yalnızca "t anında ne görünür" sorusuna cevap verir. Bu yüzden cümle değişince görüntü kendiliğinden yeniden oturur. Her kare bağımsız hesaplanır: `Math.random()`, `Date` ya da kareden kareye biriken durum kullanma, `x.rng(tohum)` kullan.

## 2. `script.json`
```jsonc
{ "title": "...", "lang": "tr", "fps": 60, "size": [1920, 1080],        // Shorts: [1080, 1920]
  "voice":  { "voice_id": "...", "model_id": "eleven_v4", "speed": 1.04, "settings": {} },
  "voices": { "mudur": { "voice_id": "..." } },
  "colors": { "yellow": ["iki","bin","lira*"], "red": ["bomba*"], "green": ["şans*"], "purple": ["gece"] },   // * = ön ek; anlam rengi
  "scenes": [ {
    "id": "acilis",            // film.js içindeki sahne adı (başka ad için "use")
    "look": "morning",         // ışık-gök ayarı
    "say": "Şehirde kıyamet kopuyor.",
    "tts": "...",              // yalnızca okunuş farklıysa (sayı, kısaltma)
    "voice": "mudur", "voiceFx": "telefon",
    "lead": 0.12, "gap": 0.38, "min": 1.5, "dur": 4,   // görüntü sözden önce; söz sonrası boşluk; en az süre; sabit süre (sözsüz sahne)
    "hud":   { "at": 0.05, "label": "PAZARTESİ", "value": "8:52", "unit": "", "color": "yellow" },   // yalnızca değişen alanları yaz; {"off":true} gizler
    "music": "ana",            // ya da { "at": -1.2, "to": "sus" }
    "sfx":   [ { "n": "boom", "w": "kıyamet", "at": 0.02, "v": 0.9, "pan": 0, "d": 3 } ],
    "caption": false           // bu sahnede altyazı yok
  } ] }
```
`at`: sahne içi saniye; **eksi değer sondan sayar**. `w` verilirse o sözcüğün söylendiği ana göre.

## 3. `film.js`
```js
export const look = 'morning';
export const cast = { kahraman: { hairStyle: 'mop', top: '#6d8a66', topType: 'cardigan' } };
export async function preload() {}                       // isteğe bağlı: GLB yükleme
export const scenes = {
  acilis(x) {                                            // bir kez: kur
    const s = x.add(x.street({ seed: 4 })), h = x.cast('kahraman');
    return t => {                                        // her alt karede: konumla
      s.userData.update(t); h.at(-1.3, 0, 0, .1).pose('mug', t).face('deadpan'); x.blinks(h);
      x.view({ at: [-1.3, 1.2, 0], d: 3, fov: 34 }, { at: [-1.3, 1.3, 0], d: 2, fov: 34 }, x.u, 'inOut');
    };
  } };
export function overlay(ctx2d, W, H, x, T) {}            // isteğe bağlı: bulanmayan 2B katman (şema, yazı kutusu)
```
`examples/sakin-adam/film.js` 10 sahnelik çalışan örnektir; yeni filme ondan başla.

## 4. Sahne bağlamı `x`
| Alan | Anlam |
|---|---|
| `x.t`, `x.u`, `x.d` | sahne saniyesi, 0-1 ilerleme, süre |
| `x.word('lira', n=0)` | sözcüğün sahne içi başlangıcı (küçük harfli ön ek araması) |
| `x.seg(a, b, eğri)` | a→b arasında 0-1. Eğriler: `lin in out inOut soft expo whip back bounce` |
| `x.pulse(a, süre)` | tek tepe 0→1→0 |
| `x.cut([[0, (u,t,d)=>…], [1.2, …]])` | sahne içi çekim listesi; bulanıklık kesmeyi aşmaz |
| `x.hold(t, .14)` | çarpmada donma. Güncellemenin **ilk satırı** olsun ve sonra `x.t` kullan |
| `x.shakeAt(t, güç, sönüm)` | kamera sarsıntısı (.03 hafif, .16 büyük) |
| `x.blinks(h, tohum)`, `x.talk(h)` | göz kırpma, sese kilitli ağız |
| `x.add(...)`, `x.put(nesne, x,y,z, ry, ölçek)` | sahneye ekle / yerleştir |
| `x.look('indoor', {noSky:true, sun:[…]})` | ışığı sahne içinde değiştir |
| `x.lamp(i, [x,y,z], renk, yarıçap)` | 6 adede kadar nokta ışık |
| `x.st` | bu kare için: `shake hand speed speedC flash fade iris irisC focus range motion ink` |

`st.range`: gölge alanı yarıçapı (yakın plan 6-9, sokak 14, kalabalık 30+; küçük değer daha keskin). `st.focus`: gölge merkezi. `st.motion`: piksel cinsinden hız ipucu; karakter ve kamera hızı kendiliğinden ölçülür, yalnızca hızlı nesne/kalabalık için ver.

## 5. Kamera
`x.view(A, B, u, eğri)`; A/B ya **yörünge** `{at, az, el, d, fov, roll}` ya **serbest** `{p, l, fov, roll}`. `az:0` kamera +Z'de, kahramanın yüzüne bakar; `az:Math.PI` arkasında. Açılar radyan. Tek argüman sabit plandır.

## 6. Karakter
`x.cast('ad', {ek ayar})`. Ölçü ~1,72 m, +Z'ye bakar, +X karakterin **soludur**.
| Ayar | Değerler |
|---|---|
| `hairStyle` | mop spiky short flat bun long curly side |
| `topType` | cardigan hoodie jacket shirt uniform vest tee |
| `nose` | line ball big · `beard`: mustache full goatee (`beardC`) · `hat`: `{type:'cap'\|'beanie'\|'hard', color}` |
| renk | skin hair top shirt pants shoes sole iris sclera blush lid tie stripe belt vest scarf emblem |
| biçim | bulk (.85-1.3) belly (0-1) scale headScale eyeR eyeGap glasses `res` (ağ yoğunluğu: baş rol 1, yardımcı .6) |

| Yöntem | Kullanım |
|---|---|
| `at(x,y,z,ry)` | konum ve yön |
| `pose(ad, t, o)` | stand mug sip walk run shamble march sit lie shock cheer point arms salute phone reach. `o`: `ph` faz, `freq`, `stride`, `amp`, `mug:true`, `seat`, `side`, `dir` |
| `face(ad)`, `blend(a, b, k)` | deadpan smug asleep sip happy shock fear angry shout worry suspicious blank |
| `gaze(x,y)`, `blink(a)`, `talk(a)` | -1..1 bakış; 0-1 kapak, ağız |
| `arm('R', [x,y,z], dirsekYönü)`, `leg`, `spine(eğ, dön, yan)`, `headTo(yaw, pitch, roll)` | pozun üstüne ince ayar; hedef karakter uzayında |
| `hand('L', 'relax'\|'grip'\|'open'\|'fist'\|'point', roll)` | el biçimi |
| `hold(nesne, 'R', {off, tilt, yaw})`, `drop(nesne)` | nesne elde **dik** kalır |

`arm`/`headTo` çağrılarından sonra `h._props()` çağır ki eldeki nesne yeni yerine gitsin.

## 7. Set ve nesneler
Hepsi doğrudan `x` üstünde.
- **Dış:** `street({len, seed, night, cars, jam, traffic, trees, lampsLeft, clear:[z1,z2], crosswalk, bikeLane, sunny, names})` → `userData.update(t)`. Kaldırım x<0, bisiklet yolu 0-1,8, yol 1,8-12,3; sokak -Z'ye uzanır. `building({w,h,d,style:'flat'|'glass',name})`, `house()`, `hedge(w,h,d)`, `busStop({text})`, `tree(n)`, `pine(n)`, `bush(n)`, `bench()`, `lampPost({on})`, `stringLights(a,b)`, `car({type:'sedan'|'taxi'|'bus'|'truck', color, text})` (+X'e bakar, `userData.roll(mesafe)`).
- **İç:** `room({w,d,h,wall,wall2,floor,planks,checker,stripes,window,view,door,ceiling,open})`: `open` kaldırılacak duvarlar (`'front'` varsayılan). `carpet(w,d)`.
- **Tabela/yazı:** `sign(['SATIR', ['RENKLİ','#f00']], {w,h,bg,fg,border,glow})`; `tex(w,h,çiz)` ile özel doku.
- **Nesneler `x.props.*()`:** mug tea phone briefcase desk monitor chair woodChair table sofa bed cabinet plant box coin anvil piano clock umbrella trash bird. Saat: `userData.time(saat, dakika)`. Telefon: `phone({lines:[['8:52','#ffdf4d',104]]})`; ekran +Z yüzündedir, elde tutan kişiye dönmesi için `yaw: Math.PI`.
- **İlkel:** `box(w,h,d,{color},[x,y,z],[rx,ry,rz])`, `cyl(r1,r2,h,…)`, `ball(r,…,ölçek)`, `plane`, `group(...)`. Olmayan nesneyi 3-8 ilkelden kur: önce siluet, sonra bir ayırt edici parça.
- **Organik biçim:** `import { sdfGeometry } from '/engine/core/sdf.js'`; yumuşak birleşen kapsül/elips/kutu listesi.
- Ortak malzeme ayarları: `color map ink flat glow gloss opacity transparent cast receive paintScale soft side`. `ink:0` kontursuz.

## 8. Efektler
`x.fx.*` nesne döndürür; `x.add` ile ekle, her karede `userData.update(t)`.
`steam` (bardağa çocuk yap) · `burst(an,{n,r,size,up})` toz halkası · `debris(an,{n,v,size,color})` kırık · `smoke({n,h,s,drift})` · `fire({n,h,s})` · `confetti(an)` · `rain()` · `snow()`. Özel: `puffs(n, (i,t)=>({p,s,q,r}), {color, geo, ink})`. Işık hâlesi: `glow(renk, boy)`.

## 9. Kalabalık
```js
const cr = x.add(x.crowd(x.crowdGrid({ nx: 16, nz: 125, gap: .82, x: 4, z: -62, amp: .95, speed: R => 13 + R()*4, arms: R => R(), skin: ['#a9c7a0'] })));
cr.userData.move((q, i) => ({ z: q.z + 3.6 * t }));   // tek çizim, binlerce kişi
```
Yakın plana kalabalık kişisi sokma; öndeki 4-10 kişiyi `x.cast` ile yap.

## 10. Işık (`look`)
`day morning sunset dusk night indoor warm storm`. Alanlar: `sun key shade ambTop ambBot fog fogRange vig sat con tint sky cloud`. Yeni ayar: `x.look('day', { key: '#fff2dd', fog: '#e7d9c4' })`. Güneş yönü kahramanın yüzünü aydınlatmalı; `x>0, z>0` iyi başlangıçtır.

## 11. Komutlar
| Komut | İş |
|---|---|
| `bash scripts/setup.sh` | bağımlılıkları kurar, denetler |
| `node scripts/new.mjs <klasör> "Başlık"` | örnekten yeni proje açar |
| `node scripts/voices.mjs tr male` | ses adayları |
| `node scripts/voice.mjs P [--only id] [--dry]` | seslendirme; değişmeyen replik yeniden üretilmez |
| `node scripts/timeline.mjs P` | zaman çizelgesi. **Metin/ses değişince her zaman** |
| `node scripts/still.mjs P 3.2 7.5` · `--scenes` · `--every 1` `[--h 540 --cols 4]` | kontak sayfası `build/kontak.jpg` |
| `node scripts/foley.mjs P --sfx all --music all [--dry]` | isteğe bağlı gerçekçi ses (kredi harcar) |
| `node scripts/mix.mjs P` | `build/mix.wav`, −14 LUFS |
| `node scripts/render.mjs P --draft` · tam: `node scripts/render.mjs P` | taslak 540p30 · son `video.mp4` |
| `node scripts/qa.mjs P [video]` | teknik ve ritim denetimi |
| `node scripts/preview.mjs P` | tarayıcıda canlı izleme |

## 12. Hız
Ekran kartı olmayan makinede (yazılımsal WebGL, 4 çekirdek) 1080p kare tek başına ~3-5 sn, üç işçiyle (`--workers 3 --nmax 12`) kare başına ortalama ~1,4 sn sürer (25 sn'lik örnek: 36 dk); ekran kartlı bilgisayarda `GPU=1 node scripts/render.mjs P` kat kat hızlıdır. Kart yoksa: önce `--draft --h 360`, sonra tam render'ı arka planda çalıştır, `--from/--to` ile yalnızca değişen aralığı üret. Yardımcı karakterlere `res:.6`, kalabalığa gereken kadar kişi.

## 13. Sorun giderme
| Belirti | Çözüm |
|---|---|
| Nesne elde ters/uzakta | `hold` `off`/`yaw`; `h._props()` unutulmuş |
| Yüz hep gölgede | `sun`'ı değiştir, sokakta `sunny` varsayılanını koru |
| Direk kadrajda | `street({clear:[9,-9]})` ya da `lampsLeft:false` |
| Uzak çizgiler çok kalın | `st.ink=.8` ya da nesneye daha küçük `ink` |
| Titreyen yüzey | İki düzlem çakışıyor; birini 1-2 cm oynat |
| Hızlı nesnede kopya kenar | `st.motion` ver (alt kare sayısı artar) |
| `UYARI … sözcüğü bulunamadı` | `w` küçük harfli ve metindeki ekli biçimin başı olmalı |

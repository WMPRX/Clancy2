# Blender yolu: özel varlık ekleme

Ne zaman gerekli? Motorun hazır parçaları (karakter, araç, bina, 20'den çok nesne) yetmediğinde: markaya özel ürün, yaratık, ayrıntılı makine ya da kullanıcının elindeki `.blend` / `.glb` dosyası. Basit nesneyi doğrudan `film.js` içinde 3-8 ilkelden kurmak daha hızlıdır; Blender'ı yalnızca organik ve kaynaşık biçimlerde aç.

## 1. Tariften üretmek
`blender/toon_asset.py` parça listesini alır; voksel remesh ile tek gövdeye eritir, yumuşatır, sadeleştirir ve köşe renklerini geri aktarır. Kaynak videolardaki "şişirilmiş vinil oyuncak" yüzeyin karşılığı budur.

```bash
blender -b -P blender/toon_asset.py -- blender/caydanlik.json projem/caydanlik.glb   # kurulu Blender 4.2+
python blender/toon_asset.py blender/caydanlik.json projem/caydanlik.glb             # ya da: pip install bpy
```
Tarif alanları: `voxel` (küçük = ince ayrıntı; 0,3 m nesnede .006, 1 m nesnede .015), `smooth`, `tris` (üçgen sınırı), `parts`. Parça türleri: `sphere cube cylinder cone torus tube`. `keep:true` parça eritilmez, keskin kalır (cam, metal köşe). Koordinatlar Three.js düzenindedir: Y yukarı, +Z kameraya doğru, metre.

## 2. Hazır modeli aktarmak
```bash
blender -b modelim.blend -P blender/toon_asset.py -- --export projem/modelim.glb
```
Dış kaynaklı modelde lisansı denetle ve proje klasörüne not düş.

## 3. Filmde kullanmak
```js
import * as kit from '/engine/core/kit.js';
let pot; export async function preload() { pot = await kit.glb('/@film/caydanlik.glb'); }   // @film = proje klasörü
// sahnede:
const p = pot.clone(); x.add(x.put(p, .35, .77, .05, .3, 1.15));
```
`kit.glb` malzemeyi atar, düz rengi / köşe rengini / dokuyu çizgi film malzemesine çevirir; kontur ve gölge kendiliğinden gelir. Karakter modeli tutacaksa `h.hold(p, 'R')` yeter; kulbundan ya da belli bir yerinden tutulacaksa `p.userData.grip` ver (`motor-api.md` §6). Tutulacak kulbu modellerken kulp ile gövde arasında en az 5 cm boşluk bırak, yoksa parmaklar gövdeye girer ve `tutus.mjs` reddeder. PBR parlaklık, normal haritası ve ışıklar **bilerek** yok sayılır; tek stil böyle korunur.

## 4. Sınırlar
- İskelet ve animasyon aktarılmaz. Hareketi `film.js` içinde konum, dönüş, ölçek olarak ver; parça parça oynayacaksa ayrı GLB üret.
- 16 bin üçgen bir ana nesne için yeterlidir; yüzlerce kopya gerekiyorsa 1-2 bine indir.
- Deneme bpy 5.3 ile yapıldı (`caydanlik.json` → GLB → sahne). Klasik Blender komut satırı aynı betiği kullanır ancak bu ortamda ayrıca denenmedi.

## 5. Final görüntüyü Blender'da almak istersen
Motorun yerine EEVEE kullanmak mümkündür ama bu skill onu üretmez. Ayar karşılıkları: Shader to RGB + sert renk rampası (tek basamak), Freestyle ya da çevrilmiş kabuk kontur `#1D1528`, örtücü 0,72 (260°), 16 hareket bulanıklığı adımı, 60 fps, AgX yerine "Standard" görünüm.

# Videolar hangi araçlarla yapılmış?

**Kısa cevap:** Dosyalarda kesin bir imza yok; üretici programı yalnızca görüntüden *kanıtlamak* mümkün değil. En güçlü açıklama: **modeller Blender'da, görüntü gerçek zamanlı tip bir çizgi film render'ı (Blender EEVEE ya da Three.js/WebGL), yazılar ayrı bir katmanda, ses ayrı üretilip sonradan birleştirilmiş.** Bunu kesin bilgi gibi aktarma.

## Kanıtların gücü
| Kanıt | Ne gösterir | Güç |
|---|---|---|
| Savrulan kamerada kenarların 10-23 px aralıkla düzenli çoğalması (öz ilinti tepeleri 0,69-0,88) | Bulanıklık, sahnenin ~16 alt karede yeniden çizilip ortalanmasıdır | Güçlü |
| Kontur kalınlığının uzakta bile ~1,4 px'in altına inmemesi | Ekran uzayında kontur ya da telafili kabuk kontur | Güçlü |
| Ekran yazısının ve sayacın hiç bulanmaması, renk filtresinden etkilenmemesi | Yazı ayrı katman (After Effects, Remotion, Canvas ya da kurgu programı) | Güçlü |
| 60 benzersiz kare/sn, yüzlerce planda bozulmayan karakter ve mekân | Yapay zekâ videosu değil, denetimli 3B sahne (~%98) | Güçlü |
| Saç/ten sınırındaki hafif tırtık, tek parça şişkin gövdeler | Voksel remesh ya da SDF ile birleştirilmiş ağlar, köşe rengi | Orta |
| Tekrarlı pencere dokuları, kutu-silindir evler | Yordamsal doku ve parça kütüphanesi | Orta |
| Binlerce özdeş kişinin farklı fazda yürümesi | Örnekleme (instancing) | Orta |
| Dosyalar 60 fps H.264 + 128k AAC, −14,0 LUFS | YouTube'dan indirilmiş kopya; üretim programının izi silinmiş | Bilgi yok |

## Olasılıklar (gpt-6.3-astra'nın görüntüden kestirimi)
| Görev | Aday ve olasılık |
|---|---|
| Render | Blender EEVEE %38 · **Three.js / WebGL %26** · Unity %13 · Unreal %6 · Cinema 4D %5 · Cycles %4 · Babylon.js %3 · YZ video ~%1 |
| Modelleme | **Blender %43-62**, geri kalanı kodla üretim ve diğer programlar |
| Yazı katmanı | After Effects / Remotion / Canvas: ayırt edilemedi |
| Ses, müzik | Belirlenemedi; anlatıcı tek sesli, çok kuru ve tutarlı |

İnternet araması üretim yöntemine dair açık bir beyan bulamadı. Kanal sahibi bir açıklama yaparsa bu dosyayı ona göre güncelle.

## Skill bu bulguyu nasıl kullanıyor?
| Gözlenen teknik | Bu skill'deki karşılığı |
|---|---|
| Blender'da hazırlanmış şişkin ağlar | `engine/core/sdf.js` tarayıcıda üretir; istersen `blender/` ile gerçek Blender varlığı (GLB) eklenir |
| Çizgi film gölgeleme + guaj dokusu | `engine/core/toon.js` özel gölgelendirici |
| Ekranda sabit kontur | Kimlik + derinlik + normal tamponundan ekran uzayı mürekkep geçişi |
| ~16 alt kare, 260° örtücü | `engine/core/film.js` hıza göre 4-16 alt kare |
| Kalabalık | Tek çizimde binlerce örnek, gölgelendiricide yürüyen iskelet |
| Ayrı yazı katmanı | `engine/core/overlay.js` 2B tuval |
| Kurgu + ses | Zaman çizelgesi JSON, `mix.mjs`, ffmpeg |

Three.js seçilmesinin nedeni: aynı görünümü verir, kare kare belirlenimcidir, ekran kartı olmadan da çalışır ve Claude sahneyi doğrudan kodla yönetebilir. Blender yolu, özel modele gerek olduğunda devreye girer (bkz. `blender.md`).

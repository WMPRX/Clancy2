# Kamera, kurgu ve oyunculuk

## 1. Çekim süresi
| Süre | Pay | Kullanım |
|---|---|---|
| 0,3-0,8 sn | ~%15 | Ek plan, tepki yüzü, çarpma, savurma |
| 0,8-1,6 | ~%30 | Tek bilgi |
| 1,6-2,8 | ~%35 | Cümle + tepki |
| 2,8-4,5 | ~%15 | Uçuş, ölçek açılımı, gerilim |
| 4,5-10 | ~%5 | Kesintisiz numara ya da final sessizliği |

(Kesme ölçümleri: dakikada 26-37 kesme, ortanca 1,5-2,1 sn; pay sütunu yuvarlanmış kestirimdir.) Aynı süreyi üç kez üst üste kullanma. Komik suskunluk öncesinde kesmeleri hızlandır.

## 2. Ne zaman kesilir
- Yeni görüntü, onu anlatan cümleden **0,10-0,15 sn önce** gelir (`lead`, varsayılan 0,12).
- Vuruş sözcüğünde kesilir ya da sözcükten 2-4 kare sonra. Sözcük ortasında kesme.
- Espri sonrası çekim **uzar**: tepki 0,5-1,5 sn tutulur.
- Ölçek atla: geniş → yakın → ek plan. Benzer iki ölçek yan yana gelmesin.
- Savurma (whip) iki mekânı bağlar; en fazla 3-4 kesmede bir.

## 3. Hareket sözlüğü
| Hareket | Amaç | Süre / eğri | Motorda |
|---|---|---|---|
| Yavaş yaklaşma | Kuru yüz, düşünce | 1,5-3 sn, `soft` | `view({d:3},{d:2.1},u)` |
| Hızlı açılıp ölçek gösterme | "Aslında kaç kişiler?" | 0,8-1,6 sn, `inOut` | `view({d:4,el:.1},{d:27,el:.6},seg(0,d*.8),'inOut')` |
| Savurma | Yer değiştirme | 0,25-0,45 sn, `whip` | az farkı 1,5-3 rad + `st.speed=.6` |
| Çarpma yakınlaşması | Nesneyi göster | 0,15-0,3 sn, `out` | `cut` içinde kısa çekim |
| Alçak açı | Karşıt, düşen nesne | sabit + küçük `roll` | `p:[..,.35,..]`, fov 50-62 |
| Kuşbakışı | Düzen, şema, yalnızlık | sabit | `el:1.5` |
| Yan takip | Yürüyüş, koşu, araç | sabit hız, `lin` | `at` hareketli |
| Omuz üstü ek plan | Telefon, tabela, saat | 0,8-1,2 sn | `az:2.2, el:.5, d:.7` |
| Yörünge | Donmuş felaket, zafer | 1,5-3 sn | az farkı 0,6-1,2 |
| Eğik ufuk | Dengesizlik | tüm çekim | `roll:.08-.25` |

Mercek (dikey görüş açısı): yakın 32-38, orta 38-42, geniş/kalabalık 44-52, düşme/aksiyon 52-66. En sakin planda bile çok yavaş bir yaklaşma ver; `st.hand` el titremesini ekler (0 kapatır).

## 4. Kompozisyon
- Kahraman ortada ya da üçte birde; gözler kadrajın üst %35-45'inde.
- **Sol üst köşe sayacındır.** Yüz, el ve nesne oraya girmesin. Altyazı olmadığı için alt kenar kadraja açıktır.
- Üç katman kur: önde kesik bir nesne, ortada kahraman, arkada olay.
- Yol, koridor, kalabalık sırası kahramana doğru perspektif çizgisi oluştursun.
- Işık: gövdenin en az yarısı güneşte olsun. Yüz tümüyle gölgede kalıyorsa güneşi ya da `ry`'yi değiştir.
- Tek karede tek espri. Seyirci 0,5 saniyede nereye bakacağını bilmeli.

## 5. Kahramanın oyunculuğu
| Durum | Ne yapar |
|---|---|
| Varsayılan | `deadpan`: kapaklar yarı kapalı, tek kaş hafif yukarı |
| İşler yolunda (felaket) | `smug`, 1-2° baş eğimi |
| İmza hareket (gözlük) | gözlük burunda → parmak köprüye 0,4 sn → tek itişte yerine 0,2 sn → el iner → `deadpan`. `glint` tek başına duyulur |
| Tehlike geldi | Yalnızca gözler kayar; baş 0,3-0,5 sn sonra döner |
| Tek gerçek duygu | `blank`: gözler tam açık, 0,5-1,5 sn, müzik yok |
| Uyku | `asleep`, nefes hareketi |

Kural: herkes 10 birim oynuyorsa kahraman 1 birim oynar. Kahramanı hareket ettirme gereği duyduğunda dünyayı hareket ettir.

## 6. Diğerleri
- Karşıt: önce büyük siluet pozu, sonra tek ani hareket, sonra donma. `angry → shock` geçişi 2-4 karede.
- Kalabalık: ayrı ayrı akıllı davranmaz; aynı döngü, farklı faz. "Hepsi birden döndü" anı çok etkilidir.
- Uzman: aşırı çaba, düzgün duruş; başarısızlığı üç karede olur.

## 7. Hareket mekaniği
Nötr 0,4-0,8 sn → uyarı → algılama 0,2-0,5 → ani değişim 0,15-0,4 → okunur silueti 0,5-1 tut (en güçlü şakada 1,5-2,5).
- Çarpma: `x.hold(t, .14)` donma + `shakeAt` + 1-2 kare `flash` + toz + iri kırık.
- Küçük aşma için `back` eğrisi; mekanik hareket için `lin`.
- Döngüleri faz kaydırarak çoğalt (`ph`).

## 8. Hazır çekim tarifleri
Aşağıdakiler `film.js` sahnesinin `return t => {...}` bölümüne girer; `h` kahraman, `P` konumudur.

**A. Kayıtsız gözlük düzeltme (3 sn)**
```js
const s = x.seg(D-1.35, D-.95) * (1 - x.seg(D-.42, D-.08)), it = x.seg(D-.92, D-.70, 'out');
h.pose('pockets', t).face('deadpan'); h.headTo(0, -.05*s, 0); h.fixShades(s, 1 - it);   // karakterde shades:true olmalı
x.view({ at:P, az:.10, el:.02, d:3, fov:34 }, { at:P, az:.02, d:1.95, fov:34 }, x.u, 'inOut');
```
**B. Ölçek açılımı (2-3 sn):** kahramanın sırtından başla, `inOut` ile 4 m'den 27 m'ye çık, `el` .1→.6. `x.crowdGrid({nx:16, nz:125})`.
**C. Düşen nesne (1,8 sn):** kamera yerde, `fov:60`, yukarı bakar; nesne `u*u` ile hızlanır, `roll` .16→-.05. Kahraman altta küçük ve habersizdir.
**D. Kıl payı (3,5 sn):** üç çekim: kahraman yürür → yerdeki küçük nesne ek planı (sözcüğe kilitli) → yandan geniş: eğilir, dev nesne tam arkasına düşer, `hold` + sarsıntı, 1 sn bekleme.
**E. Elindeki telefon (1 sn):** `x.view(x.insert(h, tel, {d:.74, side:.22}), x.insert(h, tel, {d:.52, side:.1}), u)`; ekran yazısı en çok üç satır.
**F. Ters açı felaket (3,5 sn):** ön plan mutlu yüz 0,5 sn → sert kesme → arkadan çok geniş, felaketin tamamı → tek cümle → 0,7 sn sessizlik.
**G. Uzman tanıtımı (2,5 sn):** alçak açı, `arms` pozu, yavaş yörünge; son 0,5 sn'de geniş plana kesip boşa düştüğünü göster.
**H. Kalabalık geçer (2,3 sn):** kahraman sabit ve ortada; koşucular `z` hızıyla iki yandan geçer, `st.motion=40`.
**I. Hızlı montaj (3 sn):** `x.cut` ile 5-6 × 0,5 sn, her birinde aynı kadraj, değişen mekân/nesne.
**J. Şema (2 sn):** kuşbakışı, ölçü çizgisi ve kısa etiket (`x.sign`), kamera sabit.
**K. Yavaş dram (2,5 sn):** kırılan küçük nesne önde; kahraman arkada; `d` 2,4→1,5; müzik `karanlik`.
**L. Final (3-6 sn):** sabit ikili plan, arkada süren iş, gözlük düzeltme, gözlük üstünden yan bakış, `son`.

## 9. Sık hatalar
- Kameranın sürekli aynı hızda süzülmesi: hareketin bir **sebebi** ve durduğu bir an olmalı.
- Her sahnede aynı mesafe ve göz hizası.
- Kahramana büyük jest vermek.
- Bulanıklıkla sorunu gizlemek; savurmanın iki ucu da net ve okunur olmalı.

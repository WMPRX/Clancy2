# Stil analizi: ölçülmüş görsel kimlik

Kaynak: üç örnek video (9:34, 4:43, 3:54). Tamamı 60 saniyelik 19 parçaya bölünüp gpt-6.3-astra (high) modeline Codex üzerinden hem görüntü (saniyede 2 kare) hem gerçek ses olarak verildi. Aşağıdaki sayıların yanında kaynağı yazar: **[ölçüm]** dosyadan hesaplandı, **[gözlem]** modelin izleme raporlarından geldi, **[tahmin]** kesinleştirilemedi.

## İçindekiler
1. Bir bakışta kimlik · 2. Çizgi ve gölge · 3. Karakter tasarımı · 4. Dünya ve setler · 5. Renk · 6. Yazı · 7. Sayaç (HUD) · 8. Zaman ve hareket · 9. Efektlerin görünümü · 10. Karşılaştırma listesi

## 1. Bir bakışta kimlik
Kalın mor-siyah konturlu, guaj boyalı gibi hafif lekeli, oyuncak oranlı 3B çizgi film. Kamera sürekli hareketlidir, görüntü berrak kalır. Dünya felakettir, kahraman uykuludur. Komedi, felaketin büyüklüğü ile kahramanın ve anlatıcının sakinliği arasındaki farktan doğar.

## 2. Çizgi ve gölge
| Özellik | Değer | Kaynak |
|---|---|---|
| Kontur rengi | `#1D1528` (saf siyah değil, mor-siyah) | ölçüm |
| Kalınlık (1080p) | kahraman 3-4 px · yardımcı 3 · çevre 1,8-2,5 · uzakta en az ~1,4 | ölçüm |
| Kalınlık davranışı | Ekranda sabit; uzaklaşan karakterde incelmez, bu yüzden uzak kalabalık koyulaşır | ölçüm |
| İç çizgi | Yalnızca biçim değişiminde: kol gövdeye binerken, yaka, etek ucu | gözlem |
| Gölgeleme | Tek yumuşak basamak, sınırı boya lekesiyle hafif bozuk; gölge rengi serin menekşe | ölçüm |
| Boya dokusu | Nesneye kilitli geniş leke + kuru fırça izi, %4-7 parlaklık farkı; yapraklarda belirgin fırça vuruşu | ölçüm |
| Malzeme dokusu (motorun eklediği) | Kaynak videolardan daha ayrıntılı: örgü, kot, ahşap, tuğla, taş kendi desenini taşır. Kaynağa birebir yakın düz görünüm için `export const detail = 0` | tercih |
| Yer gölgesi | Uzun, açılı, hafif basamaklı; set parçaları bile gölge düşürür | gözlem |
| Bitiş | Köşe karartması %40-55, doygunluk ×1,06-1,15, çok hafif kumlanma | ölçüm |
| Alan derinliği | Yok. Her şey nettir; ayrımı hareket bulanıklığı ve kontur yapar | gözlem |

## 3. Karakter tasarımı
- Oran: kafa boyun ~1/3'ü, gövde kısa fasulye, bacaklar kısa, eller yuvarlak. Kahraman istenirse `legs`, `headSize` gibi oran ayarlarıyla kalabalıktan bir baş uzun olur. Dünyanın kalanı aynı iskeleti paylaşır; çeşitlilik saç silueti, burun, bıyık-sakal, ten ve kıyafetle gelir.
- Göz: yan yana büyük beyaz daireler, küçük siyah gözbebeği. **Göz kapağı en önemli oyuncudur.** Kapalı gözde bile altta ince koyu bir çizgi kalır.
- Kahraman: göz kapağı yarı kapalı, kaşlardan biri biraz yukarıda, küçük kaymış gülümseme. Kaynakta elinde hep aynı sıcak içecek vardır; bizim kahramanın elleri boştur, imzası burnuna inen güneş gözlüğünü tek parmakla düzeltmesidir.
- Karşıtlar: büyük burun, kalın kaş, geniş gövde ya da kask-üniforma. Yakın planda gözleri tam açılır.
- Uzak kalabalık: iki toplu iğne göz, sade gövde, 4-9 kıyafet rengi, 4-5 ten; hepsi aynı döngünün farklı fazında.

**Özgünlük:** Kaynak kanalın karakterini, adını, tişört simgesini, kupasını ve repliklerini kullanma. Aynı *tip* (uykulu, tepkisiz, eşyasına düşkün) için kendi siluetini, saçını, kıyafetini ve nesneni tasarla. Örnek film bunun için uzun boylu, deri ceketli, havaya taranmış saçlı, elleri cebinde bir karakter kullanır; imza eşyası güneş gözlüğüdür.

**Küresel okunurluk:** Mizah durumdan gelsin, yerel bilgiden değil. Para birimi, marka, yemek, semt ve ünlü adı kullanma; madeni para, piyano, telefon, taksi gibi her ülkede tanınan nesneler seç. Tabelada kısa uluslararası sözcükler yeter. Kullanıcı açıkça yerel hikâye isterse bu kural kalkar.

## 4. Dünya ve setler
Az parça, okunaklı siluet, tek kaçış noktalı güçlü perspektif. Ayrıntı yüze ve öne harcanır.
| Mekân | Olmazsa olmaz parçalar |
|---|---|
| Şehir bulvarı | Boya cepheli bloklar, çizgili tenteler, açık kaldırım karoları, **yeşil bisiklet yolu**, gri yol + çift sarı çizgi, koyu açılı lambalar, renkli sedanlar, yaya geçidi |
| Banliyö | Pastel evler, üçgen çatı, çit, fırça dokulu ağaç, durak, bank |
| Ofis | Teal sandalyeler, açık masalar, tavan ışık panelleri, monitör sıraları, kırmızı kapı, saat |
| Lokanta | Desenli bordo halı, beyaz örtü, mum, kırmızı minderli sandalye, gece camı |
| Kurum (hapishane, hastane) | Koridor perspektifi, tekrar eden kapılar, büyük uyarı tabelaları, teal-krem duvar |
| Çatı / meydan | Kuşbakışı kalabalık, uzun bina gölgesi, dev ekran |

Sahne içi yazılar espri taşır: abartılı uyarı tabelası, kamyonda marka gibi duran abone çağrısı, "ÇOK KALIN" gibi işe yaramaz teknik not.

## 5. Renk
| Durum | Gök üst → ufuk | Işık | Gölge | Vurgu |
|---|---|---|---|---|
| Sabah (`morning`) | `#B9B4B8` → `#F2DFB4` | `#FFFBEA` | `#A9A3B6` | yeşil şerit `#74C894` |
| Gündüz (`day`) | `#6FB7E2` → `#F3EAD6` | `#FFFEF4` | `#A3A2BD` | tente kırmızısı `#D05A4A` |
| Gün batımı (`sunset`) | `#7A4FA6` → `#FFC169` | `#FFE2C4` | `#8B7FAE` | sıcak pencere `#FFE3A0` |
| Alacakaranlık (`dusk`) | `#4A3A78` → `#F29A62` | `#C9C6EE` | `#6F6CA6` | ışık zinciri |
| Gece (`night`) | `#10163F` → `#35437F` | `#A9B2E4` | `#585C98` | sarı pencere |
| İç mekân (`indoor`) | - | `#FFFAF0` | `#A3A2BB` | teal `#2F8F86` |
| Fırtına (`storm`) | `#2C3F4E` → `#7D9298` | `#C4D2D4` | `#6D7F90` | far sarısı |

Kahraman sette olmayan bir renkte olmalı; en küçük ölçekte bile bulunabilsin.

## 6. Yazı
- **Altyazı yok.** Anlatım yalnızca seste. Kaynak videolar sözü ekrana yazıyordu; bu skill bilerek yazmaz, böylece görüntü tek bir dile bağlı kalmaz.
- Ekranda yalnızca sayaç (§7) ve sahne içi tabela (§4) yazı taşır. Yazı tipi Anton (OFL lisanslı, `assets/fonts/`).
- Söz görüntüyü taşımıyorsa yazı ekleme, çekimi değiştir: önemli sayı sayaçta, önemli nesne yakın planda görünsün.

## 7. Sayaç (HUD)
Sol üst (x 64, y 56). Zemin `#1B192A`, 6-7 px sıcak beyaz çerçeve, köşe 22-25 px, 8-10 px sert alt gölge. Küçük beyaz etiket + büyük sarı/yeşil değer + isteğe bağlı birim. İlk 5-10 saniyede girer ve filmin **oyun kuralını** söyler: saat, kalan düşman, gün sayısı. Değer yalnızca olay olduğunda değişir, değişirken 0,35 sn zıplar. Sayaç ikinci anlatıcıdır; anlatıcının söylemediği sonucu o söyler.

## 8. Zaman ve hareket
| Ölçü | v1 | v2 | v3 |
|---|---|---|---|
| Kesme/dakika | 27,3 | 37,3 | 25,7 |
| Ortalama çekim | 2,19 sn | 1,60 sn | 2,31 sn |
| Ortanca çekim | 2,13 | 1,53 | 2,12 |
| Tempo (müzik, kestirim) | ~108 | ~99 | ~112 |

- 60 fps, her kare farklı. Kamera neredeyse hiç tamamen durmaz; en sakin planda bile %2-6'lık yavaş ilerleme vardır. **[ölçüm]**
- Çarpma anında 6-20 karelik (0,10-0,33 sn) bilinçli donma. **[ölçüm]**
- Hareket bulanıklığı ayrık alt karelerin ortalamasıdır: ~16 örnek, ~260° örtücü. Savrulan kamerada kenarlar tarak gibi çoğalır; bu bir hata değil imzadır. **[ölçüm + tahmin]**
- Karakter animasyonu ekonomiktir: güçlü poz → 0,15-0,4 sn geçiş → uzun bekleme. Ezilme-uzama gövdede neredeyse yok, nesnelerde ve tozda vardır.
- Karartmayla geçiş yok; sert kesme, savurma ve biçim eşleme var.

## 9. Efektlerin görünümü
Duman, toz ve ateş **konturlu yuvarlak topaklardır**; yarı saydam gerçekçi duman kullanma. Buhar iki ince dalgalı beyaz çizgidir. Kırıklar iri ve az sayıdadır (3-5 büyük, 6-10 küçük). Hız çizgisi kenarlardan merkeze beyaz çizgidir. Işık hâlesi yumuşak disktir.

## 10. Karşılaştırma listesi
Yeni filmden 6 kare al ve sor:
1. Kahraman 480 px genişlikte bile ilk bakışta bulunuyor mu?
2. Göz kapağı ifadesi okunuyor mu?
3. Kontur mor-siyah ve ekranda sabit mi?
4. En az bir karede güneşli zemin üstünde uzun gölge var mı?
5. Sayaç okunuyor, başka ekran yazısı yok, değil mi?
6. Ön, orta ve arka plan üç ayrı değerde mi?
7. Kare durdurulduğunda bile espri anlaşılıyor mu?

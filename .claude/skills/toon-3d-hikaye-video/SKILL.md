---
name: toon-3d-hikaye-video
description: Kalın mürekkep konturlu, guaj dokulu 3B çizgi film tarzında, kuru (deadpan) anlatıcılı, hızlı kurgulu komik hikâye videolarını baştan sona üretir - senaryo, Türkçe seslendirme, Three.js 3B sahne, isteğe bağlı Blender varlığı, kelime kelime altyazı, sayaç, efekt, müzik ve 1080p60 MP4. Kullanıcı "toon tarzı video", "3D çizgi film hikâye", "şu üç videonun tarzında", "sakin adam tarzı", "umursamaz kahraman felakette", "What if tarzı animasyon", "three.js ile animasyon video", "komik anlatıcılı 3B YouTube videosu / Shorts" dediğinde ya da bir öncül verip bu görünümde film, bölüm, seri, kapak karesi veya tek sahne istediğinde mutlaka bu skill'i kullan; skill adını söylemese bile. Mevcut bir filmin senaryosunu, karakterini, kamerasını, müziğini değiştirmek için de kullan.
---

# Toon 3B hikâye videosu

Bir öncülden (ör. "dünyanın en sakin adamı şehrin en kötü gününde") bitmiş MP4'e giden üretim hattı. Stil, üç örnek videonun kare kare ve sesiyle birlikte incelenmesinden ölçüldü; görüntüyü bu klasördeki motor üretir.

**Stilin özü:** Dünya 10 birim telaşlı, kahraman 1 birim; anlatıcı felaketi mesai raporu gibi okur. Bir karar verirken bunu ölçüt al. Görsel ne kadar kusursuz olursa olsun, zamanlama ve kuruluk yoksa bu stil değildir.

## Ne zaman hangi dosya
| Dosya | Ne zaman oku |
|---|---|
| `references/senaryo.md` | Senaryo yazmadan **önce**, her zaman |
| `references/kamera-oyunculuk.md` | `film.js` yazmadan önce, her zaman |
| `references/motor-api.md` | Kod yazarken başvuru; `script.json` alanları, set ve karakter listesi |
| `references/ses-muzik.md` | Ses seçerken, müzik/efekt yerleştirirken |
| `references/stil-analizi.md` | Renk, yazı, kontur sayıları gerektiğinde; "tarz tutmuyor" geri bildiriminde |
| `references/uretim-akisi.md` | Her aşamanın sonunda denetim listesi |
| `references/blender.md` | Hazır parçalarla kurulamayan özel model gerektiğinde |
| `references/arac-tespiti.md` | "Bu videolar neyle yapılmış?" sorusunda |
| `examples/sakin-adam/` | 10 sahnelik çalışan örnek; yeni filmin başlangıcı |

## Akış
Komutları skill klasöründen çalıştır; `P` proje klasörüdür (skill klasörünün dışında, kullanıcının projesinde aç).

**0. Kurulum (bir kez):** `bash scripts/setup.sh`

**1. Kısa bilgi al.** Öncül, süre (varsayılan 60 sn), biçim (yatay 1920×1080 ya da dikey 1080×1920), dil (Türkçe). Yalnızca öncül yoksa sor; gerisini varsayılanla sürdür. Seride önceki `seri.md` dosyasını oku: karakter görünüşü, ses kimliği, koşan şakalar orada durur.

**2. Senaryo.** `senaryo.md` içindeki şablonla 3 öncül taslağı düşün, en çok espri üretenini seç. Sonra "cümle | görüntü | ses | bekleme" tablosu çıkar ve kullanıcıya göster. Ses üretimi kredi harcadığından metin burada kesinleşsin; kullanıcı baştan "sormadan yap" dediyse sürdür.

**3. Proje aç.** `node scripts/new.mjs P "Başlık"`, ardından `script.json` ve `film.js` içeriğini kendi hikâyenle değiştir.

**4. Ses.** `node scripts/voice.mjs P --dry` ile karakter sayısını gör, sonra `--dry` olmadan çalıştır. ElevenLabs erişimi ortamdan gelir: vekil sunucu ya da `ELEVENLABS_API_KEY` ortam değişkeni. **Anahtarı asla dosyaya yazma, sohbette isteme.** Ses yoksa 3. adımdan sonra doğrudan 5'e geç; süreler sözcük sayısından kestirilir ve film sessiz kurulabilir.

**5. Zaman çizelgesi.** `node scripts/timeline.mjs P`. Ses ya da metin her değiştiğinde yinele. Uyarıları düzelt.

**6. Sahneler.** `film.js`'yi yaz; olayları saniyeye değil sözcüğe bağla (`x.word('piyano')`), böylece ses değişince görüntü kaymaz. Her 2-3 sahnede bir `node scripts/still.mjs P --scenes --h 360` çalıştır ve **görüntüye gerçekten bak**. Hatalar kodda değil karede görünür: gölgede kalan yüz, kadraja giren direk, zemine gömülen ayak.

Bir karakter eline bir şey alıyorsa ayrıca `node scripts/tutus.mjs P` çalıştır ve `build/tutus.jpg` içindeki yakın planlara bak. Kadraj genişken gözden kaçan bozuk tutuş, seyircinin ilk fark ettiği hatadır.

**7. Taslak.** `node scripts/mix.mjs P` → `node scripts/render.mjs P --draft --h 360` (arka planda). 4 fps kontak sayfasıyla hareketi denetle, düzelt.

**8. Final.** `node scripts/render.mjs P` arka planda (ekran kartı varsa başına `GPU=1`). Kartsız 4 çekirdekte 1080p60 ölçümü: 25 sn'lik örnek film yarım saat dolayında, yani bir dakikalık film 1-1,5 saat (her çekirdeğe bir işçi kendiliğinden açılır). Kullanıcıya önceden söyle; `--fps 30` süreyi yarıya indirir. Render önce tutuş kontrolünü çalıştırır, hata varsa başlamaz. Teslimden sonra birkaç sahne değişirse `--only sahne1,sahne2` yalnız onları çizer. Sonra `node scripts/qa.mjs P`.

**9. Teslim.** `video.mp4`, kapak karesi, başlık ve açıklama önerisi. Seriyse `seri.md` yaz: karakter ayarları (`cast`), `voice_id`, sayaç kuralı, kullanılan espriler.

## Değişmez kurallar ve nedenleri
- **Kahraman tepki vermez.** Göz kapağı, bakış ve yudum yeter; büyük jest esprinin zeminini yok eder.
- **Cümle başına tek bilgi, ekranda en çok iki sözcük.** Seyirci hem okur hem izler; uzun kart görseli öldürür.
- **Espriden sonra bekle.** 0,5-1,5 sn boşluk olmadan vuruş duyulmaz. En sık yapılan hata budur.
- **Müzik espride susar, sonra hiçbir şey olmamış gibi döner.**
- **Yazı katmanı bulanmaz, 3B katman bulanır.** Motor bunu kendiliğinden yapar; yazıyı 3B sahneye koyma (tabela dışında).
- **Eldeki nesneyi el tutar, sen yerleştirmezsin.** `h.hold(nesne, 'R')` nesnenin yüzeyini ölçer, parmakları ona göre büker, el ile nesneyi tek parça yapar. Yer değiştirmek için `h.bring('R', [x,y,z])`, içmek için `h.sip(k)`, küçük bir şey göstermek için `pose('show')` kullan. Tutulan nesneye `position`/`rotation` yazma, onu elde döndürme, elin yanına `x.put` ile koyma: nesne elin önünde ya da üstünde yüzer. Ayrıntı `motor-api.md` §6.
- **Belirlenimci kal.** `Math.random` ve kareden kareye biriken durum, bulanıklık ve parçalı render'ı bozar.
- **Özgün malzeme.** Örnek videolardaki karakteri, kanal adını, tişört simgesini, kupayı ve cümleleri kullanma. Kopyalanan şey üsluptur: ritim, ışık, kontur, kurgu, mizah kalıbı. Kullanıcı başkasına ait bir karakteri birebir isterse aynı tipte özgün bir karakter tasarla ve nedenini tek cümleyle söyle.
- **Araç iddiasını olduğundan kesin sunma.** Kaynakların hangi programla yapıldığı kanıtlanamadı; `arac-tespiti.md` olasılık verir.

## Stil sayıları (cepte)
Kesme 26-37/dk · çekim ortancası 1,5-2,1 sn · 60 fps, 260° örtücü · kontur `#1D1528`, kahraman 3-4 px · altyazı Anton, `#FFFDF8`, alttan ~74 px · sarı sayı, kırmızı tehlike, yeşil şans, mor zaman · çarpmada 0,10-0,33 sn donma · −14 LUFS · 98-120 BPM · Türkçe 105-150 sözcük/dk.

## Dikey (Shorts/Reels)
`"size": [1080, 1920]`. Kahramanı ortada tut, `fov`'u %20-30 artır, yan yana iki kişi yerine önde-arkada diz. Motor altyazıyı ekranın ~%74'üne, sayacı üstten ~%7'ye kendiliğinden taşır; platform düğmelerinin geldiği alt %20 ve sağ kenarı boş bırak.

## Geri bildirimi çevirme
| Kullanıcı der ki | Yap |
|---|---|
| "Yavaş / sıkıcı" | Cümle kısalt, `gap` azalt, çekimi böl; bekleme anlarını **koru** |
| "Komik değil" | Kahramanın tepkisini azalt, sayıyı kesinleştir, vuruş öncesi boşluğu artır |
| "Tarz tutmuyor" | `stil-analizi.md` §10 listesiyle 6 kareyi karşılaştır |
| "Ses yapay" | Sesi değiştir; ünlem ve sıfatları sil; `speed` 0,95-1,05 |
| "Doku zayıf / fazla düz" ya da "fazla pütürlü" | Nesneye `mat` ver, film geneli için `export const detail` (`motor-api.md` §7) |
| "Eli / tutuşu garip" | `tutus.mjs` ile yakından bak; nesneye uygun tutuş türünü `userData.grip` ile ver (`motor-api.md` §6) |
| "Efektler ucuz" | `foley.mjs` ile gerçek kayıt benzeri ses üret (kredi) |

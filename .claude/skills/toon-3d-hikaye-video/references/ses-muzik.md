# Ses, müzik ve miks

## 1. Anlatıcı
| Özellik | Kural |
|---|---|
| Ses | Yetişkin, orta-pes, yakın ve kuru kayıt; oda sesi yok |
| Tavır | Belgesel sunar gibi ciddi, içten içe eğlenen; **asla** gülmez, bağırmaz, şaşırmaz |
| Hız | Kaynakta boşluklar dahil 143-190 sözcük/dk. Türkçe sözcükler uzun olduğundan **105-150 sözcük/dk** hedefle, cümle içi hız canlı kalsın |
| Cümle | 0,7-1,8 sn; 3-8 sözcük; her cümlede tek yeni bilgi |
| Tonlama | Kurulumda hafif yukarı, saçma sonuçta kararlı biçimde aşağı |
| Boşluk | Olgular arası 0,3-0,5 sn · vuruş öncesi 0,4-0,9 sn · büyük görsel espri sonrası 1,0-1,5 sn |
| Vurgu | Cümlede bir sözcük. Üçlü listede son öğe biraz daha ağır |

Türkçe ses seçerken "warm / calm / casual narrator" ara; "epic", "energetic", "excited" sesler esprinin kuruluğunu bozar. `node scripts/voices.mjs tr male` adayları listeler. Aynı sesi bütün seride sabit tut ve `seri.md` içine kimliğini yaz.

Yan karakterler tam tersi oynar: müdür bağırır, tehditkâr adam gürler, kahraman tek sözcüğü mırıldanır. Ayrı ses için `script.json` içinde `voices` tanımla ve sahneye `"voice": "mudur"` yaz.

## 2. Müzik
Hafif, sinsi, hafif salınımlı komedi altlığı. Pizzicato kontrbas, off-beat kısa yaylılar, fırça davul, küçük klarnet/ıslık yanıtları; lüks mekânda sürdinli trompetli lounge. 98-120 BPM, kovalamada ~134. Melodi anlatıcı sustuğunda konuşur.

| Durum | cue (`music`) | Davranış |
|---|---|---|
| Gündelik akış, bilgi | `ana`, `gun` | Kesintisiz altta |
| Gizli iş, plan | `sinsi` | Seyrek, tek tek notalar |
| Lüks, randevu, ironi | `lounge` | Tehlikeye zarif müzik |
| Kovalamaca | `kosu` | Kısa süre |
| Yaklaşan tehlike | `gerilim` | 2-10 sn, çözülmeden kesilir |
| "Asıl felaket" (küçük bir şey) | `karanlik` | Bütün neşe birden biter, tek pes vuruş |
| Sahte hüzün | `huzun` | 3-6 sn, sonra neşeli döngü geri gelir |
| Sessizlik | `sus` | Espriden hemen önce 0,4-1,2 sn |
| Final düğmesi | `son` | 3 nota + küçük ciyak |

**Kural:** müzik esprinin *anında* susar, espri bittikten 0,2-0,5 sn sonra hiçbir şey olmamış gibi geri gelir. Felaket neşeli müzikle, çizilen gözlük karanlık müzikle anlatılır.

## 3. Efektler
Az ve seçici. Dakikada ~12-25 belirgin vuruş yeter; en yüksek olanlar anlatım boşluğuna denk gelir.

| Efekt | Ne zaman | Zamanlama |
|---|---|---|
| `whoosh` / `whip` | Hızlı kamera, savurma, kesme | Harekete 2-3 kare önce başlar |
| `pop` | Sayaç, tabela, nesne belirmesi | Tam karede |
| `tick`, `click` | Küçük ayrıntı, saat | Sözcük aralarında |
| `glint` (gözlük), içecek varsa `slurp`, `clink` | İmza hareket | **Anlatım bittikten sonra**, tek başına |
| `ding`, `coin`, `glint` | Şans, ödül, küçük nesne | Sözcüğün üstünde |
| `boom`, `thud`, `crash`, `debris` | Çarpma | Donma karesinin ilk karesinde |
| `boing`, `scratch`, `fall`, `sting` | Çizgi film vurgusu | Filmde en çok 1-3 kez |
| `crowd`, `rumble`, `room`, `rain`, `wind`, `fire`, `siren` | Ortam yatağı | Sahne boyunca, anlatımın altında |
| `door`, `slam`, `knock`, `gavel`, `buzz`, `beep`, `alarm`, `honk`, `type`, `steps`, `run`, `snore`, `scream`, `cheer`, `explosion`, `splash`, `glass`, `piano`, `heart`, `riser`, `engine`, `whip` | Olaya göre | Görüntüyle aynı karede |

Ölçek tersliği güçlü bir şakadır: uzun gürültülü yıkım → kısa sessizlik → tek narin `clink`.

## 4. Miks hedefleri (kaynaklardan ölçüldü)
| | Kaynaklar | Hedef |
|---|---|---|
| Bütünleşik yükseklik | −14,0 LUFS (üçü de) | −14 ±0,5 |
| LRA | 2,9 / 3,5 / 4,2 | 3-5 |
| Kısa süreli seviye %5 / %50 / %95 | −34 / −21 / −11 dB | `mix.mjs` örnek filmde −34 / −20 / −12 verdi |
| Tını | Enerjinin %54-60'ı 150-500 Hz, 5 kHz üstü ~%2 | Sıcak ve koyu; ıslıklı parlaklık yok |

Seviye: müzik konuşmanın ~11 dB altında, konuşurken ayrıca 4-5 dB daha iner. Yatak efektleri daha da altta. Ayar: `--music -13`, `--sfx -5`.

## 5. Kaynak seçimi
1. **Varsayılan: `synth.mjs`.** Efektler ve müzik kodla üretilir; ücretsiz ve telifsizdir.
2. **Daha gerçekçi: `foley.mjs`.** ElevenLabs ile üretir, proje içindeki `sfx/` ve `music/` klasörlerine koyar, kredi harcar. Önce `--dry` ile listeyi göster.
3. Kendi dosyan: `sfx/<ad>.wav`, `music/<cue>.mp3` koyarsan miks onu kullanır.

## 6. Sık hatalar
- Müziğin her saniye aynı yükseklikte sürmesi. Espri boşluğu kaybolur.
- Yudum sesinin sözün altında kalması.
- Her kesmeye whoosh koymak. Üç kesmede bir yeter.
- Anlatıcının esprinin komik olduğunu belli etmesi.

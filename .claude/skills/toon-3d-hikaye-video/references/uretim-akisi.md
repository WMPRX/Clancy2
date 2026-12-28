# Denetim listeleri

## Senaryo bitince
- [ ] Öncül tek cümle; özellik + felaket
- [ ] Her cümle 3-8 sözcük, tek bilgi
- [ ] İlk 6 saniyede kahraman umursamıyor, felaket sürüyor
- [ ] Sayaç ilk 10 saniyede geliyor ve en az bir kez değişiyor
- [ ] En az bir ekilip toplanan nesne ya da söz var
- [ ] Müziğin sustuğu tek "küçük kayıp" ya da suskunluk anı var
- [ ] Son sahne sözsüz
- [ ] Karakter, ad ve cümleler özgün

## Kareler bitince (`still.mjs --scenes`)
- [ ] Yüz güneşte ve okunur; göz kapağı ifadesi belli
- [ ] Sol üst köşe (sayaç) boş
- [ ] Önünde direk, tabela, yarım kol yok
- [ ] `tutus.mjs` hatasız ve `build/tutus.jpg`'ye bakıldı: parmaklar nesneyi sarıyor, nesne elin önünde ya da üstünde yüzmüyor, elde dönmüyor
- [ ] Yeni kurulan nesnelere uygun `mat` verildi; 1080p tek karede yüzeyler malzemesine benziyor, kamera hareketinde titreyen desen yok (`motor-api.md` §7)
- [ ] Peş peşe iki sahne aynı ölçekte değil
- [ ] Ayaklar yere basıyor, nesne zemine gömülmüyor
- [ ] Tabela ve sayaç doğru yönde ve Türkçe karakterler tam

## Taslak bitince (`render.mjs --draft` + 4 fps kontak)
```bash
ffmpeg -i build/taslak.mp4 -vf "fps=4,scale=300:-1,tile=8x13:padding=2" -frames:v 1 build/hareket.jpg
```
- [ ] Hareketin sebebi ve durduğu an var
- [ ] Kesmede iki plan üst üste binmiyor
- [ ] Kalabalık kahramanın içinden geçmiyor
- [ ] Çarpma: donma → sarsıntı → toz sırası okunuyor
- [ ] Espri sonrası bekleme yeterince uzun

## Teslimden önce
- [ ] `qa.mjs` içinde HATA yok; BAK satırları bilerek kabul edilmiş
- [ ] Ses-görüntü eşliği üç noktada denetlendi (ilk söz, çarpma, imza hareket)
- [ ] Kapak karesi: `still.mjs P <sn> --h 1080 --n 16`

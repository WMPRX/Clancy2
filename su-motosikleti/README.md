# Dalga yarışı

Telefondan oynanan 3B su motosikleti yarışı. 3 tur, 5 rakip. `web-oyun-studyosu` skill'iyle yapıldı.

| | Telefon | Bilgisayar |
|---|---|---|
| Yön | Sol yarıda başparmağı sağa/sola kaydır | Ok tuşları, A/D |
| Turbo | Turbo düğmesi | Boşluk |
| Drift | Drift düğmesi | Shift |

Gaz otomatiktir. Turbo; virajda drift, rampadan uçuş ve yeşil halkalarla dolar.

```bash
npm install
npm run dev      # geliştirme
npm run build    # dist/index.html: tek dosyalık oyun
```

| Dosya | İçerik |
|---|---|
| `src/ayar.js` | Hız, dönüş, tur sayısı, zorluk, renkler |
| `src/pist.js` | Pist noktaları, adalar, rampalar, halkalar |
| `src/yaris.js` | Fizik, sürüş, rakipler, sıralama |
| `src/dalga.js` | Fizik ile görüntünün ortak kullandığı dalga |
| `src/su.js`, `dunya.js`, `motor.js`, `efekt.js` | Deniz ve gökyüzü, adalar, motor modeli, köpük |

Kullanılanlar: Three.js, nipplejs, ZzFX (MIT), Rapier (Apache-2.0), Postprocessing (Zlib), Barlow Condensed (OFL). Modeller, dokular ve deniz kodla üretilir.

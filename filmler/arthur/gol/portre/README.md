# Arthur – gerçekçi yüz ve saç (durağan portre)

Bu klasör yalnızca portre görseli üretir, video üretmez. Üst klasördeki ortam değişkenleri (`O`, `MH`, `PIS`, `KAD`) ve kütüphaneler aynen geçerlidir. Arka plan için üst klasördeki `a.sh` ile üretilen S5 katmanları gerekir.

```bash
export PYTHONPATH=..; mkdir -p $O/por
python acilim.py                      # yüzün silindirik açılımı
python harita.py                      # renk, kabartma, pürüz (6144×4608); tek başına çalıştır, bellek ister
python gozboya.py && python cevre.py && python arka.py .12
python portre.py ad 2160 60 on        # on | yakin | yan
python banyo.py ad 1.12               # AgX renk, gren -> $O/por/ad.png
```

- **Ten:** gözenek, mikro çizgi, kırışık, çil, kılcal damar; kabartma gerçek geometriye uygulanır.
- **Teller:** 125.000 saç, ince saç çizgisi telleri, kaş, kirpik, 19.000 kirli sakal, 46.000 ayva tüyü.
- **Boyun:** yüz ve boyun ayrı eksenli silindirlerle dokulanır, geçiş renkte yapılır.

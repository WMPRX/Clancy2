# Göl kıyısı – 30 sn'lik gerçekçi sürüm

Filmin son seslendirmesi (süper güç → yorum), Blender/Cycles ile fotoğraf gerçekliğine yakın görünümde. 1920×1080, 60 kare/sn, 30,0 sn.

| Çekim | Süre | Öne çıkan |
|---|---|---|
| S1 | 0–5,5 | Ağaçların arasından ışık huzmeleri, sisli şehir |
| S2 | 5,5–9,1 | Odak gözlerde, arkada huzme |
| S3 | 9,1–13,2 | Çatlak deri eldiven, çizik çelik saat, gözenekli taş |
| S4 | 13,2–18,3 | Suda şehir yansıması, halka dalgalar |
| S5 | 18,3–26,1 | Yakın yüz, geniş diyafram |
| S6 | 26,1–30 | Şehir ölçeği, mavi-gri pus |

## Yöntem
- **Çevre:** her çekim için bir kez, HDR katmanlar hâlinde (uzak, ağaç, yansıma, üç huzme hacmi, ön plan). Dalga, Fresnel, yansıma bozulması, sis, bokeh, AgX renk ve gren kare kare `bir.cpp` içinde hesaplanır.
- **Karakter:** Cycles'ta anahtar kareler (S5 her 10, S2–S3 her 12 karede bir; göz kırpmada her 2 karede bir). Aradaki kareler optik akışla üretilir; yani her kare ayrı ayrı çizilmiş değildir.

## Çalıştırma
Python 3.13 ortamı: `bpy==5.3.1 numpy opencv-python-headless OpenEXR opencolorio`. İnsan varlıkları npm'deki `makehuman-data` paketinden gelir ve depoya konmamıştır.

```bash
export O=/çıktı/klasörü MH=/makehuman-data/d PIS=$O/pis KAD=$PWD/kadran.png
g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC bir.cpp -o bir.so
python lut.py && python kur.py      # renk tablosu, sahne
./a.sh && ./b.sh                    # çevre katmanları, karakter anahtar kareleri
python ses.py ..                    # ses.wav (build/voice gerekir)
python montaj.py film $O/s.mp4 1920 0 30
ffmpeg -i $O/s.mp4 -i $O/ses.wav -c:v copy -c:a aac -b:a 320k -movflags +faststart $O/gol.mp4
```
`a.sh` ve `b.sh` var olan dosyayı atlar; yarıda kesilirse yeniden çalıştırmak yeter. Ekran kartsız 4 çekirdekte toplam birkaç saat sürer.

// Senaryo: tek kaynak. node senaryo.mjs -> script.json. |W| gibi işaretler konuşanı değiştirir (N anlatıcı).
import fs from 'node:fs';
export const VOICES = {
  N: { voice_id: '5nr6ATQepuidiLb6OT3B', speed: 1.05 },   // Ozan Karaca, anlatıcı
  W: { voice_id: 'mF7tIc9VLrznhGooGjaT', speed: 1.0 },    // Walter
  V: { voice_id: 'Q2IX97JeHBY3vNGzgM5s', speed: .98 },    // Başkan Vance
  T: { voice_id: 'uvU9jrgGLWNPeNA4NgNT', speed: 1.12 },   // emekli öğretmen
  R: { voice_id: 'aEJD8mYP0nuof1XHShVY', speed: 1.0 },    // Nora
  A: { voice_id: 'dNjajZuUYmsgcT357Rhg', speed: 1.0 },    // Arthur
  L: { voice_id: 'Q5n6GDIjpN0pLOlycRFT', speed: 1.0 },    // avukat, doktor
};
const L = [], S = (id, o, text, sfx = [], music) => L.push({ id, ...o, text, sfx, music });
const s = (n, w, o = {}) => ({ n, ...(typeof w === 'string' ? { w } : { at: w }), ...o });

// ───────── 1 · KURAL ─────────
S('sabah', { look: 'morning', gap: .45, intro: 1.3 }, `Arthur'un yaşadığı şehirde sabah altıda herkesin boynundaki ince metal halka tık diye sıfırlanır ve ekranda aynı sayı yanar: 1000.`, [s('wind', 0, { d: 5, v: .6 }), s('gong', .25, { v: .6 }), s('click', 'tık', { v: 1.2 }), s('ding', '1000', { v: .6 })], 'gizem');
S('eksilir', { look: 'day', gap: .3 }, `Ağzından çıkan her kelime o sayıyı bir azaltır.`, [s('tick', .3), s('tick', .8), s('tick', 1.3), s('tick', 1.8)], 'ana');
S('ekmek', { look: 'warm', gap: .3 }, `Ekmek istersin, 999 olur.`, [s('pop', '999')]);
S('saka', { look: 'day', gap: .45 }, `Bir şaka yapıp güldürürsün, 980'e inersin.`, [s('kahkaha', .6, { v: .5 }), s('pop', '980')]);
S('sifir', { look: 'day', gap: .7 }, `Sıfıra değdiğin an halkanın kenarındaki kırmızı ışık yanar ve boğazın kilitlenir.`, [s('buzz', 'kırmızı', { v: .7 }), s('kilit', 'kilitlenir')], { at: -.75, to: 'sus' });
S('nefes', { look: 'night', gap: .7 }, `Ertesi sabah altıya kadar tek bir ses bile çıkaramazsın. Fısıldamaya çalışsan boğazından yalnızca hava çıkar.`, [s('wind', 0, { d: 6, v: .5 }), s('nefes', 'yalnızca', { v: .8 })], 'gizem');
S('tabela', { look: 'day', gap: .2 }, `Şehirdeki her duvarda, her otobüs durağında aynı sarı tabela asılıdır:`, [s('whoosh', .1, { v: .5 }), s('pop', 'aynı')], 'ana');
S('tabela2', { look: 'day', gap: .6 }, `"Kullanılmayan kelimeler sabah silinir. Silinmeden paraya çevirin."`, [s('coin', 'paraya', { v: .5 })]);
S('gevezelik', { look: 'night', gap: .25 }, `Millet bu yüzden geceleri ya boş yere gevezelik eder`, [s('babil', .1, { d: 2.4, v: .7 })], 'sinsi');
S('gise', { look: 'night', gap: .5 }, `ya da kelime gişelerine koşar, kalan kelimelerini satıp ekmek parası kazanır.`, [s('run', 0, { d: 1.2, v: .4 }), s('kasa', 'ekmek')]);
S('zengin', { look: 'indoor', gap: .55 }, `Zenginler, avukatlar ve televizyon spikerleri de o kelimeleri satın alıp sabahtan akşama kadar konuşur.`, [s('babil', 'satın', { d: 2.8, v: .6 }), s('whoosh', 'avukatlar', { v: .4 }), s('whoosh', 'televizyon', { v: .4 })], 'lounge');
S('tekkisi', { look: 'day', gap: .6 }, `On yıldır herkesin yaptığını yapmayan tek kişi Arthur'du.`, [s('steps', 0, { d: 3, v: .5 })], 'ana');
S('yuzkelime', { look: 'day', gap: .45 }, `Arthur günde en fazla yüz kelime harcıyor, kalan dokuz yüzü de satmıyordu.`, [s('tick', 'yüz')]);
S('cimri', { look: 'day', gap: .4 }, `Alt Mahalle'de herkes ona "cimri çocuk" derdi. Kimisi aklının biraz kaçık olduğunu düşünürdü.`, [s('boing', 'kaçık', { v: .4 })]);
S('cop', { look: 'dusk', gap: .5 }, `Nasılsa sabah silinecekti. İnsan parasını niye çöpe atardı?`, [s('coin', 'parasını', { v: .5 }), s('coin', 'çöpe', { v: .6 }), s('clink', 'atardı', { v: .5 })]);
S('kimse', { look: 'night', gap: 1.3 }, `Arthur'un o on yıl boyunca aslında ne biriktirdiğini kimse bilmiyordu. Arthur bile.`, [s('wind', 0, { d: 6, v: .4 }), s('glint', -.95, { v: .6 })], [{ at: 0, to: 'gizem' }]);

// ───────── 2 · ŞEHİR ─────────
S('komik', { look: 'day', gap: .35 }, `Şehirdeki günlük hayat dışarıdan bakınca komik görünürdü.`, [s('pop', .5, { v: .5 })], 'gun');
S('firinci', { look: 'warm', gap: .45 }, `Fırıncılar fiyatları kara tahtaya yazar, müşteriler parmağıyla gösterip başını sallardı.`, [s('type', .2, { d: 1.2, v: .3 }), s('pop', 'parmağıyla', { v: .5 })]);
S('ciftler', { look: 'indoor', gap: .75 }, `Çiftler kavga edecekleri zaman salonun ortasında bağırmaz, mutfak kapısının altından katlanmış notlar iterdi.`, [s('kagit', 'katlanmış'), s('kagit', 'iterdi'), s('kagit', -.55)]);
S('doktor', { look: 'indoor', gap: .55 }, `Doktorlar lafı hiç uzatmazdı: |L|"Ateşin var. İki gün yat. Şurubu al."`, [s('pop', 'şurubu', { v: .5 })]);
S('ogretmen', { look: 'indoor', gap: .5 }, `Öğretmenler derste her kelimeyi hesaplayarak konuşurdu: |T|"Defter aç. Sayfa yirmi."`, [s('knock', .15, { v: .4 }), s('kagit', 'sayfa', { v: .8 })]);
S('uzunsoru', { look: 'indoor', gap: .6 }, `Uzun soru soran öğrenciye kimse iyi gözle bakmazdı, çünkü cevap öğretmenin bütün öğleden sonrasını bitirebilirdi.`, [s('scratch', 'kimse', { v: .4 })]);
S('kavga', { look: 'day', gap: .3 }, `Sokakta tartışan iki adamdan biri lafının ortasında kilitlenince diğeri sırıtarak yürüyüp giderdi.`, [s('babil', 0, { d: 1.9, v: .8 }), s('buzz', 'kilitlenince', { v: .6 })]);
S('kaldirim', { look: 'day', gap: .9 }, `Kilitlenen de kaldırımda elini kolunu sallayıp dururdu.`, [s('whoosh', .5, { v: .3 }), s('whoosh', 1.1, { v: .3 })], { at: -.6, to: 'sus' });

// ───────── 3 · DEDE ─────────
S('dede', { look: 'sunset', gap: .4 }, `Arthur bu düzene karşı durmayı on iki yaşında dedesinden öğrendi.`, [s('room', 0, { d: 4, v: .4 })], 'umut');
S('atolye', { look: 'warm', gap: .45 }, `Dedesi Walter eskiden saat kulesinin altındaki atölyede çalışmıştı. Boyunlardaki sayaçların ilk parçalarını birleştiren ustalardan biriydi.`, [s('saat', 0, { d: 7, v: .5 }), s('clink', 'birleştiren', { v: .5 })]);
S('cikarildi', { look: 'storm', gap: .6 }, `İşten çıkarılınca Alt Mahalle'de küçük bir eve yerleşmişti.`, [s('slam', .1, { v: .5 }), s('rain', 0, { d: 5, v: .5 })]);
S('pekkon', { look: 'indoor', gap: .7 }, `Walter pek konuşmazdı. Gün boyu söyledikleri birkaç kelimeyi geçmezdi: |W|"Ye." "Otur." "Yaz." "Acele etme."`, [s('pop', 'ye', { v: .4 }), s('pop', 'otur', { v: .4 }), s('pop', 'yaz', { v: .4 })]);
S('kurallar', { look: 'warm', gap: .35 }, `Arthur'un on iki yaşına bastığı akşam dedesi onu masaya oturttu ve eski bir defterin kenarına iki kısa kural yazdı:`, [s('kalem', 'yazdı', { v: .8 })], 'gizem');
S('kural12', { look: 'warm', gap: .8 }, `Günde yüz kelimeyi geçme. Gişeye tek kelime bile satma.`, [s('kalem', 0, { v: .7 }), s('kalem', 'gişeye', { v: .7 })]);
S('neden', { look: 'warm', gap: 1.1 }, `"Neden?" diye itiraz etti Arthur. Walter masanın öbür ucundan uzun uzun baktı ve tek kelime etti: |W|"Lazım."`, [s('saat', 1.4, { d: 4, v: .5 })], { at: -1.7, to: 'sus' });
S('zor', { look: 'indoor', gap: .3 }, `İlk yıllar çok zor geçti. Okulda çocuklar Arthur'u kızdırmak için uğraşırdı.`, [s('kahkaha', 'çocuklar', { v: .4 })], 'sinsi');
S('ense', { look: 'indoor', gap: .4 }, `Biri ensesine vurur, diğeri defterini saklar, sonra gülerek sayacının düşmesini beklerlerdi.`, [s('sapla', 'vurur', { v: .8 }), s('whoosh', 'saklar', { v: .4 }), s('kahkaha', 'gülerek', { v: .5 })]);
S('yumruk', { look: 'indoor', gap: .4 }, `Arthur tartışmaya girse sayacı eriyecekti. Yumruğunu sıkar, ağzını açmadan sırasına otururdu.`, [s('heart', 'yumruğunu', { v: .7 }), s('heart', 'ağzını', { v: .6 })]);
S('dokuzyuz', { look: 'indoor', gap: .7 }, `Bazı çocuklar ona "Dokuz Yüz" lakabını taktı.`, [s('kahkaha', 1.2, { v: .4 })]);
S('nora1', { look: 'warm', gap: .35 }, `Alt kattaki fırında çalışan Nora da onu anlamaya çalışırdı. Arthur her sabah tek bir somun ekmek alırdı.`, [s('zil', .05, { v: .6 })], 'umut');
S('nora2', { look: 'warm', gap: .5 }, `Nora bazen sıcak bir poğaça uzatıp laf açardı: |R|"Bugün hava çok soğuk, sizin ev ısınıyor mu?"`, [s('pop', 'poğaça', { v: .4 })]);
S('nora3', { look: 'warm', gap: .7 }, `Arthur gülümser, peçeteye "İyi" yazıp tezgâha bırakır ve çıkardı. Nora onu utangaç sanıyordu.`, [s('kalem', 'peçeteye', { v: .6 }), s('zil', 'çıkardı', { v: .5 })]);

// ───────── 4 · HASTALIK ─────────
S('zaturre', { look: 'night', gap: .45 }, `Arthur on altı yaşında ağır bir zatürre geçirdi. İki hafta ateşler içinde yattı.`, [s('rain', 0, { d: 7, v: .5 }), s('okuruk', 1.4, { v: .6 })], 'huzun');
S('ilac', { look: 'night', gap: .45 }, `Doktorun yazdığı ilaçlar iki aylık kazançtan pahalıydı. Arthur çoğu zaman uyuduğu için ağzından tek hece bile çıkmıyordu.`, [s('clink', 'ilaçlar', { v: .5 })]);
S('yorgun', { look: 'morning', gap: .7 }, `Sonunda ayağa kalktığında dedesinin yüzünde tuhaf bir yorgunluk vardı.`, []);
S('kirmiziw', { look: 'day', gap: .7 }, `Sonra bir şeyi fark etti: Walter'ın halkası artık her gün öğlen olmadan kırmızı yanıyordu.`, [s('saat', 0, { d: 3, v: .4 }), s('buzz', 'kırmızı', { v: .45 })], [{ at: 0, to: 'huzun' }]);
S('gisew', { look: 'morning', gap: .6 }, `Dedesi bir ay boyunca sabah erkenden gişeye gidip kelimelerini satmış, eczanenin borcunu öyle kapatmıştı.`, [s('kasa', 'satmış', { v: .6 }), s('coin', 'kapatmıştı', { v: .4 })]);
S('dusundu', { look: 'warm', gap: .5 }, `Arthur o gün ilk kez kendi kelimelerini satmayı düşündü.`, [s('coin', 1.0, { v: .4 })]);
S('bozma', { look: 'warm', gap: 1.4 }, `Arthur masadaki bozuklukları sayarken Walter elini onun bileğine koydu, başını iki yana salladı ve gözlerinin içine baktı: |W|"Bozma."`, [s('coin', .4, { v: .4 }), s('coin', 1.1, { v: .3 }), s('thud', 'bileğine', { v: .3 })], { at: -2.1, to: 'sus' });

// ───────── 5 · YILLAR ─────────
S('yillar', { look: 'day', gap: .5 }, `Yıllar böyle aktı. Arthur yirmi iki yaşında mahalledeki bisikletçide çıraklık yapıyordu.`, [s('cark', .4, { v: .5 }), s('clink', 'çıraklık', { v: .4 })], 'gun');
S('ekranbak', { look: 'night', gap: .45 }, `Gece yatmadan önce boynundaki ekrana bakardı: 920. Bazen 945.`, [s('pop', '920', { v: .5 }), s('pop', '945', { v: .5 })]);
S('onyil', { look: 'day', gap: .8 }, `On yıl boyunca bir gün bile dokuz yüzün altına düşmedi, gişenin kapısından bir kez bile içeri girmedi.`, [s('steps', 0, { d: 5, v: .4 })]);
S('pazartesi', { look: 'morning', gap: .8 }, `Her şey o pazartesi sabahı değişti.`, [s('gong', .2, { v: .7 })], [{ at: 0, to: 'gerilim' }]);

// ───────── 6 · VANCE ─────────
S('vance1', { look: 'morning', gap: .4 }, `Meydandaki dev ekranda Başkan Vance göründü.`, [s('fanfar', .5, { v: .5 })], 'lounge');
S('vance2', { look: 'indoor', gap: .55 }, `Vance ile meclis üyelerinin gişelerden her ay binlerce kelime topladığı söylenirdi. Bu yüzden konuşurken hiç acele etmezlerdi.`, [s('kasa', 'binlerce', { v: .5 })]);
S('vance3', { look: 'indoor', gap: .4 }, `Vance yarım saat boyunca çayını yudumlayıp havadan sudan bahsetti, sonra asıl haberi verdi:`, [s('slurp', 'yudumlayıp', { v: .8 }), s('clink', 'havadan', { v: .5 })], { at: -.6, to: 'sus' });
S('yikim', { look: 'morning', gap: .5 }, `Alt Mahalle'deki evler eskiydi ve perşembe gecesi yıkılacaktı. Yerine büyük bir park ve cam ofisler yapılacaktı.`, [s('boom', 'yıkılacaktı', { v: .8 }), s('rise', 'cam', { v: .4 })], 'karanlik');
S('ucgun', { look: 'morning', gap: .6 }, `Herkesin eşyalarını toplamak için üç günü vardı.`, [s('boom', 'üç', { v: .5 })]);
S('karisti', { look: 'morning', gap: .3 }, `Meydan bir anda karıştı. İnsanlar bağırmaya başladı.`, [s('crowd', 0, { d: 5, v: 1.3 })], 'kosu');
S('kirmizilar', { look: 'dusk', gap: .8 }, `Beş dakika geçmeden bağıranların boğazı kilitlendi, kalabalığın içinde kırmızı ışıklar tek tek yandı.`, [s('crowd', 0, { d: 2.4, v: 1.2 }), s('kilit', 'kilitlendi', { v: .9 }), s('beep1', 'kırmızı'), s('beep1', 'ışıklar'), s('beep1', 'tek'), s('beep1', 'yandı')], { w: 'kilitlendi', to: 'gerilim' });
S('ogretmen1', { look: 'morning', gap: .3 }, `Emekli bir öğretmen, elinde sararmış bir kitapçıkla bir bankın üstüne çıktı. Sayacında yalnızca otuz iki kelime kalmıştı. Hızlı hızlı konuştu:`, [s('step', 'üstüne', { v: .8 })], [{ at: 0, to: 'gizem' }]);
S('tuzuk1', { look: 'morning', gap: .2 }, `|T|"Kuruluş tüzüğü. Yüz yıl önce yazılan madde hâlâ geçerli.`, []);
S('tuzuk2', { look: 'morning', gap: .2 }, `|T|Perşembe akşamı sekizde bir vatandaş meydandaki kürsüye çıkıp tüzüğün koruma maddesini baştan sona okuyabilir. Avukatların sorularına da tek başına cevap verirse yıkım durur."`, [s('riser', -1.6, { d: 1.5, v: .4 })]);
S('kilitlendi', { look: 'morning', gap: .9 }, `Son kelimeyi söyler söylemez boğazı kilitlendi.`, [s('buzz', .05, { v: .6 }), s('kilit', 'kilitlendi')], { at: 0, to: 'sus' });
S('kahkaha', { look: 'indoor', gap: .45 }, `Ertesi sabah Başkan Vance televizyonda kahkaha attı. O maddeyi bilen çoktu ama kullanabilen çıkmamıştı.`, [s('gulus', .8, { v: .9 })], 'lounge');
S('dortbin', { look: 'indoor', gap: .5 }, `Çünkü koruma maddesi tam dört bin iki yüz kelimeydi.`, [s('kagit', .4), s('thud', 'dört', { v: .7 })]);
S('onbin', { look: 'indoor', gap: .45 }, `Başkanın avukatları itiraz edip soru yağmuruna tutunca konuşma sekiz bin, hatta on bin kelimeyi bulabiliyordu.`, [s('babil', 0, { d: 5, v: .6 }), s('pop', 'sekiz', { v: .5 }), s('pop', 'hatta', { v: .6 })]);
S('indirilen', { look: 'dusk', gap: .7 }, `Bin kelimelik hakkı olan bir vatandaş daha dördüncü sayfaya gelemeden kilitlenip sahneden indiriliyordu.`, [s('buzz', 'kilitlenip', { v: .7 }), s('steps', 'sahneden', { d: 1.4, v: .5 })]);
S('ikikat', { look: 'day', gap: .4 }, `Vance işi iyice sağlama almak için salıdan perşembeye kadar bütün gişelerde fiyatları iki katına çıkardı.`, [s('kasa', 'iki', { v: .9 }), s('pop', 'fiyatları', { v: .5 })], 'sinsi');
S('sira', { look: 'dusk', gap: .45 }, `Paraya sıkışan mahalleli sıraya girip kelimelerini sattı.`, [s('kasa', 'sattı', { v: .6 }), s('steps', 0, { d: 2.5, v: .3 })]);
S('teksos', { look: 'dusk', gap: .8 }, `Vance, perşembe akşamı meydanda itiraz edecek tek bir ses bile kalsın istemiyordu.`, [s('wind', 0, { d: 5, v: .6 })], 'karanlik');

// ───────── 7 · SIR ─────────
S('carsamba', { look: 'warm', gap: .5 }, `Çarşamba gecesi Arthur eve döndüğünde mutfağın ışığı açıktı. Walter masanın başında oturuyordu.`, [s('door', .1, { v: .6 }), s('saat', 0, { d: 6, v: .4 })], { at: 0, to: 'sus' });
S('defter', { look: 'warm', gap: .5 }, `Önünde deri kaplı, köşeleri yıpranmış kalın bir defter vardı. Yıllardır sakladığı o defteri ilk kez Arthur'un önüne itti.`, [s('surt', 'önüne', { v: .7 })], 'gizem');
S('planlar', { look: 'warm', gap: .6 }, `Sararmış sayfalarda kurşun kalemle çizilmiş devreler, dişliler ve eski saat kulesinin damgası vardı. Bunlar, sayaçların kırk yıl önce çizilmiş ilk planlarıydı.`, [s('kagit', .05), s('kagit', 'dişliler'), s('kagit', 'bunlar')]);
S('bogaz', { look: 'warm', gap: .45 }, `Walter boğazını temizledi. Yılların sessizliğinden sonra sesi çatallı çıktı ama bu kez kendini tutmadı:`, [s('ohom', .35, { v: .7 })]);
S('yalan', { look: 'warm', gap: .5 }, `|W|"Sabah silinir yazısı yalan, Arthur. Sabah olunca ekran sadece günlük bin hakkını gösterir.`, [s('boom', 'yalan', { v: .5 })]);
S('hafiza', { look: 'warm', gap: .6 }, `|W|Gişeye tek kelime bile satmadıysan ve günü dokuz yüzün üstünde bitirdiysen, o gece kalan kelimelerin iç hafızaya yazılır."`, [s('glint', 'iç', { v: .5 })]);
S('nereye', { look: 'warm', gap: .5 }, `Arthur donup kaldı. |A|"Nereye yazılır?"`, []);
S('icine', { look: 'warm', gap: .5 }, `|W|"Boynundaki halkanın içine. Kimse görmez. Sıfıra indiğinde kilit devreye girmez, onun yerine içerideki sayı yanar.`, [s('cark', .2, { v: .5 }), s('glint', 'yanar', { v: .6 })]);
S('zenginbilir', { look: 'indoor', gap: .5 }, `|W|Zenginlerin çocukları bunu bilir. Televizyondaki adamlar gişeden aldıkları kelimelerle konuşmuyor, kendi birikimlerini harcıyorlar.`, [s('kahkaha', .3, { v: .3 }), s('whoosh', 'televizyondaki', { v: .4 })]);
S('yoksul', { look: 'night', gap: .7 }, `|W|Yoksullara da 'sabah silinir' diye tabela asıyorlar ki millet akşamdan gişeye koşsun, birikimini sıfırlasın. Bir kez bile satarsan iç hafıza silinir."`, [s('knock', 'tabela', { v: .6 }), s('run', 'koşsun', { d: 1.2, v: .5 }), s('buzz', -1.0, { v: .4 })]);
S('pekisen', { look: 'warm', gap: .8 }, `Arthur'un gözleri deftere, sonra dedesinin boynuna kaydı. |A|"Peki sen?"`, [], { at: 0, to: 'huzun' });
S('hastalandi', { look: 'warm', gap: .6 }, `Walter acı acı gülümsedi. |W|"Sen hastalandığında yirmi beş yıllık birikimim vardı. İlaç parasını denkleştiremeyince gişeye gittim. İlk kelimeyi sattığım an hepsi silindi.`, [s('kasa', 'sattığım', { v: .4 }), s('silin', 'hepsi', { v: .7 })]);
S('pisman', { look: 'warm', gap: 1.1 }, `|W|Pişman değilim. Ama senin on yılın duruyor."`, [], { at: -1.3, to: 'sus' });
S('hesap', { look: 'warm', gap: .4 }, `Arthur yutkundu. Kalbi küt küt atmaya başladı. Hızlıca hesap yaptı.`, [s('heart', 'kalbi'), s('heart', 'küt', { at: .6 }), s('heart', 'hızlıca')], 'gerilim');
S('hesap2', { look: 'warm', gap: .5 }, `On yıl, yaklaşık üç bin altı yüz elli gün ederdi. Yuvarlak hesap üç bin altı yüz gün olsun. Her gün en az dokuz yüz kelime kenara koyduysa...`, [s('kalem', .3), s('kalem', 'yuvarlak'), s('kalem', 'her')]);
S('ucmilyon', { look: 'warm', gap: 1.0 }, `Bu, üç milyon iki yüz kırk binden fazla kelime demekti. Üç milyon!`, [s('riser', 0, { d: 1.2, v: .4 }), s('boom', -1.9, { v: .7 })], { at: -1.0, to: 'sus' });
S('yarin', { look: 'warm', gap: 1.0 }, `Walter elini defterin üzerine koydu. |W|"Yarın akşam sekizde kürsüye çıkacaksın. Sıfıra inince korkma. Nefes al ve okumaya devam et."`, [s('thud', 'üzerine', { v: .4 })], 'umut');

// ───────── 8 · KÜRSÜ ─────────
S('meydan', { look: 'dusk', gap: .4 }, `Perşembe akşamı saat sekize çeyrek kala Alt Mahalle meydanı tıklım tıklımdı.`, [s('crowd', 0, { d: 6, v: .4 }), s('gong', .3, { v: .5 })], 'gerilim');
S('cogukirmizi', { look: 'dusk', gap: .5 }, `Çoğu kişinin boynundaki ışık kırmızıydı. Ya gün içinde bağırıp kelimelerini bitirmişler ya da iki kat paraya kanıp gişede satmışlardı.`, [s('beep1', 'ışık', { v: .5 })]);
S('noraon', { look: 'dusk', gap: .5 }, `Nora en ön sırada Walter'ın koluna girmiş, endişeyle sahneye bakıyordu.`, []);
S('kursu', { look: 'dusk', gap: .6 }, `Arthur tahta merdivenleri çıkıp pirinç kürsünün arkasına geçti. Cam muhafazasından çıkarılan kuruluş tüzüğü önünde açık duruyordu.`, [s('tahta', 0, { d: 2, v: .9 }), s('kagit', 'açık', { v: .6 })]);
S('balkon', { look: 'dusk', gap: .5 }, `Belediye binasının balkonunda Başkan Vance ve altı avukatı vardı. Her avukatın sayacında gişeden yeni alınmış binlerce kelime hazır bekliyordu.`, [s('beep1', 'binlerce', { v: .5 })], 'karanlik');
S('cesur', { look: 'dusk', gap: .7 }, `Vance mikrofonuna eğilip gülümsedi: |V|"Bir cesurumuz daha çıktı. Bakalım kaç dakika sürecek?"`, [s('cizirti', .8, { v: .5 })]);
S('ilkcumle', { look: 'dusk', gap: .5 }, `Arthur boğazını temizledi ve tüzüğün ilk cümlesini okudu. Sesi meydandaki hoparlörlerde yankılandı.`, [s('ohom', .4, { v: .5 }), s('cizirti', 'hoparlörlerde', { v: .3 })], 'gerilim');
S('inmeye', { look: 'dusk', gap: .6 }, `Boynundaki beyaz sayılar inmeye başladı: 999, 998, 997.`, [s('tick', '999', { v: 1.2 }), s('tick', '998', { v: 1.2 }), s('tick', '997', { v: 1.2 })]);
S('besyuz', { look: 'dusk', gap: .4 }, `Kimse kıpırdamıyordu. Arthur sakin bir tonda sayfaları çevirdi. Beş yüzüncü kelimede avukatlar devreye girdi.`, [s('kagit', 'çevirdi'), s('beep1', 'avukatlar', { v: .7 })]);
S('itiraz', { look: 'dusk', gap: .4 }, `Arthur kurallar gereği her itirazı yanıtlamak zorundaydı. Bir avukat üçüncü maddeyi sordu. Bir başkası yüz yıl önceki imza tarihini sorguladı.`, [s('whip', 'bir', { v: .4 }), s('whip', 'başkası', { v: .4 })], 'kosu');
S('ikiavukat', { look: 'dusk', gap: .5 }, `İki avukat arka arkaya aynı cümleyi tekrarlatıp durdu. Amaçları belliydi: Arthur'un bin kelimesini erkenden bitirmek.`, [s('babil', 0, { d: 2.8, v: .7 })]);
S('hizla', { look: 'dusk', gap: .5 }, `Arthur her soruya kısa ve net cevap verip okumaya döndü. Sayılar hızla düştü. 200. 120. 40.`, [s('thud', '200', { v: .7 }), s('thud', '120', { v: .8 }), s('thud', '40', { v: 1 })], { at: 0, to: 'gerilim' });
S('alkis', { look: 'dusk', gap: .5 }, `Başkan Vance balkonun korkuluğuna yaklaştı ve ağır ağır alkışlamaya başladı.`, [s('alkis1', 'ağır'), s('alkis1', 'ağır', { at: .75 }), s('alkis1', 'ağır', { at: 1.5 }), s('alkis1', 'ağır', { at: 2.2 })], { at: 0, to: 'sus' });
S('guzel', { look: 'dusk', gap: .7 }, `|V|"Güzel denedin delikanlı," |N|dedi mikrofona. |V|"Ama önünde daha on sayfa var. Deden gibi sen de birazdan susacaksın."`, [], 'karanlik');
S('ic', { look: 'dusk', gap: .7 }, `Meydandan derin bir iç çekiş yükseldi. Nora gözlerini kapattı.`, [s('iccek', .5, { v: .8 })]);
S('uciki', { look: 'dusk', gap: 1.0 }, `Sayaçta son sayılar göründü: 3, 2, 1, 0.`, [s('heart', '3'), s('heart', '2'), s('heart', '1'), s('boom', '0', { v: .7 })], { at: -1.4, to: 'sus' });
S('sustu', { look: 'dusk', gap: .8 }, `Herkes sustu. Güvenlik görevlileri sahneye doğru bir adım attı. Vance zaferle gülümsüyordu.`, [s('wind', 0, { d: 7, v: .6 }), s('step', 'adım', { v: 1.1 })]);
S('nefesaldi', { look: 'dusk', gap: .6 }, `Arthur derin bir nefes aldı, parmağını bir sonraki satıra koydu ve sesini hiç alçaltmadan okumaya devam etti.`, [s('iccek', .3, { v: .7 })]);
S('yanmadi', { look: 'dusk', gap: .9 }, `Kırmızı ışık yanmadı. Boğazı kilitlenmedi.`, [s('heart', .1), s('heart', 1.0), s('heart', 1.9)]);
S('altin', { look: 'dusk', gap: 1.5 }, `Meydandaki dev ekran Arthur'un boynuna yaklaştı. Beyaz sıfır söndü ve metal halkanın bütün ön yüzünde yedi haneli, altın sarısı bir sayı yandı: 3.241.480.`, [s('riser', 'metal', { d: 2.6, v: .5 }), s('altin', 'altın'), s('boom', '3.241', { v: .6 })], { w: '3.241', at: -.1, to: 'zafer' });
S('birkelime', { look: 'dusk', gap: .7 }, `Arthur bir kelime daha okudu. Sayı 3.241.479 oldu.`, [s('tick', '3.241', { v: 1.4 })]);
S('buz', { look: 'dusk', gap: .5 }, `Meydan buz kesti. Alt Mahalle'de kimse o halkalarda yedi haneli bir ekran olduğunu bilmiyordu.`, [s('iccek', .1, { v: .7 })]);
S('mikrofon', { look: 'dusk', gap: .7 }, `Başkan Vance'in gülümsemesi yüzünde dondu, mikrofon elinden kayıp düştü.`, [s('mikdus', 'düştü')], { at: -.9, to: 'sus' });
S('imkansiz', { look: 'dusk', gap: .8 }, `Avukatlardan biri ekrana yaklaşıp gözlüğünü düzeltti: |L|"Bu imkânsız..."`, [s('glint', 'gözlüğünü', { v: .5 })]);
S('durmadi', { look: 'night', gap: .5 }, `Arthur durmadı. Bir buçuk saat boyunca koruma maddesini tek bir harf atlamadan okudu, her soruyu tek tek cevapladı.`, [s('kagit', .3), s('kagit', 'koruma'), s('kagit', 'soruyu')], 'zafer');
S('defterc', { look: 'night', gap: .5 }, `Madde bitince tüzüğü kenara koyup dedesinin deri kaplı defterini çıkardı.`, [s('surt', 'kenara', { v: .5 }), s('thud', 'defterini', { v: .5 })]);
S('bitmedi', { look: 'night', gap: 1.0 }, `|A|"Bitmedi," |N|dedi.`, [], { at: 0, to: 'sus' });

// ───────── 9 · GERÇEK ─────────
S('gercek', { look: 'night', gap: .5 }, `Ve şehir, gerçeği ilk kez bütün hoparlörlerden duydu. Arthur saat kulesindeki planları ve gişelerde birikimlerin nasıl silindiğini anlattı.`, [s('cizirti', .3, { v: .4 })], 'zafer');
S('gercek2', { look: 'night', gap: .6 }, `Başkan Vance ile meclis üyelerinin kendi çocuklarını neden bu masala inandırmadığını açıkladı. Defterdeki sayıları, tarihleri ve imza sahiplerini tek tek okudu.`, [s('kagit', 'defterdeki')]);
S('yuzdebir', { look: 'night', gap: .9 }, `Konuşması bittiğinde boynundaki altın sayı 3.229.410'u gösteriyordu. Üç milyondan fazla kelimenin yüzde birini bile harcamamıştı.`, [s('altin', '3.229', { v: .6 })]);
S('guvenlik', { look: 'night', gap: .7 }, `Saat ona doğru güvenlik görevlileri silahlarını ve coplarını indirip birbirlerine baktı. Çoğunun boynundaki ışık kırmızı yanıyordu, çünkü Vance onlara maaşlarını kelimelerini satmaları şartıyla ödüyordu.`, [s('tahtadus', 'indirip', { v: .7 }), s('beep1', 'kırmızı', { v: .5 })], 'umut');
S('iptal', { look: 'night', gap: .7 }, `Alt Mahalle'deki yıkım o gece resmen iptal edildi.`, [s('gavel', 'iptal'), s('cheer', 'edildi', { d: 2.4, v: .5 })]);
S('sivisti', { look: 'night', gap: .4 }, `Başkan Vance balkon kapısından kimseye görünmeden sıvıştı.`, [s('door', .8, { v: .5 }), s('steps', 1.3, { d: 1.6, v: .5 })], 'sinsi');
S('istifa', { look: 'morning', gap: .9 }, `Ertesi gün avukatları da istifa dilekçelerini bırakıp şehirden ayrıldı. Ellerindeki kelimeler itibarlarını kurtarmaya yetmiyordu.`, [s('kagit', 'dilekçelerini'), s('engine', 'şehirden', { d: 2.5, v: .5 })]);

// ───────── 10 · SON ─────────
S('sokuldu', { look: 'day', gap: .5 }, `İki hafta sonra şehrin her köşesindeki sarı tabelalar söküldü.`, [s('gicir', 1.0, { v: .5 }), s('crash', 'söküldü', { v: .5 })], 'umut');
S('tartiyordu', { look: 'day', gap: .6 }, `İnsanlar artık gişelere koşmuyor, konuşurken cümlelerini tartıyordu. Birbirlerine bağırmak yerine sessizliklerini bir hazine gibi saklıyorlardı.`, [s('glint', 'hazine', { v: .4 })]);
S('cumartesi', { look: 'sunset', gap: .5 }, `Bir cumartesi öğleden sonra Arthur alt kattaki fırına indi. Nora iki sıcak çay alıp pencere kenarındaki masaya oturdu.`, [s('zil', .2, { v: .5 }), s('clink', 'çay', { v: .5 })]);
S('soyleyecek', { look: 'sunset', gap: .8 }, `Arthur'un boynunda hafifçe parlayan altın sayılara bakıp güldü: |R|"Yıllardır bana peçeteye tek kelime yazıp durdun. Şimdi söyleyecek bir şeyin var mı?"`, []);
S('yudum', { look: 'sunset', gap: .5 }, `Arthur çayından bir yudum aldı. İlk kez sayacına bakmadan, acele etmeden konuşmaya başladı.`, [s('slurp', 'yudum', { v: .6 })]);
S('hicsusmadi', { look: 'dusk', gap: 2.0 }, `Hava kararana kadar da hiç susmadı.`, [s('babil', 'susmadı', { d: 2.4, v: .3 })]);
S('soru1', { look: 'night', gap: .5 }, `Sen bu şehirde yaşasaydın ne yapardın?`, [s('wind', 0, { d: 4, v: .4 })], 'gizem');
S('soru2', { look: 'night', gap: 3.2 }, `Kalan kelimelerini her akşam satar mıydın, yoksa on yıl susup sıranın sana gelmesini mi beklerdin?`, [s('click', -2.7, { v: 1.2 }), s('ding', -2.55, { v: .5 })], { at: -2.6, to: 'son' });

// ───────── yazım ─────────
const parts = t => { const o = []; let v = 'N'; for (const q of t.split(/(\|[A-Z]\|)/)) { const m = q.match(/^\|([A-Z])\|$/); if (m) v = m[1]; else if (q.trim()) o.push({ v, t: q.trim() }); } return o; };
const scenes = L.map(({ text, sfx, music, intro, ...c }) => ({ ...c, ...(intro ? { lead: intro } : {}), parts: parts(text), say: parts(text).map(p => p.t).join(' '), sfx: sfx, ...(music ? { music } : {}) }));
const norm = t => t.replace(/[“”"‘’'«»]/g, m => m === "'" || m === '’' ? "'" : '').replace(/\s+/g, ' ').trim();
const src = norm(fs.readFileSync(new URL('./metin.txt', import.meta.url), 'utf8')), mine = norm(scenes.map(q => q.say).join(' ')); const A = src.replace(/'/g, '').split(' '), B = mine.replace(/'/g, '').split(' '); let bad = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) { console.error(`METİN FARKI ${i}: "${A.slice(i - 3, i + 5).join(' ')}" ≠ "${B.slice(i - 3, i + 5).join(' ')}"`); bad = 1; break; } console.log(bad ? 'metin eşleşmiyor' : `metin birebir aynı: ${A.length} sözcük, ${scenes.length} sahne`);
fs.writeFileSync(new URL('./script.json', import.meta.url), JSON.stringify({ title: 'Bin Kelime', lang: 'tr', fps: 60, size: [1920, 1080], voices: VOICES, scenes }, null, 1));

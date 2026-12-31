// Oynanış ayarları tek yerde. Uzunluk metre, süre saniye.
export const AYAR = {
  tur: 3, rakip: 5, pistYari: 15,
  hiz: 30, turboHiz: 41, ivme: 20, donus: 1.35, yerCekimi: 15,
  turboHarca: 0.3, driftDoldur: 0.24, halkaDoldur: 0.3, ucusDoldur: 0.3,
};
export const ZORLUK = { kolay: { ad: 'Kolay', guc: 0.86 }, orta: { ad: 'Orta', guc: 0.95 }, zor: { ad: 'Zor', guc: 1.02 } };
export const RENKLER = [
  { ad: 'Mercan', govde: 0xff5436, yelek: 0xffd23f }, { ad: 'Limon', govde: 0xffd21f, yelek: 0x20242c },
  { ad: 'Beyaz', govde: 0xf6f8f8, yelek: 0xff5436 }, { ad: 'Nane', govde: 0x14c79a, yelek: 0xf6f8f8 },
];
export const RAKIPLER = [
  { ad: 'Deniz', govde: 0x2457ff, yelek: 0xffffff }, { ad: 'Rüzgâr', govde: 0xe9308f, yelek: 0x222831 },
  { ad: 'Poyraz', govde: 0x23272f, yelek: 0xff8a1f }, { ad: 'Yakamoz', govde: 0x7ad321, yelek: 0x1c2f6b }, { ad: 'Lodos', govde: 0xff8a1f, yelek: 0x1b8fb0 },
];

// Bin Kelime: görüntü. Zamanı timeline.json (gerçek ses) belirler; sahneler bölümlere ayrıldı.
import { hud } from 'toon/overlay.js'; import { cast } from './kadro.js';
import * as b1 from './sahne/b1.js'; import * as b2 from './sahne/b2.js'; import * as b3 from './sahne/b3.js'; import * as b4 from './sahne/b4.js'; import * as b5 from './sahne/b5.js'; import * as b6 from './sahne/b6.js'; import * as b7 from './sahne/b7.js'; import * as b8 from './sahne/b8.js'; import * as b9 from './sahne/b9.js';
export { cast }; export const look = 'day';
export const scenes = Object.assign({}, ...[b1, b2, b3, b4, b5, b6, b7, b8, b9].map(b => b.S));
export async function preload() { for (const [u, r] of [['latin', 'U+0000-00FF,U+0131,U+2000-206F'], ['latin-ext', 'U+0100-0130,U+0132-02BA,U+1E00-1EFF']]) document.fonts.add(await new FontFace('Caveat', `url(/assets/fonts/caveat-${u}-700-normal.woff2)`, { weight: '700', unicodeRange: r }).load()); }
export function overlay(c, W, H, x, T) { if (x.hud) hud(c, W, H, x.hud, T); }

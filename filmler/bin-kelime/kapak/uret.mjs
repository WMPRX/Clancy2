// node kapak/uret.mjs <çıktı.png> [yükseklik] : kapak karesini çizer
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { open } from '../motor/scripts/lib.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), [out, h = 1080] = process.argv.slice(2);
const q = await open(D, { h, fps: 60, nmin: +h > 700 ? 16 : 6, nmax: 16, shadow: 4096 }, (i, b) => fs.writeFileSync(out, b)); console.log(await q.p.evaluate(() => grab(30, 'image/png'))); await q.close(); process.exit(0);

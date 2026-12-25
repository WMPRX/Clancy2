// node preview.mjs <proje> : live player in your own browser
import { serve, filmDir } from './lib.mjs'; process.env.PORT ??= '4173'; const { port } = await serve(filmDir()); console.log(`http://127.0.0.1:${port}/engine/player.html?h=540&nmin=2&nmax=6   (Ctrl+C ile kapat)`);

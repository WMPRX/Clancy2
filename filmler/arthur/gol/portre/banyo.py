# portre banyosu: arka plan + AgX + hafif ışıma, gren. python banyo.py ad [poz] [arka plan x]
import sys, os, numpy as np, cv2; os.environ.setdefault('O', '..'); import montaj as m
PO = m.O + 'por/'; ad = sys.argv[1]; poz = float(sys.argv[2]) if len(sys.argv) > 2 else 1.; c = m.exr(PO + ad + '.exr'); H, W = c.shape[:2]; 
i = c[..., :3]; i = i + .035 * (cv2.GaussianBlur(np.clip(i, 0, 4), (0, 0), W * .012) - i); i = i * poz; yy, xx = np.mgrid[0:H, 0:W]; i = i * (1 - .22 * np.clip(((xx / W - .5) ** 2 + (yy / H - .5) ** 2) / .5, 0, 1) ** 1.3)[..., None]
L = np.load(m.O + 'lut.npy'); n = 65; s = np.clip((np.log2(np.maximum(i, 1e-6)) + 10) / 16.5, 0, 1) * (n - 1); j = np.minimum(s.astype(int), n - 2); f = (s - j); o = 0
for A in range(8): e = [(A >> t) & 1 for t in range(3)]; g = np.prod([f[..., t] if e[t] else 1 - f[..., t] for t in range(3)], 0); o = o + g[..., None] * L[j[..., 0] + e[0], j[..., 1] + e[1], j[..., 2] + e[2]]
g = np.random.default_rng(1).normal(size=(H, W, 1)); g = cv2.GaussianBlur(g.astype(np.float32), (0, 0), .7)[..., None]; o = np.clip(o + g * .008, 0, 1); cv2.imwrite(PO + ad + '.png', (o * 255 + .5).astype(np.uint8)[..., ::-1])

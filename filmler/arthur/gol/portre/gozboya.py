# iris + göz akı (önden izdüşüm, 16 mm yarıçap)
import numpy as np, cv2, os
PO = os.environ['O'] + '/por/'; N = 2560; R = 16.; y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = (x / N - .5) * 2 * R; y = -(y / N - .5) * 2 * R; r = np.hypot(x, y); a = np.arctan2(y, x); g = np.random.default_rng(4); sm = lambda v, p, q: (lambda t: t * t * (3 - 2 * t))(np.clip((v - p) / (q - p), 0, 1))
def aci(n, s, yum=0): v = np.random.default_rng(s).standard_normal(n).astype(np.float32); return np.interp(((a + np.pi) / (2 * np.pi) * n + yum) % n, np.arange(n + 1), np.r_[v, v[0]]).astype(np.float32)
def gur(sc, s, k=3): o = np.zeros((N, N), np.float32); t = np.random.default_rng(s); [o.__iadd__(.5 ** i * cv2.resize(t.standard_normal((int(2 * R / sc * 2 ** i),) * 2).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC)) for i in range(k)]; return o
L = lambda *c: np.array([(v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c], np.float32); w = gur(1.6, 1)
fib = .5 * aci(210, 2, w * 1.1) + .35 * aci(420, 3, w * 2.0) + .3 * aci(90, 5, w * .6); fib2 = np.maximum(0, 1 - np.abs(aci(150, 6, w * 1.6)) * 2.2)
C = np.empty((N, N, 3), np.float32); t = np.clip((r - 2) / 4.1, 0, 1)[..., None]; ic, dis = L(124, 118, 74), L(82, 116, 104); C[:] = ic * (1 - sm(t, .10, .55)) + dis * sm(t, .10, .55); kol = np.exp(-((r - 3.0 - .22 * aci(60, 7) ) / .42) ** 2); C = C * (1 - .55 * kol[..., None]) + L(150, 104, 52) * .55 * kol[..., None]
C *= (1 + .42 * fib + .55 * fib2 * sm(r, 2.4, 3.4))[..., None].clip(.25, 2.4); krip = np.exp(-(gur(.9, 8, 2) / .16) ** 2) * sm(r, 3.3, 4.2) * .25; C *= (1 - krip)[..., None]; C *= (1 - .72 * sm(r, 4.9, 6.15) - .35 * (1 - sm(r, 2.0, 2.6)))[..., None]
gb = 1.95 + .05 * aci(40, 9); C *= sm(r, gb - .10, gb + .14)[..., None]; C += .0015
ak = L(206, 194, 186) * np.ones((N, N, 1), np.float32); ak *= (1 - .10 * sm(r, 9, 14))[..., None]; ak = ak * (1 - .16 * sm(np.abs(x), 7, 14)[..., None] * np.array([.1, .8, .9], np.float32)); dm = np.zeros((N, N), np.float32)
for i in range(64):   # damarlar: kenardan irise doğru kıvrılır
    s = g.choice([-1, 1]); p = np.array([s * g.uniform(12.5, 15.5), g.uniform(-6.5, 6.5)]); d = np.array([-s, g.uniform(-.25, .25)]); k = g.uniform(.5, 1.5); pt = [p.copy()]; n = g.integers(14, 34)
    for j in range(n): d += g.normal(size=2) * .30; d[0] = -s * abs(d[0]) if abs(d[0]) > .2 else -s * .3; d /= np.linalg.norm(d); p = p + d * .20; pt.append(p.copy())
    q = [((v[0] / R / 2 + .5) * N * 8, (.5 - v[1] / R / 2) * N * 8) for v in pt]
    for j in range(n): 
        b = np.zeros(1); cv2.line(dm, tuple(int(v) for v in q[j]), tuple(int(v) for v in q[j + 1]), float(.75 * (1 - j / n) * k * .6), 1 + int(k * (1 - j / n) * 4), cv2.LINE_8, 3)
dm = np.clip(cv2.GaussianBlur(dm, (0, 0), 2.0) * 1.1 + cv2.GaussianBlur(dm, (0, 0), 14) * .7, 0, 1); ak = ak * (1 - dm[..., None] * np.array([.10, .58, .55], np.float32) * .8); ak *= (1 + .025 * gur(3, 11))[..., None]
m = sm(r + .04 * w, 5.75, 6.75)[..., None]; C = C * (1 - m) + ak * m; C *= (1 - .30 * np.exp(-((r - 6.35) / .5) ** 2))[..., None]
s = np.where(C <= .0031308, C * 12.92, 1.055 * np.clip(C, 1e-6, None) ** (1 / 2.4) - .055); cv2.imwrite(PO + 'goz.png', (np.clip(s, 0, 1) * 255).astype(np.uint8)[..., ::-1])

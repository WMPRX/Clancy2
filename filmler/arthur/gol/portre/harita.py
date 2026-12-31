# Arthur yüz haritaları: renk, yükseklik (m), pürüz/yağ/maske. Silindirik, |açı|<=125 derece
import numpy as np, cv2, os, sys
PO = os.environ['O'] + '/por/'; q = np.load(PO + 'ac.npz'); YC, Z0, HZ = -.055, 1.46, .32; AM = np.radians(125); W, H = (6144, 4608) if len(sys.argv) < 2 else (1536, 1152); S = W / 6144; MM = 1e-3; PX = W / (2 * AM * .098) * MM   # piksel/mm (yaklaşık)
r = np.random.default_rng(11); G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s) if s < 25 else cv2.resize(cv2.GaussianBlur(cv2.resize(a, None, fx=8 / s, fy=8 / s, interpolation=cv2.INTER_AREA), (0, 0), 8), a.shape[1::-1], interpolation=cv2.INTER_CUBIC)
def ac(a):   # 1024x512 tam çevre -> harita penceresi
    a = np.nan_to_num(a.astype(np.float32)); u = (np.linspace(-AM, AM, W, dtype=np.float32) / (2 * np.pi) + .5) * 1024 - .5; v = np.linspace(0, 512, H, dtype=np.float32) - .5; return cv2.remap(a, np.tile(u, (H, 1)), np.repeat(v[:, None], W, 1), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
bos = np.isnan(q['P'][..., 0]).astype(np.uint8); P = q['P'].copy(); R0 = q['R'].copy(); goz_ = ((R0[..., 0] - R0[..., 1]) > 75) & (np.abs(q['P'][..., 2] - 1.6347) < .008) & (np.abs(q['P'][..., 0]) < .05); ag_ = (R0.sum(-1) < 20)
ko = cv2.dilate((goz_ | ag_).astype(np.uint8), np.ones((3, 3), np.uint8)); R0 = cv2.inpaint(np.clip(R0, 0, 255).astype(np.uint8), ko, 4, cv2.INPAINT_TELEA).astype(np.float32)
for i in range(3): c = np.nan_to_num(P[..., i], nan=0).astype(np.float32); P[..., i] = np.where(bos > 0, np.nan_to_num(np.nanmean(P[..., i], 1, keepdims=True)), c)
X, Y, Z = (ac(P[..., i]) for i in range(3)); T = ac(R0)
def gur(sc, okt=3, s=0, an=1.):   # sc: mm, ortalama 0 yaklaşık -1..1
    o = np.zeros((H, W), np.float32); g = np.random.default_rng(100 + s); a = 1.; t = 0
    for k in range(okt): n = max(2, int(W / (sc * PX) * 2 ** k)); m = max(2, int(H / (sc * PX * an) * 2 ** k)); o += a * cv2.resize(g.standard_normal((min(m, H), min(n, W))).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); t += a * a; a *= .5
    return o / np.sqrt(t)
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); el = lambda x0, z0, a, b, iki=True: np.exp(-(((np.abs(X) if iki else X) - x0) / a) ** 2 - ((Z - z0) / b) ** 2)
on = sm(-Y, -.02, .05)
# --- bölgeler
bur = el(0, 1.606, .013, .017, 0) * sm(-Y, .145, .158); yanak = el(.041, 1.600, .021, .017); alin = el(0, 1.684, .055, .022, 0); galt = el(.030, 1.6205, .016, .0055); gkap = el(.030, 1.643, .018, .006); cene = el(0, 1.533, .018, .010, 0); kulak = sm(np.abs(X), .080, .086) * el(0, 1.62, 1, .035, 0)
kr = (T[..., 0] - T[..., 1]) / (T.sum(-1) + 1) ; dkn = sm(G(kr, 2 * S * 8), .150, .185) * (np.abs(X) < .034) * sm(Z, 1.549, 1.553) * (1 - sm(Z, 1.5745, 1.578)) * on
agiz = (1.5642 + .0008 * np.cos(X / .026 * 3.1)); ust_ = agiz + .0072 * np.sqrt(np.clip(1 - (X / .0275) ** 2, 0, 1)) - .0016 * np.exp(-(X / .0032) ** 2) + .0008 * np.exp(-((np.abs(X) - .0065) / .004) ** 2); alt_ = agiz - .0098 * np.clip(1 - (X / .0265) ** 2, 0, 1) ** .62; wob = gur(5., 2, 7) * .00016
dud = sm(ust_ - Z + wob, -.0006, .0007) * sm(Z - alt_ + wob, -.0007, .0009) * (np.abs(X) < .0275) * on
sak = np.clip(sm(1.580 - Z, 0, .008) * sm(Z, 1.500, 1.518) + 0, 0, 1) * on; sak = np.maximum(sak * (1 - sm(np.abs(X) - .030, 0, .012) * sm(Z, 1.556 + 0 * Z, 1.572)), sm(np.abs(X), .064, .070) * sm(1.640 - Z, 0, .02) * sm(Z, 1.53, 1.55) * sm(-Y, .035, .055)) ; sak *= 1 - .85 * dud; sak *= 1 - .75 * el(0, 1.549, .006, .003, 0); sak = G(sak.astype(np.float32), 24 * S); sak *= .75 + .25 * np.clip(gur(7, 2, 8), -1, 1)
# --- yükseklik
h = gur(14, 2, 1) * .00010 + gur(5, 3, 2) * .000032 + gur(1.6, 2, 3) * .000018
def nokta(ara, s, an=1.):   # titretilmiş ızgara
    g = np.random.default_rng(s); d = ara * PX; ny, nx = int(H / (d * an)) + 1, int(W / d) + 1; i, j = np.mgrid[0:ny, 0:nx]; x = ((j + .5 * (i % 2) + g.uniform(-.42, .42, i.shape)) * d).ravel(); y = ((i + g.uniform(-.42, .42, i.shape)) * d * an).ravel(); k = (x >= 1) & (x < W - 1) & (y >= 1) & (y < H - 1); return x[k].astype(int), y[k].astype(int), g
def hucre(ara, s, an=1.):   # deri mikro kabartısı: hücre kenarına uzaklık (mm)
    x, y, g = nokta(ara, s, an); m = np.ones((H, W), np.uint8); m[y, x] = 0; _, L = cv2.distanceTransformWithLabels(m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); k = np.ones((H, W), np.uint8); k[:, 1:][L[:, 1:] != L[:, :-1]] = 0; k[1:][L[1:] != L[:-1]] = 0; return cv2.distanceTransform(k, cv2.DIST_L2, 5) / PX
k1, k2 = hucre(.95, 1, .8), hucre(.50, 2, 1.25); mik = np.exp(-(k1 / .085) ** 2) * .55 + np.exp(-(k2 / .06) ** 2) * .35; mik = G(mik.astype(np.float32), 1.1 * S) * (.7 + .3 * np.clip(gur(6, 2, 9), -1.5, 1.5)); h -= mik * .000034 * (1 - .8 * dud)
goz_y = np.clip(.30 + 1.0 * bur + .85 * el(.026, 1.602, .017, .016) + .45 * alin + .4 * cene, 0, 1.25) * (1 - dud) * (1 - .8 * galt)
gz = np.zeros((H, W), np.float32)
for ara, s, bo, am in ((.95, 5, .13, 1.), (1.5, 6, .20, .9), (2.6, 7, .27, .8)):
    x, y, g = nokta(ara, s); a = np.zeros((H, W), np.float32); a[y, x] = g.lognormal(-.35, .55, len(x)).clip(0, 2.2); sg = bo * PX; a = cv2.GaussianBlur(a, (0, 0), sg * 1.0, sigmaY=sg * 1.25) * 2 * np.pi * sg * sg * 1.25; gz += a * am
gz = np.clip(gz, 0, 1.6) * goz_y; h -= gz * .000048
def px(x, z):   # yüzde (x,z) -> piksel
    x, z = np.atleast_1d(x), np.atleast_1d(z); j = np.clip(((z - Z0) / HZ * H).astype(int), 0, H - 1); o = np.zeros(len(x))
    for i in range(len(x)): row = X[j[i], int(W * .14):int(W * .86)]; o[i] = np.interp(x[i], np.maximum.accumulate(row), np.arange(len(row))) + int(W * .14)
    return np.stack([o, (z - Z0) / HZ * H], 1)
def cizgi(xs, zs, gen, der, s=0, kop=.35, yum=0.):   # kırışık: eğri boyunca oluk
    global h; n = 60; t = np.linspace(0, 1, n); T_ = np.linspace(0, 1, len(xs)); c = np.polyfit(T_, xs, min(3, len(xs) - 1)); d = np.polyfit(T_, zs, min(3, len(zs) - 1)); g = np.random.default_rng(s); w = np.convolve(g.normal(size=n + 18), np.ones(19) / 19, 'valid'); p = px(np.polyval(c, t), np.polyval(d, t) + w * .0010); a = np.zeros((H, W), np.float32); f = np.sin(np.pi * t) ** .6 * np.clip(1 - kop * np.abs(np.convolve(g.normal(size=n + 6), np.ones(7) / 7, 'valid')) * 3, .1, 1)
    for i in range(n - 1): cv2.line(a, tuple(int(v * 8) for v in p[i]), tuple(int(v * 8) for v in p[i + 1]), float(f[i]), max(1, int(gen * .35 * PX)), cv2.LINE_8, 3)
    y0, y1 = int(max(0, p[:, 1].min() - gen * 6 * PX)), int(p[:, 1].max() + gen * 6 * PX); x0, x1 = int(max(0, p[:, 0].min() - gen * 6 * PX)), int(p[:, 0].max() + gen * 6 * PX); b = a[y0:y1, x0:x1]; b = cv2.GaussianBlur(b, (0, 0), gen * .38 * PX); b /= max(b.max(), 1e-6); h[y0:y1, x0:x1] -= der * b - der * .35 * cv2.GaussianBlur(b, (0, 0), gen * 1.1 * PX)
A = np.array
for z, d, a, b, s in ((1.6760, .00012, -.036, .040, 1), (1.6845, .00016, -.043, .038, 2), (1.6930, .00011, -.030, .043, 3), (1.6805, .00006, .008, .046, 4), (1.6890, .00006, -.045, -.010, 5)): cizgi(np.linspace(a, b, 5), z + .0022 * A([-.6, .5, -.1, .6, -.5]) + r.normal(size=5) * .0004, .9, d, s)
for x, d, s in ((-.0068, .00015, 11), (.0060, .00011, 12)): cizgi(A([x * 1.1, x, x * 1.25]), A([1.650, 1.657, 1.665]), 1.0, d, s, .2)
for y in (-1, 1):
    for dz, L, d, s in ((.004, .011, .00005, 1), (0., .013, .00006, 2), (-.004, .010, .00005, 3), (-.0075, .009, .00003, 4)): cizgi(y * A([.0475, .0475 + L * .5, .0475 + L]), 1.634 + A([dz * .5, dz * 1.2, dz * 2.1]), .55, d, 20 + s + y * 5, .3)
    for o, d, s in ((.0100, .00006, 1), (.0128, .00009, 2), (.0172, .00006, 3)): cizgi(y * A([.0165, .023, .031, .040, .046]), 1.6347 - o * A([.62, .95, 1.05, .82, .45]), 1.0, d, 40 + s + y * 5, .3)
    cizgi(y * A([.0150, .021, .029, .038, .0465]), 1.6347 + A([.0035, .0082, .0098, .0082, .0025]), .9, .00042, 60 + y, .08); cizgi(y * A([.0175, .023, .029, .035, .041]), 1.6347 + A([.0055, .0105, .0125, .0110, .0070]), .6, .00012, 70 + y, .3)
    cizgi(y * A([.0185, .0245, .0300, .0335]), A([1.594, 1.585, 1.576, 1.565]), 3.6, .00042, 80 + y, .1); cizgi(y * A([.0190, .0252, .0305]), A([1.592, 1.583, 1.574]), .6, .00010, 85 + y, .4); cizgi(y * A([.0290, .0315, .0325]), A([1.562, 1.556, 1.548]), 1.8, .00016, 90 + y, .2)
cizgi(np.linspace(-.014, .014, 4), A([1.5475, 1.5490, 1.5490, 1.5475]), 1.8, .00020, 95, .1)
fan = X / (1 + 9 * (Z - agiz) * np.sign(Z - agiz)) ; g = np.random.default_rng(5); n1 = g.standard_normal(4096).astype(np.float32); f1 = np.interp(fan.ravel() / .0011 + 60 + (gur(6, 2, 12) * .35).ravel(), np.arange(4096), n1).reshape(H, W); f2 = np.interp(fan.ravel() / .00042 + 900 + (gur(3, 2, 13) * .5).ravel(), np.arange(4096), n1).reshape(H, W); dc = np.clip(np.abs(f1) * -1.2 + .55, 0, 1) + .5 * np.clip(-np.abs(f2) + .4, 0, 1); dc = G(dc.astype(np.float32), 1.5 * S); h -= dud * dc * .00008; h += G(dud.astype(np.float32), 9 * S) * .00018 - G(dud.astype(np.float32), 40 * S) * .00008
# --- renk (doğrusal)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); C = lin(np.clip(G(T, 14 * S) / 255, 0, 1)).astype(np.float32); C = .45 * C * A([1.05, .98, 1.0], np.float32) + .55 * A([.585, .375, .285], np.float32)
def carp(m, k): global C; C *= 1 + np.clip(m, 0, 1)[..., None] * (A(k, np.float32) - 1)
bnk = .5 + .35 * gur(9, 3, 21); kiz = np.clip(.95 * bur + .75 * yanak * (.55 + .6 * bnk) + .55 * kulak + .4 * cene + .5 * gkap + .45 * galt + .35 * el(.017, 1.5945, .007, .008), 0, 1.1); carp(kiz * .60, (1.0, .70, .68)); carp(alin * .5, (1.03, 1.02, .95)); carp(galt * .55, (.86, .80, .88)); carp(gkap * .5, (.90, .78, .76)); carp(sak * .55, (.76, .72, .70))
kl = gur(6, 3, 31); kl2 = gur(4, 3, 32); dmr = np.maximum(np.exp(-(kl / .030) ** 2), .8 * np.exp(-(kl2 / .028) ** 2)); dmr = G(dmr.astype(np.float32), 2 * S); carp(dmr * np.clip(1.1 * bur + .7 * yanak + .9 * el(.017, 1.594, .006, .008) + .5 * gkap, 0, 1) * .34 * np.clip(.5 + gur(8, 2, 33), 0, 1), (.98, .62, .60))
C *= (1 + .035 * gur(2.2, 3, 41) + .03 * gur(11, 3, 42) + .018 * gur(.5, 1, 43))[..., None]; C[..., 1] *= 1 + .022 * gur(4, 3, 44); C[..., 2] *= 1 + .028 * gur(5, 3, 45)
# çil: kümeli, boyutu ve koyuluğu değişken, kenarı düzensiz
yg = np.clip(1.0 * el(0, 1.612, .022, .014, 0) + 1.0 * el(.038, 1.606, .022, .014) + .40 * alin + .20 * cene + .22 * el(.058, 1.63, .02, .03) + .06, 0, 1) * np.clip(.45 + .75 * gur(8, 2, 51), .05, 1.4) * (1 - dud) * on * (Z > 1.50) * (1 - .8 * el(.0293, 1.6347, .017, .006)); lk = np.zeros((H, W), np.float32); n = 0; g = np.random.default_rng(52)
kc = cv2.resize(yg.astype(np.float32), (W // 8, H // 8), interpolation=cv2.INTER_AREA).ravel(); 
for ix in g.choice(len(kc), 3400, p=kc / kc.sum()):
    x, y = (ix % (W // 8)) * 8 + g.integers(0, 8), (ix // (W // 8)) * 8 + g.integers(0, 8)
    rr = np.clip(g.lognormal(-.86, .42), .18, 1.25) * PX; op = g.uniform(.22, .85) * (1.15 if rr < .4 * PX else .85); k = int(rr * 2.4) + 2; a_, e_ = g.uniform(0, np.pi), g.uniform(.65, 1); yy, xx = np.mgrid[-k:k + 1, -k:k + 1]; u, v = (xx * np.cos(a_) + yy * np.sin(a_)) / rr, (-xx * np.sin(a_) + yy * np.cos(a_)) / rr / e_; b = op / (1 + np.exp((np.sqrt(u * u + v * v) - 1) * 4.5)); y0, x0 = y - k, x - k
    if y0 < 0 or x0 < 0 or y + k + 1 > H or x + k + 1 > W: continue
    s_ = lk[y0:y + k + 1, x0:x + k + 1]; s_[:] = 1 - (1 - s_) * (1 - b); n += 1
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); lk = cv2.remap(lk, (xx + gur(.9, 2, 53) * .13 * PX).astype(np.float32), (yy + gur(.9, 2, 54) * .13 * PX).astype(np.float32), cv2.INTER_LINEAR); carp(lk * (.85 + .2 * gur(.7, 2, 55)), (.66, .43, .30)); print('cil', n)
for x, z, rr, op in ((.0335, 1.5785, .75, .8), (-.0525, 1.6050, .6, .7), (-.0215, 1.6720, .5, .6), (.0480, 1.5560, .85, .75), (-.0130, 1.5385, .45, .6)): p = px(x, z)[0]; d = np.hypot(xx - p[0], yy - p[1]) / PX / rr * (1 + .08 * gur(1, 1, 56)); m = 1 / (1 + np.exp((d - 1) * 9)); carp(m * op, (.32, .19, .14)); h += .00016 * np.exp(-d * d) * op
for x, z, rr, op in ((-.0360, 1.5640, 1.6, .5), (.0110, 1.6810, 1.3, .42), (.0530, 1.5790, 1.9, .4), (-.0220, 1.5310, 1.5, .45), (-.0465, 1.6770, 1.2, .35)): p = px(x, z)[0]; d = np.hypot(xx - p[0], yy - p[1]) / PX / rr; m = np.exp(-d ** 2); carp(m * op, (1., .56, .54)); h += .00010 * np.exp(-d * d * 2)
carp(np.clip(gz, 0, 1) * .30, (.80, .66, .60)); carp(mik * .10, (.8, .7, .66))
# dudak
dr = A([.440, .215, .180], np.float32) * (1 + .10 * gur(3, 3, 61) - .22 * dc + .10 * el(0, 1.558, .012, .003, 0))[..., None]; m = (dud * (.52 + .10 * gur(2.5, 2, 62)))[..., None]; C = C * (1 - m) + dr * m; carp(np.exp(-((Z - agiz) / .0011) ** 2) * (np.abs(X) < .027) * on * .6, (.50, .30, .28))
# sakal kökü noktaları, kaş altı ve saç dibi gölgesi
x, y, g = nokta(.62, 71); a = np.zeros((H, W), np.float32); a[y, x] = g.uniform(.2, 1, len(x)); sg = .075 * PX; a = cv2.GaussianBlur(a, (0, 0), max(sg, .6)) * 2 * np.pi * sg * sg; carp(np.clip(a, 0, 1) * sak * .85, (.42, .30, .24))
ax = np.abs(X); kz = np.interp(ax, [.010, .024, .037, .051], [1.6518, 1.6550, 1.6566, 1.6524]).astype(np.float32); kasm = np.exp(-((Z - kz) / .0036) ** 2) * sm(ax, .010, .015) * (1 - sm(ax, .043, .050)); carp(kasm * .30, (.72, .55, .44))
cz = 1.6985 - .009 * np.clip(ax / .05, 0, 1.4) ** 2 + .0045 * np.exp(-((ax - .043) / .013) ** 2) + gur(9, 2, 81) * .0016; sd = np.maximum(sm(Z - cz, -.002, .012), sm(Y - np.interp(Z, [1.60, 1.632, 1.655, 1.672, 1.69], [-.082, -.086, -.093, -.099, -.112]), .0, .012) * sm(Z, 1.605, 1.625)); carp(sd * .55, (.62, .42, .31))
# --- pürüz / yağ
pr = .47 - .13 * np.clip(bur * 1.1 + .7 * alin + .35 * cene, 0, 1) - .04 * yanak + .05 * galt + .035 * gur(3, 3, 91) + .10 * np.clip(gz, 0, 1) + .05 * mik; pr = pr * (1 - dud) + (.44 + .07 * dc + .04 * gur(2, 2, 92)) * dud; yag = np.clip(.10 + .38 * bur + .28 * alin + .16 * yanak + .2 * cene + .10 * dud + .07 * gur(6, 3, 93), 0, 1) * (1 - .6 * np.clip(gz, 0, 1))
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, None) ** (1 / 2.4) - .055); fl = lambda a: a[::-1]
h = h.astype(np.float32); cv2.imwrite(PO + 'renk.png', fl((srgb(np.clip(C, 0, 1)) * 255 + r.random((H, W, 1)) - .5).clip(0, 255).astype(np.uint8))[..., ::-1]); print('h', h.min(), h.max()); cv2.imwrite(PO + 'yuks.png', fl(((h / .003 + .5) * 65535).clip(0, 65535).astype(np.uint16))); cv2.imwrite(PO + 'mask.png', fl(np.stack([np.clip(sak, 0, 1), np.clip(yag, 0, 1), np.clip(pr, 0, 1)], -1) * 255).astype(np.uint8))   # B sakal, G yağ, R pürüz

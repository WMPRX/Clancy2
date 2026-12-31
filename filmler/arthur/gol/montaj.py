# birleştirici: python montaj.py kare cikti W t1,t2..   |  python montaj.py film cikti W t0 t1
import sys, os, ctypes, numpy as np, subprocess, glob; from plan import *
import OpenEXR
HERE = os.path.dirname(os.path.abspath(__file__)); L = ctypes.CDLL(HERE + '/bir.so'); O = os.environ['O'] + '/'; C = O + 'kat/'; fp = np.ctypeslib.ndpointer(np.float32, flags='C'); f_ = ctypes.c_float; i_ = ctypes.c_int
L.zemin.argtypes = [fp, i_, i_, fp, fp, fp, fp, fp, fp, i_, i_, i_, i_, fp, fp, fp, f_, fp, fp, i_]; L.disk.argtypes = [fp, fp, i_, i_, f_]; L.ustune.argtypes = [fp, i_, i_, fp, i_, i_, f_, f_, f_]; L.bitir.argtypes = [fp, np.ctypeslib.ndpointer(np.uint8, flags='C'), i_, i_, fp, i_, f_, f_, f_, f_]
def exr(p):
    with OpenEXR.File(p) as f: ch = f.channels(); k = 'RGBA' if 'RGBA' in ch else 'RGB'; a = ch[k].pixels.astype(np.float32)
    if a.shape[-1] == 3: a = np.concatenate([a, np.ones_like(a[..., :1])], -1)
    return np.ascontiguousarray(a)
_k = {}
KUV = 1.05
def huzme(d):   # huzmeleri ortalamadan ayır: aralıklar belirginleşir, genel pus azalır
    import cv2
    for k in ('hacim0', 'hacim1', 'hacim2'):
        v = d[k]; w = v.shape[1]; l = v[..., 1]; g = cv2.GaussianBlur(l, (0, 0), w * .045) + 1e-4; r = np.clip(l / g, .2, 2.2); v[..., :3] *= (.10 + .55 * r ** 3.2)[..., None]; d[k] = np.ascontiguousarray(cv2.GaussianBlur(v, (0, 0), w / 700))
    # güneşin ekran konumundan çıkan, ağaç tepesindeki aralıklara göre ayrışan huzmeler
    k = d['kam']; gn = np.array([-.43297, .84974, .30071]); a = d['agac'][..., 3]; H, W = d['hacim0'].shape[:2]; c = gn @ k[9:12]
    if c < .15: return d
    al = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA); sx = W / 2 + gn @ k[3:6] / c * k[12] * W; sy = H / 2 - gn @ k[6:9] / c * k[12] * W
    if abs(sx / W - .5) > 1.6: return d
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = x - sx, y - sy; r = np.hypot(dx, dy) / W; th = np.arctan2(dx, dy); nt, nr = 1440, 400; T_, R_ = np.meshgrid(np.linspace(-np.pi, np.pi, nt, endpoint=False), np.linspace(0, 2.2, nr), indexing='ij'); mx = (sx + np.sin(T_) * R_ * W).astype(np.float32); my = (sy + np.cos(T_) * R_ * W).astype(np.float32)
    ust = al * (y < H * .52); P = cv2.remap(ust, mx, my, cv2.INTER_LINEAR, borderValue=0); gec = np.clip(np.cumsum(P, 1) / nr * 2.2 / .035, 0, 1)      # ışının geçtiği tepe miktarı
    acik = 1 - P.sum(1) / np.maximum((P > .02).sum(1), 1); acik = np.convolve(np.r_[acik[-20:], acik, acik[:20]], np.hanning(9) / np.hanning(9).sum(), 'same')[20:-20]; acik = (acik - acik.mean()) / (acik.std() + 1e-5)
    Pk = np.percentile(d['hacim1'][..., 1], 98)
    for n, kk in enumerate(('hacim0', 'hacim1', 'hacim2')):
        g = np.random.default_rng(3); s = np.zeros(nt)
        for f, w in ((31, .7), (73, 1.), (151, .7), (290, .3)): u = np.arange(nt) / nt * f + (n - 1) * .16; q = g.random(f + 4); j = u.astype(int); e = u - j; e = e * e * (3 - 2 * e); s += w * (q[j % f] * (1 - e) + q[(j + 1) % f] * e - .5)
        s = s / s.std() + .5 * acik; s = np.clip((s + .15) / 1.9, 0, 1.15) ** 1.5; S = s[:, None] * gec * np.exp(-R_ / .27); S = S.astype(np.float32); yk = np.clip(R_ / .55, 0, 1).astype(np.float32) ** 1.3; S = cv2.GaussianBlur(S, (0, 0), 1.0) * (1 - yk) + cv2.GaussianBlur(S, (0, 0), sigmaX=2, sigmaY=9) * yk
        yy = cv2.remap(S, (r / 2.2 * (nr - 1)).astype(np.float32), ((th + np.pi) / (2 * np.pi) * nt).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); d[kk][..., :3] += yy[..., None] * np.array([1.25, 1.02, .74], np.float32) * Pk * KUV
    return d
def kat(ad):
    if ad not in _k:
        _k.clear(); bos = None; d = {}
        for n in ('uzak', 'agac', 'ayna', 'hacim0', 'hacim1', 'hacim2', 'yakin'):
            p = C + f'{ad}_{n}.exr'; d[n] = exr(p) if os.path.exists(p) else None
        d['agac'] = d['agac'] if d['agac'] is not None else np.zeros_like(d['uzak']); d['kam'] = np.load(C + ad + '_kam.npy').astype(np.float32); d = huzme(d); d['kar'] = sorted((float(os.path.basename(x)[len(ad) + 1:-4]), x) for x in glob.glob(O + f'kar/{ad}_*.exr')); _k[ad] = d
    return _k[ad]
lut = np.ascontiguousarray(np.load(O + 'lut.npy').astype(np.float32)); sm = lambda t, a, b: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, (t - a) / (b - a))))
#            huzme  dalga salinim pus  bulanık(cap,1080)  poz  uste
AY = {'s1': (1.9, 1.0, .55, 1., 0, .90, .0), 's2': (1.7, 1.3, .4, .8, 60, 1.0, .05), 's3': (1.0, 1.4, .4, .6, 50, 1.0, .0), 's4': (1.5, .85, .55, 1., 0, 1.05, .0), 's5': (1.5, 1.3, .4, .8, 78, 1.0, .04), 's6': (1.7, 1.0, .5, 1.1, 0, 1.0, .0)}
_c = {}
def kenar(X):   # örnekleme gürültüsü yalnız yarı saydam dış hatlarda yumuşatılır
    import cv2
    a = X[..., 3]; ort = cv2.blur(a, (25, 25)); e = cv2.GaussianBlur(cv2.dilate(np.clip(6 * a * (1 - a), 0, 1), np.ones((3, 3), np.uint8)), (0, 0), 1.5) * 1.5 * np.clip((1 - ort) * 25, 0, 1); e = np.clip(e, 0, 1)[..., None]; return np.ascontiguousarray((X * (1 - e) + cv2.GaussianBlur(X, (0, 0), 2.2) * e).astype(np.float32))
def karakter(d, t, W, H):   # anahtar kareler arası optik akışla ara kare
    import cv2
    K = d['kar']; 
    if not K: return None
    if _c.get('ad') != K[0][1]: _c.clear(); _c['ad'] = K[0][1]
    ts = [k[0] for k in K]; i = min(max(np.searchsorted(ts, t + 1e-4) - 1, 0), max(0, len(K) - 2)); j = min(i + 1, len(K) - 1); g = lambda n: _c[n] if n in _c else _c.setdefault(n, kenar(exr(K[n][1])))
    for n in list(_c):
        if isinstance(n, (int, np.integer)) and n not in (i, j): del _c[n]
    A, B = g(i), g(j); u = 0 if ts[j] == ts[i] else min(1, max(0, (t - ts[i]) / (ts[j] - ts[i])))
    if u < .004 or i == j: return A
    if u > .996: return B
    if _c.get('ak', (None,))[0] != (i, j):
        ton = lambda a: (np.clip(a[..., :3].mean(-1) + (1 - a[..., 3]) * .35, 0, 4) ** .45 / 4 ** .45 * 255 * 1.6).clip(0, 255).astype(np.uint8); ds = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); ds.setFinestScale(1); a, b = ton(A), ton(B); _c['ak'] = ((i, j), cv2.GaussianBlur(ds.calc(a, b, None), (0, 0), 3), cv2.GaussianBlur(ds.calc(b, a, None), (0, 0), 3))
    _, fa, fb = _c['ak']; h, w = A.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); a = cv2.remap(A, X - fa[..., 0] * u, Y - fa[..., 1] * u, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); b = cv2.remap(B, X - fb[..., 0] * (1 - u), Y - fb[..., 1] * (1 - u), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); return np.ascontiguousarray(np.maximum(a * (1 - u) + b * u, 0).astype(np.float32))
def kare(t, W):
    H = W * 9 // 16; ad, a, b = next((c for c in CEK if c[1] <= t < c[2]), CEK[-1]); d = kat(ad); hz, da, sa, pu, bl, poz, us = AY[ad]; u = (t - a) / (b - a); e = u * u * (3 - 2 * u); pw, ph = d['uzak'].shape[1::-1]; hw, hh = d['hacim0'].shape[1::-1]; w, h = (W // 2, H // 2) if bl else (W, H); s0 = pw / 1.10 / w; z = s0 * {'s1': 1 - .022 * e, 's2': 1 - .012 * e, 's3': 1., 's4': 1. - .02 * e, 's5': 1 - .012 * e, 's6': 1.035 - .05 * e}[ad]; tx, ty = {'s1': (.006 * (e - .5), -.003 * (e - .5)), 's2': (.012 * (e - .5), 0), 's3': (.03 * (e - .5), 0), 's4': (.008 * (e - .5), .055 * (1 - 2 * sm(u, .15, .85))), 's5': (.012 * (e - .5), 0), 's6': (.006 * (e - .5), .006 * (.5 - e))}[ad]; tx *= pw; ty *= pw
    o = np.empty((h, w, 4), np.float32); Tu = np.array([z, tx, ty], np.float32); Ta = np.array([z * (1 - .010 * e if ad in ('s1', 's6') else 1), tx * 1.25, ty], np.float32); par = np.array([hz, da, sa * pw / 2112, pu], np.float32); hk = np.array([[.55, 5.2, 14.45, .20, .55], [.2, 7.4, 15.75, .30, .70]], np.float32) if ad == 's4' else np.zeros((1, 5), np.float32)
    L.zemin(o, w, h, d['uzak'], d['agac'], d['ayna'], d['hacim0'], d['hacim1'], d['hacim2'], pw, ph, hw, hh, d['kam'], Tu, Ta, t, par, hk, len(hk) if ad == 's4' else 0)
    if bl:
        import cv2; q = np.empty_like(o); L.disk(o, q, w, h, bl / 1080 * h / 2); L.disk(q, o, w, h, max(1.5, bl / 1080 * h * .10)); o = np.ascontiguousarray(cv2.resize(o, (W, H), interpolation=cv2.INTER_LINEAR))
    if ad in ('s1', 's6') and d['yakin'] is not None: y = d['yakin']; k = y.shape[1] / 1.10 / W; L.ustune(o, W, H, y, y.shape[1], y.shape[0], k * ((1 - .055 * e) if ad == 's1' else (1.05 - .075 * e)), y.shape[1] * (tx / pw * 1.6), y.shape[0] * ((.010 if ad == 's1' else .012) * (.5 - e)))
    c = karakter(d, t, W, H) if bl else None
    if c is not None: v = o.copy() if us else None; L.ustune(o, W, H, c, c.shape[1], c.shape[0], c.shape[1] / W, 0, 0); o = o * (1 - us) + v * us if us else o
    r = np.empty((H, W, 3), np.uint8); L.bitir(np.ascontiguousarray(o), r, W, H, lut, 65, t, sm(t, 0, .7) * (1 - sm(t, 29.25, 29.95)), .75, poz); return r
if __name__ == '__main__':
    import time
    if sys.argv[1] == 'kare':
        import cv2
        for i, t in enumerate(map(float, sys.argv[4].split(','))): t0 = time.time(); r = kare(t, int(sys.argv[3])); cv2.imwrite(sys.argv[2] % i, r[..., ::-1]); print('##', t, round(time.time() - t0, 2))
    else:
        W, a, b = int(sys.argv[3]), *map(float, sys.argv[4:6]); fps = int(sys.argv[6]) if len(sys.argv) > 6 else FPS; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{W * 9 // 16}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '13', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', sys.argv[2]], stdin=subprocess.PIPE); t0 = time.time()
        for f in range(round(a * fps), round(b * fps)): p.stdin.write(kare(f / fps, W).tobytes())
        p.stdin.close(); p.wait(); print('## film', round(time.time() - t0, 1), 'sn', p.returncode)

#!/usr/bin/env python3
"""İngilizce sesleri filmin sahne pencerelerine yerleştirir. python3 yerlesim.py [--yaz]  -> rapor; --yaz ile build/ingilizce.wav"""
import json, subprocess, sys, os, re, unicodedata
import numpy as np
K = os.path.dirname(os.path.abspath(__file__)); D = K + '/build'; SR = 48000
tl = json.load(open(K + '/../timeline.json')); SC = {s['id']: s for s in tl['scenes']}; ids = [s['id'] for s in tl['scenes']]
P = json.loads(subprocess.check_output(['node', '-e', "import('%s/ses.mjs').then(m=>console.log(JSON.stringify(m.parca())))" % K, 'x'], text=True))
TR = {}
for v in tl['voice']: TR[os.path.basename(v['f'])[:-4]] = v['t']
def pcm(f): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32)
def norm(s): return s.replace('İ', 'i').replace('I', 'ı').lower()
def kelime(sc, a):
    son = a.endswith('+') and a[:-1] or None; k = norm(son or a); W = [w for w in SC[sc]['words'] if norm(w['k']).startswith(k) or norm(w['w']).startswith(k)]
    if not W: raise SystemExit(f'çapa yok: {sc} {a}')
    e = [w for w in W if norm(w['k']) == k] or W; return (e[-1] if son else e[0])['s']
def bol(p):
    J = json.load(open(f"{D}/{p['id']}.json")); x = pcm(f"{D}/{p['id']}.wav"); c, s, e = J['c'], J['s'], J['e']; T = [q['t'].replace('"', '') for q in p['seg']]; o = []; i = 0
    lv = lambda t: float(np.mean(x[max(0, int((t - .006) * SR)):int((t + .006) * SR)] ** 2)) if int((t + .006) * SR) < len(x) else 0.
    for t in T:
        a = c.index(t[:12], i); b = a + len(t); i = b; L = [k for k in range(a, b) if c[k].isalnum()]; o.append([s[L[0]], e[L[-1]]])
    for k, q in enumerate(o):   # kesim yeri: iki bölüm arasındaki en sessiz an
        lo = o[k - 1][1] if k else 0.; g = np.arange(max(lo, q[0] - .25), q[0] + .001, .004); q.append(max(0., q[0] - .07) if not k else float(min(g, key=lambda t: lv(t) + 1e-7 * abs(t - q[0]))))
    R = []
    for k, q in enumerate(o):
        z = o[k + 1][2] if k + 1 < len(o) else min(len(x) / SR, q[1] + .30); y = x[int(q[2] * SR):int(z * SR)].copy(); th = np.abs(y).max() * .012; nz = np.nonzero(np.abs(y) > th)[0]; y = y[max(0, nz[0] - 480):min(len(y), nz[-1] + 1900)]
        n = min(240, len(y)); y[:n] *= np.linspace(0, 1, n); m = min(1400, len(y)); y[-m:] *= np.linspace(1, 0, m); R.append(y)
    return R, [max(.10, min(.34, o[k + 1][0] - o[k][1])) for k in range(len(o) - 1)]
def ger(y, r):
    if r < 1.004: return y
    q = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={r:.4f}:transients=smooth:formant=preserved:pitchq=quality', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), stdout=subprocess.PIPE); return np.frombuffer(q.stdout, np.float32)
OUT = []; bad = []
for n, sc in enumerate(ids):
    ps = [p for p in P if p['sc'] == sc]
    if not all(os.path.exists(f"{D}/{p['id']}.wav") for p in ps): print('SES YOK', sc); continue
    W0 = TR[f'{sc}.0']; W1 = (TR[f'{ids[n + 1]}.0'] if n + 1 < len(ids) else tl['total'] - 1.0) - .14; U = []
    for p in ps:
        R, g = bol(p)
        for k, y in enumerate(R):
            a = p['seg'][k]['a']; pref = kelime(sc, a) if a else TR.get(p['id'], W0) if k == 0 else 0
            U.append(dict(y=y, d=len(y) / SR, pref=pref, a=a, g=(0 if not U else g[k - 1] if k else .16), v=p['v'], id=p['id']))
    G = sum(u['g'] for u in U); r = max(1., sum(u['d'] for u in U) / (W1 - W0 - G)); end = W1; late = []
    for u in reversed(U): u['late'] = end - u['d'] / r; end = u['late'] - u['g']
    t = -9.
    for u in U: u['t'] = max(t + u['g'], min(max(u['pref'], W0), u['late'])); u['t'] = max(W0 - .001, min(u['t'], u['late'] + 1e-6)); t = u['t'] + u['d'] / r; u['r'] = r; OUT.append(u)
    dv = [f"{u['a']}{u['t'] - u['pref']:+.2f}" for u in U if u['a'] and abs(u['t'] - u['pref']) > .30]
    if r > 1.13 or dv: bad.append((r, sc)); print(f"{sc:13s} x{r:.2f} pencere {W1 - W0:.1f} ses {sum(u['d'] for u in U):.1f} {' '.join(dv)}")
print(len(bad), 'uyarı · ortalama hız', round(float(np.mean([u['r'] for u in OUT])), 3), '· en çok', round(max(u['r'] for u in OUT), 3))
if '--yaz' in sys.argv:
    M = np.zeros(int(round(tl['total'] * SR)), np.float32); LV = {}
    for u in OUT: LV.setdefault(u['v'], []).append(u['y'])
    db = {v: 10 * np.log10(np.mean(np.concatenate([y[np.abs(y) > .01] for y in Y]) ** 2)) for v, Y in LV.items()}; print({v: round(float(x), 1) for v, x in db.items()})
    for u in OUT: y = ger(u['y'], u['r']) * 10 ** ((-19 - db[u['v']]) / 20); i = int(u['t'] * SR); y = y[:len(M) - i]; M[i:i + len(y)] += y
    M.tofile(D + '/ham.f32'); f = f'{D}/ingilizce.wav'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', D + '/ham.f32', '-af', 'acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140,loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000,volume=0.7dB,alimiter=limit=0.86:level=0:attack=2:release=60', '-c:a', 'pcm_s24le', f]); os.remove(D + '/ham.f32')
    json.dump([dict(t=round(u['t'], 3), d=round(u['d'] / u['r'], 3), v=u['v'], id=u['id']) for u in OUT], open(D + '/yer.json', 'w')); print(f)

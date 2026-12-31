# 30,00 sn ses: aynı seslendirme + sentez göl ortamı + müzik  -> ses.wav (-14 LUFS)
import numpy as np, subprocess, os, re, sys
A = sys.argv[1] + '/'; O = os.environ['O'] + '/'; SR = 48000; T = 30.; N = int(SR * T); rng = np.random.default_rng(5)
def yuk(f, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def ekle(d, b, t, k=1.):
    i = int(t * SR); n = min(len(b), N - i); d[i:i + n] += b[:n] * k
def suz(x, a, b): F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * (1 / (1 + (a / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / b) ** 4)), len(x))
tt = np.arange(N) / SR; yav = lambda h, s: np.interp(tt, np.arange(int(T * h) + 3) / h, np.random.default_rng(s).random(int(T * h) + 3))
ses = np.zeros(N)
for ad, t in (('superguc', 2.04), ('alarmsesi', 9.19), ('burayakadar', 13.30), ('soru', 18.41), ('yorum', 26.18)):
    b = yuk(A + f'build/voice/{ad}.wav'); r = np.sqrt(np.mean(b[np.abs(b) > .004] ** 2)); ekle(ses, b, t, .125 / r); print(ad, t, round(t + len(b) / SR, 2))
def amb(s):
    g = np.random.default_rng(s); n = lambda: g.standard_normal(N); ruz = suz(n(), 120, 620); ruz *= (.4 + .8 * yav(.35, s + 1)) / ruz.std() * .010; yap = suz(n(), 2200, 6500); yap *= (yav(.5, s + 2) ** 2) / yap.std() * .0045; su = suz(n(), 350, 1500); su *= (yav(1.3, s + 3) ** 3) / su.std() * .017; return ruz + yap + su
L, R = amb(10), amb(20)
def otus(f0, kac, s):
    g = np.random.default_rng(s); c = []
    for _ in range(kac): n = int(SR * g.uniform(.05, .13)); x = np.linspace(0, 1, n); f = f0 * (1 + g.uniform(-.12, .22) * x + .05 * np.sin(x * g.uniform(8, 26))); c += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x) ** 1.4, np.zeros(int(SR * g.uniform(.03, .11)))]
    b = np.concatenate(c); e = np.zeros(len(b) + SR); e[:len(b)] = b
    for d, k in ((.07, .30), (.16, .18), (.31, .10)): q = int(d * SR); e[q:q + len(b)] += b * k
    return e
for t, f, n, p, k in ((.45, 3900, 5, .25, .014), (1.25, 3100, 3, .75, .011), (5.0, 4300, 6, .2, .008), (8.75, 3500, 3, .8, .010), (12.95, 4100, 4, .3, .010), (17.6, 3300, 5, .7, .011), (21.1, 4400, 3, .2, .006), (25.5, 3700, 6, .35, .012), (27.6, 3000, 4, .8, .012), (28.6, 4000, 5, .3, .010)): b = otus(f, n, int(t * 10)); ekle(L, b, t, k * (1 - p) * 1.6); ekle(R, b, t, k * p * 1.6)
for t in (9.10, 9.22, 9.34): x = np.arange(int(.07 * SR)) / SR; b = (np.sin(2 * np.pi * 2730 * x) + .3 * np.sin(2 * np.pi * 5460 * x)) * np.minimum(1, x * 400) * np.minimum(1, (.07 - x) * 200); ekle(L, b, t - .03, .012); ekle(R, b, t - .03, .014)
dr = yuk(A + 'sfx/drip.mp3'); dr = dr[:int(1.2 * SR)] / np.abs(dr).max()
for t, k in ((14.45, .075), (15.75, .10)): ekle(L, dr, t, k); ekle(R, dr, t, k * .8)
m = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '0', '-i', A + 'music/huzun.mp3', '-t', '30', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; m = np.frombuffer(m, np.float32).reshape(-1, 2)[:N].astype(float); M = np.zeros((N, 2)); M[:len(m)] = m; M *= .125 / np.sqrt(np.mean(M ** 2))
e = np.sqrt(np.maximum(0, suz(ses ** 2, 0, 4))); duck = 1 - .45 * np.clip(e * 10, 0, 1); kap = np.clip(tt / 1.6, 0, 1) * np.clip((29.95 - tt) / 2.4, 0, 1); kap2 = np.clip(tt / .5, 0, 1) * np.clip((29.95 - tt) / 1.0, 0, 1)
g = 10 ** (-12.5 / 20); X = np.stack([ses + M[:, i] * duck * kap * g + a * kap2 * 1.15 for i, a in enumerate((L, R))], 1); X = np.tanh(X * 1.05); X.astype(np.float32).tofile(O + 'x.f32')
I = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', O + 'x.f32']; olc = lambda a: subprocess.run(['ffmpeg', '-hide_banner', *a, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]; i0 = float(re.search(r'I:\s+(-?[\d.]+)', olc(I))[1]); kaz = -14 - i0
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-af', f'volume={kaz:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=0:latency=1,aresample={SR}', '-t', '30', O + 'ses.wav'], check=True); s = olc(['-i', O + 'ses.wav']); kaz += -14 - float(re.search(r'I:\s+(-?[\d.]+)', s)[1])
print(re.findall(r'(?:I|LRA|Peak):\s+-?[\d.]+', s)); os.remove(O + 'x.f32')

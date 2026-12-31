# yansıma/aydınlatma çevresi: alçak güneşli göl kıyısı (eş dikdörtgen)
import numpy as np, cv2, os, OpenEXR
W, H = 2048, 1024; v, u = np.mgrid[0:H, 0:W]; el = (0.5 - (v + .5) / H) * np.pi; az = ((u + .5) / W - .5) * 2 * np.pi; g = np.random.default_rng(2); C = np.zeros((H, W, 3), np.float32); s = np.clip(el / 1.2, 0, 1)[..., None]
C[:] = np.array([1.05, .98, .88]) * (1 - s) + np.array([.42, .60, .92]) * s; C *= 1.0
def gunes(a, e, k, r, p): d = np.arccos(np.clip(np.sin(el) * np.sin(e) + np.cos(el) * np.cos(e) * np.cos(az - a), -1, 1)); return p * np.exp(-(d / r) ** k)[..., None] * np.array([1, .80, .55])
C += gunes(1.9, .35, 1.3, .35, 5.)
n = np.interp(np.arange(W), np.linspace(0, W, 160), g.uniform(.02, .16, 160)); t = np.interp(np.arange(W), np.linspace(0, W, 420), g.uniform(-.03, .03, 420)); ag = np.where(np.cos(az[0] - 2.4) > -.2, .30 + 2.5 * t + .10 * np.sin(az[0] * 9), 0); bi = np.repeat(g.uniform(.03, .22, 128), W // 128); sil = np.maximum(np.where(np.cos(az[0] - 2.4) > -.2, ag, bi), .02); m = (el < sil) & (el > 0); C[m] = C[m] * .22 + np.array([.05, .055, .045])
y = el <= 0; C[y] = (np.array([.36, .36, .35]) * (1 - .35 * np.clip(-el / 1.2, 0, 1))[..., None])[y]; C = cv2.GaussianBlur(C, (0, 0), 1.2).astype(np.float32)
with OpenEXR.File({'compression': OpenEXR.ZIP_COMPRESSION, 'type': OpenEXR.scanlineimage}, {'RGB': C}) as f: f.write(os.environ['O'] + '/por/cevre.exr')

# göl kıyısı plakasından bulanık portre arka planı (doğrusal EXR). python arka.py kay [t]
import sys, os, numpy as np, cv2, OpenEXR; import montaj as m
PO = m.O + 'por/'; W, H = 960, 1200; kay = float(sys.argv[1])
class Y_:
    def __getattr__(s, k): return getattr(G_, k)
    def bitir(s, o, *a): s.o = o.copy()
G_ = m.L; m.L = Y_(); t = float(sys.argv[2]) if len(sys.argv) > 2 else 21.; dk = m.kat('s5'); dk['kar'] = []; m.kare(t, 960); b = m.L.o[..., :3]; h, w = b.shape[:2]; k = h * .92; hw = k * W / H; x0 = int(np.clip(w * kay, 0, w - hw)); b = cv2.resize(b[:int(k), x0:x0 + int(hw)], (W, H), interpolation=cv2.INTER_CUBIC); b = cv2.GaussianBlur(np.maximum(b, 0), (0, 0), W * .012)
with OpenEXR.File({'compression': OpenEXR.ZIP_COMPRESSION, 'type': OpenEXR.scanlineimage}, {'RGB': np.ascontiguousarray(b.astype(np.float32))}) as f: f.write(PO + 'arka.exr')

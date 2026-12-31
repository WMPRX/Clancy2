# tek tek teller: saç (iki katlı tutam), saç çizgisi, kaş, kirpik, kirli sakal, ayva tüyü
from yuz import *
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); EZ, EY = 1.6347, -.1292
def gv(P, f, s=0, d=None): Q = np.asarray(P) * f + np.array([s * 3.1, s * 1.7, s * .9]); return np.array([mn.noise_vector(Vector(q)) for q in Q])
def g1(P, f, s=0): Q = np.asarray(P) * f + np.array([s * 3.1, s * 1.7, s * .9]); return np.array([mn.noise(Vector(q)) for q in Q])
class Yuzey:   # dinlenme hâlinde pürüzsüz kafa yüzeyi
    def __init__(s, p):
        t = np.abs(tgt('ears/l-ear-size-big')).sum(1) + np.abs(tgt('ears/r-ear-size-big')).sum(1); a = p.body.data.attributes.new('kulak', 'FLOAT', 'POINT'); a.data.foreach_set('value', (t[p.u] / t.max()).astype(np.float32)); G = [(m, m.show_viewport) for m in p.body.modifiers]
        for m, _ in G: m.show_viewport = False
        q = p.body.modifiers.new('gec', 'SUBSURF'); q.levels = 2; dg = bpy.context.evaluated_depsgraph_get(); me = p.body.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); n = len(me.vertices); V = np.empty(n * 3, np.float32); me.attributes['position'].data.foreach_get('vector', V); s.V = V.reshape(-1, 3).astype(float); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); k = np.empty(n, np.float32); me.attributes['kulak'].data.foreach_get('value', k); s.k = k; s.T = T[s.V[T][:, :, 2].max(1) > 1.47]; p.body.modifiers.remove(q)
        for m, g in G: m.show_viewport = g
        s.b = BVHTree.FromPolygons(s.V.tolist(), s.T.tolist())
    def at(s, N, rng, sart=None):   # yüzeyde düzgün rastgele nokta; sart(P, kulak) -> olasılık
        A, B_, C = (s.V[s.T[:, i]] for i in range(3)); n = np.cross(B_ - A, C - A); a = np.linalg.norm(n, axis=1); o = []; m = 0
        while m < N:
            i = rng.choice(len(a), 400000, p=a / a.sum()); u, v = rng.random((2, len(i))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = np.stack([1 - u - v, u, v], 1); P = A[i] * w[:, :1] + B_[i] * w[:, 1:2] + C[i] * w[:, 2:]; K = (s.k[s.T[i]] * w).sum(1); q = rng.random(len(P)) < sart(P, K, n[i] / a[i][:, None]); o.append((P[q], (n[i] / a[i][:, None])[q])); m += q.sum()
            if q.sum() < 50: raise ValueError('bölge boş')
        P, n_ = np.concatenate([x[0] for x in o])[:N], np.concatenate([x[1] for x in o])[:N]; return P, n_
    def it(s, X, m):   # yüzeyden en az m uzakta tut
        for i in range(len(X)):
            h = s.b.find_nearest(Vector(X[i]), .03)
            if h[0] is not None:
                nn = np.array(h[1]); d = (X[i] - np.array(h[0])) @ nn
                if d < m[i]: X[i] += nn * (m[i] - d)
        return X
def cizgi_z(x, P=None): ax = np.abs(x); return 1.6975 - .0085 * np.clip(ax / .05, 0, 1.4) ** 2 + .0048 * np.exp(-((ax - .043) / .013) ** 2)
kulaksiz = lambda P: ((P[:, 1] + .054) / .0195) ** 2 + ((P[:, 2] - 1.612) / .0285) ** 2 > 1
def sacli(P, K, n, kay=0., yum=.017):
    x, y, z = P.T; w = g1(P, 95, 3) * .0052 + g1(P, 300, 4) * .0034; on = sm(z - cizgi_z(x) + w - kay, -.001, yum) ** 1.4; yo = np.interp(z, [1.60, 1.632, 1.655, 1.672, 1.69], [-.082, -.086, -.093, -.099, -.112]); yan = sm(y - yo + w * 1.2 - kay, -.002, .015) ** 1.3 * sm(z, 1.5985 + .02 * sm(y, -.055, -.045), 1.612 + .02 * sm(y, -.055, -.045)); ens = sm(y, -.022, -.008) * sm(z, 1.576, 1.602); k = np.maximum(np.maximum(on, yan), ens); return k * kulaksiz(P) * (z > 1.55)
def buyut(Y, R, Nn, L, dr, yer, ofs, adim=13, sert=.70, dal=.5, fr=70, s=0):   # kılavuz tel: yönü giderek hedefe döner, yüzeye girmez
    X = R.copy(); d = U(Nn * (.35 + .55 * ofs[:, None]) + dr * .6); o = [X.copy()]
    for k in range(1, adim):
        t = k / (adim - 1); h = U(dr + gv(R + np.array([0, 0, t * .010]), fr, s) * dal * (.5 + t) + np.array([0, 0, -1.]) * (yer * t * t)[:, None]); d = U(d * sert + h * (1 - sert)); X = X + d * (L / (adim - 1))[:, None]; X = Y.it(X, .0012 + .0075 * ofs * min(1, k / 4)); o.append(X.copy())
    return np.stack(o, 1)
def sac_kur(p, Y, mat, matb, rng, N=125000):
    GR, GN = Y.at(2600, rng, sacli); x, y, z = GR.T; ust = sm(z, 1.682, 1.716); on = sm(-y, .070, .118); yan = 1 - ust; ns = g1(GR, 60, 1)
    L = ((.0032 + .0095 * sm(z, 1.625, 1.695)) * yan + (.030 + .012 * on) * ust) * (1 + .28 * ns) * rng.uniform(.88, 1.12, len(GR)); sx = np.sign(x)
    dr = np.stack([ust * (.52 - 3.2 * x * (1 - on)) + yan * sx * .10, ust * (.72 - .22 * on) + yan * .55, ust * (.34 + .30 * on) - yan * .74], 1); dr = U(dr + gv(GR, 48, 2) * .62 * ust[:, None] + gv(GR, 60, 7) * .12 * yan[:, None])
    G = buyut(Y, GR, GN, L, dr, .62 * ust, ust, dal=.55, fr=55, s=5); K = G.shape[1]; t = np.linspace(0, 1, K)[None, :, None]
    R, Nn = Y.at(N, rng, sacli); from mathutils.kdtree import KDTree; kd = KDTree(len(GR)); [kd.insert(Vector(v), i) for i, v in enumerate(GR)]; kd.balance(); I = np.zeros((N, 3), int); W = np.zeros((N, 3))
    for i in range(N):
        for j, (_, q, u) in enumerate(kd.find_n(Vector(R[i]), 3)): I[i, j] = q; W[i, j] = 1 / (u + 2e-4) ** 2
    W /= W.sum(1, keepdims=True); of = G - G[:, :1]; S = sum(of[I[:, j]] * W[:, j, None, None] for j in range(3)); u_ = sm(R[:, 2], 1.682, 1.716)
    A = (G[I[:, 0]] - R[:, None]); kum = np.clip(.42 + .35 * g1(GR[I[:, 0]], 200, 8), .05, .85) * (.25 + .75 * u_); S = R[:, None] + S * (1 - kum[:, None, None] * t ** 1.4) + A * (kum[:, None, None] * t ** 1.4)
    M = N // 11; c = rng.choice(N, M, replace=False); kd = KDTree(M); [kd.insert(Vector(R[j]), i) for i, j in enumerate(c)]; kd.balance(); b = np.array([c[kd.find(Vector(v))[1]] for v in R]); k2 = (rng.uniform(.25, .85, N) * (.35 + .65 * u_))[:, None, None] * t ** 1.1; S = S * (1 - k2) + (S[b] + (R - R[b])[:, None] * .18) * k2   # ince tutam
    ln = (rng.beta(6, 1.4, N) * .40 + .66)[:, None, None]; S = R[:, None] + (S - R[:, None]) * ln; dg = rng.normal(size=(N, 1, 3)) * .0011 * u_[:, None, None] + rng.normal(size=(N, 1, 3)) * .0004; S = S + dg * t ** 1.5; kv = rng.normal(size=(N, 5, 3)).cumsum(1); T5 = np.linspace(0, 4, K); i0 = np.minimum(T5.astype(int), 3); f = (T5 - i0)[None, :, None]; S += (kv[:, i0] * (1 - f) + kv[:, i0 + 1] * f) * .00026 * t * (.4 + .6 * u_)[:, None, None]
    uc = rng.random(N) < .022; S[uc] += (U(rng.normal(size=(uc.sum(), 3)) + np.array([0, 0, .5]))[:, None] * (rng.uniform(.002, .010, uc.sum()) * u_[uc])[:, None, None]) * t ** 1.6   # uçuşan tel
    sac('por_sac', R, S, None, rng.uniform(3.2e-5, 5.0e-5, N), mat, p.rig, n=K, coll=p.coll, ucinc=.35)
    # saç çizgisi: ince, kısa, seyrek bebek telleri
    n = 5200; kn = lambda P, K_, n_: np.clip(sacli(P, K_, n_, -.0075, .008) - sacli(P, K_, n_, .004), 0, 1) * (P[:, 1] < -.035); R, Nn = Y.at(n, rng, kn); u_ = sm(R[:, 2], 1.67, 1.70); d = np.stack([.30 * u_ + np.sign(R[:, 0]) * .2 * (1 - u_), .25 * u_ + .55 * (1 - u_), .85 * u_ - .75 * (1 - u_)], 1); G = buyut(Y, R, Nn, rng.uniform(.004, .015, n) * (.45 + .55 * u_), U(d + gv(R, 90, 4) * .55 + rng.normal(size=(n, 3)) * .22), .5 * u_, u_ * .35, 9, dal=.5, fr=120, s=9); sac('por_bebek', R, G, None, rng.uniform(1.3e-5, 2.6e-5, n), matb, p.rig, n=9, coll=p.coll, ucinc=.3)
def onden(Y, x, z):   # önden bakışta yüzey noktası
    o = [Y.b.ray_cast(Vector((a, -.4, b)), Vector((0, 1, 0))) for a, b in zip(x, z)]; k = np.array([q[0] is not None for q in o]); return k, np.array([q[0] if q[0] else (0, 0, 0) for q in o], float), np.array([q[1] if q[0] else (0, -1, 0) for q in o], float)
def yatir(d, n, kalk): d = d - n * (d * n).sum(1, keepdims=True); return U(U(d) + n * np.asarray(kalk).reshape(-1, 1))
def egri(R, d0, d1, L, K, Nn=None): t = np.linspace(0, 1, K)[None, :, None]; return R[:, None] + (d0[:, None] * t + (d1 - d0)[:, None] * t * t * .5) * L[:, None, None]
def kas_kur(p, Y, mat, rng):
    for yn in (-1, 1):
        n = 1150; u = rng.beta(1.15, 1.25, n * 3); v = np.clip(rng.normal(0, .46, n * 3), -1.15, 1.15); ax = .0112 + .040 * u; or_ = np.interp(ax, [.010, .024, .037, .052], [1.6518, 1.6550, 1.6566, 1.6524]) + (.0007 if yn > 0 else 0); yar = np.interp(u, [0, .12, .5, .8, 1], [.0044, .0058, .0049, .0033, .0012]); se = np.interp(u, [0, .10, .3, 1], [.28, .62, 1, .75]) * np.exp(-(v / .95) ** 4); k = np.where(rng.random(n * 3) < se)[0][:n]; u, v, ax, z = u[k], v[k], ax[k], (or_ + v * yar)[k]; ok, R, Nn = onden(Y, yn * ax, z); u, v, R, Nn = u[ok], v[ok], R[ok], Nn[ok]
        uz = np.interp(u, [0, .2, .55, 1], [1.25, .95, .30, -.25]) - v * .55 * sm(u, .12, .4); d = np.stack([yn * np.interp(u, [0, .15, .4, 1], [.25, .62, 1, 1]), np.zeros(len(u)), uz], 1) + rng.normal(size=(len(u), 3)) * .16 + gv(R, 260, 3) * .30; d0 = yatir(d, Nn, .50 * np.ones(len(u))); d1 = yatir(d + np.array([yn * .5, 0, -.35]), Nn, .14 * np.ones(len(u))); L = np.interp(u, [0, .15, .6, 1], [.0060, .0084, .0088, .0055]) * rng.uniform(.6, 1.1, len(u)); sac(f'por_kas{yn}', R, egri(R - Nn * .0002, d0, d1, L, 7), None, rng.uniform(3.0e-5, 5.2e-5, len(R)), mat, p.rig, n=7, coll=p.coll, ucinc=.15)
        m = 70; ax = rng.uniform(.012, .05, m); ok, R, Nn = onden(Y, yn * ax, np.interp(ax, [.010, .024, .037, .052], [1.6518, 1.6550, 1.6566, 1.6524]) + rng.choice([-1, 1], m) * rng.uniform(.0035, .0065, m)); R, Nn = R[ok], Nn[ok]; d = yatir(np.tile([yn * .8, 0, .3], (len(R), 1)) + rng.normal(size=(len(R), 3)) * .3, Nn, .25 * np.ones(len(R))); sac(f'por_kass{yn}', R, egri(R, d, d, rng.uniform(.002, .0045, len(R)), 5), None, 2.0e-5, mat, p.rig, n=5, coll=p.coll, ucinc=.2)
def kirpik_kur(p, mat, rng):
    q = p.proxy('eyelashes/eyelashes02/eyelashes02.json', 'gk'); V = np.array([v.co[:] for v in q.data.vertices]); E = np.array([e.vertices[:] for e in q.data.edges]); n = len(V); kom = [set() for _ in range(n)]; [(kom[a].add(b), kom[b].add(a)) for a, b in E]; fs = np.zeros(n, int); [np.add.at(fs, list(f.vertices), 1) for f in q.data.polygons]; bpy.data.objects.remove(q); gor = set(); S = []; L = []; KL = []
    for i in range(n):
        if i in gor: continue
        ad = {i}; y = [i]
        while y: a = y.pop(); [(ad.add(b), y.append(b)) for b in kom[a] if b not in ad]
        gor |= ad; kos = [a for a in ad if fs[a] == 1]; en = None
        for a in kos:   # kısa kenar: köşeden köşeye 4 adım
            uz = {a: [a]}; y = [a]
            while y:
                b = y.pop(0)
                for c in kom[b]:
                    if c in ad and c not in uz and fs[c] <= 2: uz[c] = uz[b] + [c]; y.append(c)
            for b in kos:
                if b != a and b in uz and len(uz[b]) == 5: en = uz[b]
        if en is None: print('## kirpik şerit?', len(ad), len(kos)); continue
        sut = [en]; kul = set(en)
        while True:
            yn = []
            for a in sut[-1]: b = [c for c in kom[a] if c in ad and c not in kul and c not in yn]; b = [c for c in b if True]; yn.append(b[0] if len(b) == 1 else -1)
            if -1 in yn: break
            sut.append(yn); kul |= set(yn)
        C = V[np.array(sut)]; c0 = np.array([np.sign(C[0, 0, 0]) * .02935, -.1308, 1.6351]); C = C if np.linalg.norm(C[:, 0] - c0, axis=1).mean() < np.linalg.norm(C[:, -1] - c0, axis=1).mean() else C[:, ::-1]; ustk = (C[:, -1, 2] - C[:, 0, 2]).mean() > 0; m = 210 if ustk else 105; s = np.sort(rng.random(m)) * (len(C) - 1); ku = np.round(s * 3.2) / 3.2; s_u = s * .55 + ku * .45
        def ar(s, k): i = np.clip(s.astype(int), 0, len(C) - 2); f = (s - i)[:, None]; return C[i, k] * (1 - f) + C[i + 1, k] * f
        R = ar(s, 0) * .72 + ar(s, 1) * .28; K = 8; P = np.stack([ar(s * (1 - j / 4) + np.clip(s_u, 0, len(C) - 1.001) * j / 4, j) for j in range(5)], 1); t5 = np.linspace(0, 4, K); i = np.minimum(t5.astype(int), 3); f = (t5 - i)[None, :, None]; Q = P[:, i] * (1 - f) + P[:, i + 1] * f; bo = (1.0 if ustk else .58) * rng.uniform(.55, 1.08, m) * np.clip(np.sin(np.pi * np.clip(s / (len(C) - 1), .04, .97)) ** .35, .3, 1); Q = R[:, None] + (Q - Q[:, :1]) * bo[:, None, None] + rng.normal(size=(m, 1, 3)) * .0005 * np.linspace(0, 1, K)[None, :, None]; sac(f'por_kirpik{len(S)}', R, Q, None, rng.uniform(3.8e-5, 5.6e-5, m) * (1 if ustk else .7), mat, p.rig, n=K, coll=p.coll, ucinc=.12); S.append((ustk, len(C)))
    print('## kirpik', S)
def sakal_kur(p, Y, mat, matt, rng, sakal_m):   # sakal_m(P)->0..1 harita örneği
    R, Nn = Y.at(19000, rng, lambda P, K, n: sakal_m(P) * kulaksiz(P)); n = len(R); d = np.stack([np.sign(R[:, 0]) * .25, .15 * np.ones(n), -np.ones(n)], 1) + gv(R, 70, 2) * .6 + rng.normal(size=(n, 3)) * .25; L = np.clip(rng.lognormal(-.35, .45, n), .25, 2.2) * .00125 * np.interp(R[:, 2], [1.51, 1.56, 1.60], [1.1, 1, .8]); d0 = yatir(d, Nn, .55 * np.ones(n)); sac('por_sakal', R, egri(R - Nn * .0001, d0, yatir(d, Nn, .2 * np.ones(n)), L, 4), None, rng.uniform(2.6e-5, 4.4e-5, n), mat, p.rig, n=4, coll=p.coll, ucinc=.55)
    yz = lambda P, K, n: (P[:, 1] < -.035) * (P[:, 2] > 1.505) * (P[:, 2] < 1.712) * (1 - .9 * np.exp(-(P[:, 0] / .012) ** 2 - ((P[:, 2] - 1.605) / .02) ** 2)) * (1 - np.exp(-((np.abs(P[:, 0]) - .0293) / .017) ** 4 - ((P[:, 2] - 1.6345) / .007) ** 4)) * (1 - (np.abs(P[:, 0]) < .027) * (np.abs(P[:, 2] - 1.5642) < .009)); R, Nn = Y.at(46000, rng, yz); n = len(R); d = np.stack([np.sign(R[:, 0]) * .6, .35 * np.ones(n), -.75 + 1.2 * sm(R[:, 2], 1.655, 1.68)], 1) + gv(R, 45, 6) * .7 + rng.normal(size=(n, 3)) * .22; L = rng.uniform(.0007, .0019, n) * np.interp(np.abs(R[:, 0]), [.03, .07], [.8, 1.35]); sac('por_tuy', R, egri(R, yatir(d, Nn, .6 * np.ones(n)), yatir(d, Nn, .15 * np.ones(n)), L, 4), None, rng.uniform(5e-6, 9e-6, n), matt, p.rig, n=4, coll=p.coll, ucinc=.3)

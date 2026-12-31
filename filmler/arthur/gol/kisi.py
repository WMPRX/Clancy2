from malz import *
from mathutils.bvhtree import BVHTree
from mathutils import noise as mn
def rest(o, V): a = o.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', V.astype(np.float32).ravel())
def alt(o, v=1, r=2): m = o.modifiers.new('alt', 'SUBSURF'); m.levels = v; m.render_levels = r
def lum(path):
    im = img(path); w, h = im.size; a = np.array(im.pixels[:], np.float32).reshape(h, w, -1); return a
def uvv(p):   # köşe -> uv
    b = base(); r = np.zeros((len(b['V']), 2)); r[b['Q'].ravel()] = b['UV'][b['UQ'].ravel()]; return r
U = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def kafa(p):   # kafa derisi olasılığı: saçlı deri dokusundan
    b = base(); a = lum(KOYU)[..., :3].mean(-1); h, w = a.shape; q = uvv(p); i = np.clip((q * [w, h]).astype(int), 0, [w - 1, h - 1]); L = a[i[:, 1], i[:, 0]]; bas = p.V[:, 2] > p.j('eye.L____head')[2] - .06; e = p.j('eye.L____head'); X = np.abs(p.V[:, 0]); y = p.V[:, 1]; z = p.V[:, 2]
    cizgi = e[2] + .066 - .010 * np.clip(X / .05, 0, 1) ** 2 + .006 * np.exp(-((X - .045) / .012) ** 2); on = np.clip((z - cizgi) / .006, 0, 1); sak = np.clip((y - (e[1] + .062)) / .008, 0, 1) * np.clip((z - e[2] + .035) / .01, 0, 1); ense = np.clip((.105 - L) / .04, 0, 1) * (y > e[1] + .07); return np.maximum(np.maximum(on, sak * (L < .22)), ense) * bas * (L < .30)
def tel(p, R, Nn, G, uz, cok, tepe, dal, rng, K=9, kap=.35, sac=.012, bvh=None, C=None):
    """kılavuz tellerden (G,K,3) çocuk tel: uç toplanır, araları dolar"""
    d = np.linalg.norm(R[:, None] - G[None, :, 0], axis=-1); i = d.argmin(1); t = np.linspace(0, 1, K)[None, :, None]; g = G[i]; of = R - g[:, 0]
    S = g + of[:, None] * (1 - t ** 1.3 * (1 - kap)) + U(rng.normal(size=R.shape))[:, None] * (sac * rng.random((len(R), 1, 1)) * t ** 1.5); L = (1 - .25 * rng.random((len(R), 1, 1)))
    return R[:, None] + (S - R[:, None]) * L
def sac_arthur(p, mat, rng):
    b = base(); w = kafa(p); F = b['Q'][b['M'] == 0]; e = p.j('eye.L____head'); c = np.array([0, e[1] + .095, e[2] + .035]); bvh = BVHTree.FromPolygons(p.V[p.u].tolist(), p.F.tolist())
    GR, GN, _, _ = ornekle(p.V, F, w, 640, rng); K = 12; G = np.zeros((len(GR), K, 3))
    for i in range(len(GR)):
        r, n = GR[i], GN[i]; q = r - c; ust = np.clip((q[2] - .035) / .05, 0, 1); on = np.clip((-q[1] - .02) / .07, 0, 1); yan = np.sign(q[0])
        ark = 1 - on; L = (.020 + .058 * ust + .010 * on * ust) * rng.uniform(.75, 1.25); tut = np.array(mn.noise_vector(Vector(r * 13 + np.array([3., 1, 7])))); tar = U(np.array([.62 * ust + .22 * yan * (1 - ust), .40 * ark * ust + .50 * (1 - ust) + .30 * on * ust, -.95 * (1 - ust) + (.30 + .62 * on) * ust]) + tut * .75 * ust)
        d = U(n * (.55 + .75 * ust) + tar * .55); x = r.copy(); G[i, 0] = x; ph = mn.noise_vector(Vector(r * 22))
        for k in range(1, K):
            t = k / (K - 1); dal = np.array(mn.noise_vector(Vector(r * 16 + np.array([0, 0, t * 2.6])))) * .62; hed = U(tar + dal + np.array([0, 0, -(.80 - .25 * on) * t * t])); d = U(d * .72 + hed * .42); x = x + d * L / (K - 1)
            h = bvh.find_nearest(Vector(x)); 
            if h[0] is not None:
                nn = np.array(h[1]); s = (x - np.array(h[0])) @ nn; m = .003 + .011 * ust * min(1, k / 4)
                if s < m: x = x + nn * (m - s)
            G[i, k] = x
    R, _, _, _ = ornekle(p.V, F, w, 58000, rng); S = tel(p, R, None, G, None, None, None, None, rng, K=K, kap=.22, sac=.009); return sac(p.ad + '_sac', R, S, None, 7.5e-5, mat, p.rig, coll=p.coll)
def sac_kerem(p, mat, rng):
    b = base(); w = kafa(p); F = b['Q'][b['M'] == 0]; e = p.j('eye.L____head'); top = p.V[p.u, 2].max() + .012; R, Nn, _, _ = ornekle(p.V, F, w, 60000, rng); q = R[:, 2] - (e[2] + .045)
    ust = np.clip(q / .028, 0, 1); yuk = np.clip(top + .004 * R[:, 1] * 10 - R[:, 2], .003, .06); L = np.where(ust > .02, .0025 + ust ** 1.5 * (yuk - .0025), .0022) * rng.uniform(.93, 1.02, len(R)); d = U(Nn * (1 - .75 * ust[:, None]) + np.array([0, 0, 1.]) * ust[:, None] * 1.0); K = 7; t = np.linspace(0, 1, K)[None, :, None]
    kiv = np.stack([[np.array(mn.noise_vector(Vector(r * 90 + np.array([0, 0, k * .5])))) for k in range(K)] for r in R]) * .0022 * t * ust[:, None, None]; S = R[:, None] + d[:, None] * L[:, None, None] * t + kiv + rng.normal(size=(len(R), 1, 3)) * .0012 * t; S[..., 2] = np.minimum(S[..., 2], np.maximum(R[:, None, 2] + .003, top + .003))
    return sac(p.ad + '_sac', R, S, None, 7e-5, mat, p.rig, coll=p.coll)
def kas(p, yol, mat, rng, N=900, L=.0085, kal=4.2e-5):   # kaş: kaş yaması dokusunun saydamlığından tel
    q = J('public/data/proxies/eyebrows/' + yol + '/' + yol + '.json'); md = q['metadata']; r = np.array(md['ref_vIdxs']); V = B((p.Vm[r] * np.array(md['weights'])[..., None]).sum(1) + np.array(md['offsets']) * .2); F = np.array(q['faces']).reshape(-1, 10); uv = np.zeros((len(V), 2)); uv[F[:, 1:5].ravel()] = np.array(q['uvs'][0]).reshape(-1, 2)[F[:, 6:10].ravel()]
    a = lum(D + f'public/data/proxies/eyebrows/{yol}/textures/{yol}.png'); a = a[..., 3] if a.shape[-1] > 3 else 1 - a[..., 0]; h, w = a.shape; R, Nn, T, bc = ornekle(V, F[:, 1:5], np.ones(len(V)), N * 14, rng); u = (uv[T] * bc[..., None]).sum(1); al = a[np.clip((u[:, 1] * h).astype(int), 0, h - 1), np.clip((u[:, 0] * w).astype(int), 0, w - 1)]; k = np.where(rng.random(len(R)) < np.clip(al * 1.2 - .1, 0, 1))[0][:N * 2]; R, Nn = R[k], Nn[k]; Nn = np.where((Nn[:, 1:2] > 0), -Nn, Nn)
    s = np.sign(R[:, :1]); ic = np.clip(1 - (np.abs(R[:, 0]) - .012) / .035, 0, 1)[:, None]; d = U(Nn * .38 + np.concatenate([s * (.9 - .5 * ic), np.zeros_like(s) + .1, .15 + .75 * ic], 1) + rng.normal(size=R.shape) * .10); tn = (d * Nn).sum(1, keepdims=True); d = U(d - Nn * (tn - .22)); K = 5; t = np.linspace(0, 1, K)[None, :, None]; ln = L * rng.uniform(.6, 1.1, (len(R), 1, 1)) * (.45 + .55 * ic[..., None]); S = R[:, None] + d[:, None] * ln * t + np.array([0, .32, -.22])[None, None] * ln * t * t * .8; return sac(p.ad + '_kas', R, S, None, kal, mat, p.rig, n=K, coll=p.coll)
def sakal(p, mat, rng, N=5200):   # çene sakalı + bıyık
    b = base(); F = b['Q'][b['M'] == 0]; ag = p.j('oris05____head'); ust = p.j('oris01____head'); cx = p.V[:, 0]; z = p.V[:, 2]; y = p.V[:, 1]; bz = (ag[2] + ust[2]) / 2; w = np.zeros(len(z)); on = y < ag[1] + .035
    r = np.hypot(cx / .026, (z - (bz - .006)) / .036); cen = (r > .80) & (r < 1.28) & on & (np.abs(cx) < .034); alt = (z < bz - .020) & (z > bz - .056) & (np.abs(cx) < .021) & on; w[cen | alt] = 1; R, Nn, _, _ = ornekle(p.V, F, w, N, rng)
    as_ = np.clip((bz - .012 - R[:, 2]) / .035, 0, 1)[:, None]; d = U(Nn * .55 + np.stack([np.sign(R[:, 0]) * .25, np.zeros(len(R)), -np.ones(len(R))], 1) * (.6 + .4 * as_) + rng.normal(size=R.shape) * .16); L = (.0045 + .011 * as_[..., None]) * rng.uniform(.7, 1.1, (len(R), 1, 1)); K = 5; t = np.linspace(0, 1, K)[None, :, None]; S = R[:, None] + d[:, None] * L * t; return sac(p.ad + '_sakal', R, S, None, 5e-5, mat, p.rig, coll=p.coll)
def ellip(c, r, n=32): 
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, location=c, scale=r); return bpy.context.object
def kapsul(a, b, r0, r1, n=9): return [ellip(tuple(np.array(a) + (np.array(b) - np.array(a)) * i / (n - 1)), (r0 + (r1 - r0) * i / (n - 1),) * 3, 20) for i in range(n)]
def birles(L, ad, vox=.004, sm=8):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = L[0]; o.name = ad; m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; q = o.modifiers.new('s', 'SMOOTH'); q.iterations = sm; q.factor = .5; bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s'); o.data.shade_smooth(); return o
def eldiven(p, y, renk, manset, ad):   # y: 'L'/'R'. el uzayı: +Y parmak yönü, +Z el sırtı, +X baş parmak
    s = 1.0; pad = birles([ellip((0, .062, .000), (.054, .066, .047)), ellip((0, .112, .012), (.060, .050, .054)), ellip((-.004, .098, -.030), (.052, .048, .034)), ellip((0, .150, -.004), (.052, .024, .042)), ellip((0, .015, 0), (.043, .040, .040))], ad + '_ped', .0035, 10)
    bas = birles(kapsul((.046, .030, -.012), (.060, .082, -.022), .019, .023) + kapsul((.060, .082, -.022), (.046, .122, -.034), .023, .019), ad + '_bas', .003, 6)
    K = 48; Z = np.linspace(-.098, .012, 23); V = []; 
    for z in Z:
        r = .0455 - .004 * np.clip((z + .02) / .03, 0, 1) + .0022 * np.sin(z * 420) * (z > -.07) + .0025 * (z < -.088)
        for k in range(K): a = 2 * np.pi * k / K; V.append((r * np.cos(a) * 1.05, z, r * np.sin(a) * .97))
    F = [(i * K + k, i * K + (k + 1) % K, (i + 1) * K + (k + 1) % K, (i + 1) * K + k) for i in range(len(Z) - 1) for k in range(K)]; man = mesh(ad + '_man', np.array(V), F); q = man.modifiers.new('k', 'SOLIDIFY'); q.thickness = .006
    ker = mesh(ad + '_bant', np.array([((.0485 + .001 * (k % 2)) * np.cos(2 * np.pi * k / K) * 1.05, z, .0485 * np.sin(2 * np.pi * k / K) * .97) for z in (-.066, -.032) for k in range(K)]), [(k, (k + 1) % K, K + (k + 1) % K, K + k) for k in range(K)]); q = ker.modifiers.new('k', 'SOLIDIFY'); q.thickness = .004; q.offset = 1
    dik = bpy.data.curves.new(ad + '_dikis', 'CURVE'); dik.dimensions = '3D'; dik.bevel_depth = .0016; sp = dik.splines.new('NURBS'); T = np.linspace(0, 1, 26); sp.points.add(25)
    bv = BVHTree.FromPolygons([v.co[:] for v in pad.data.vertices], [q.vertices[:] for q in pad.data.polygons])
    for i, u in enumerate(T): a = np.pi * (-.02 + 1.04 * u); h = bv.find_nearest(Vector((.075 * np.cos(a), .10 + .07 * np.sin(a) - .05 * (1 - np.sin(a)), -.012))); sp.points[i].co = (*(h[0] + h[1] * .0006), 1)
    dk = bpy.data.objects.new(ad + '_dikis', dik); bpy.context.scene.collection.objects.link(dk)
    m1 = deri(ad + '_deri', renk); m2 = deri(ad + '_manset', manset, .4, .5); H = p.H['wrist.' + y]; yy = np.array(p.j('wrist.%s____tail' % y) - p.j('wrist.%s____head' % y)); yy = U(yy); th = p.j('finger1-1.%s____head' % y) - p.j('finger5-1.%s____head' % y); xx = U(th - (th @ yy) * yy); zz = np.cross(xx, yy); 
    ay = 1
    if zz[2] < 0: zz = -zz; ay = -1
    M = Matrix(np.vstack([np.column_stack([xx, yy, zz, np.array(H) + yy * .004]), [0, 0, 0, 1]]).tolist())
    if ay < 0: M = Matrix(np.vstack([np.column_stack([xx, yy, zz, np.array(H) + yy * .004]), [0, 0, 0, 1]]).tolist())
    L = [pad, bas, man, ker, dk]
    for o, m in zip(L, (m1, m1, m2, m1, m2)):
        o.data.materials.clear(); o.data.materials.append(m)
        if ay < 0 and o.type == 'MESH': o.data.flip_normals()
        b = p.rig.data.bones['wrist.' + y]; o.parent = p.rig; o.parent_type = 'BONE'; o.parent_bone = 'wrist.' + y; o.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted(); o.matrix_basis = M
        if o.name not in p.coll.objects: p.coll.objects.link(o); bpy.context.scene.collection.objects.unlink(o)
    p.el = getattr(p, 'el', {}); p.el[y] = (M, L); return L
def sort(p, renk, bant, serit):   # saten boks şortu
    b = base(); k = b['mats'].index('helper-tights'); z = b['V'][:, 1] - p.y0; V = p.V.copy(); H = p.j('upperleg01.L____head')[2]; dz = p.j('lowerleg01.L____head')[2]; ust = p.j('spine05____head')[2] + .075; altz = dz + .085; Q = b['Q']; sel = (b['M'] == k) & (V[Q][..., 2].max(1) < ust + .02) & (V[Q][..., 2].min(1) > altz); u, F, UQ = sub(V, sel, Q, b['UQ']); X = V[u].copy(); z = X[:, 2]
    c = np.stack([np.where(z < H - .03, np.sign(X[:, 0]) * abs(p.j('upperleg02.L____head')[0]), 0), np.full(len(z), p.j('upperleg01.L____head')[1]), z], 1); d = X - c; d[:, 2] = 0; ac = np.clip((ust - .05 - z) / (ust - altz), 0, 1); X += U(d) * (.006 + .050 * ac ** .8)[:, None]; X[:, 0] = np.where((z < H - .05) & (np.abs(X[:, 0]) < .006), np.sign(V[u][:, 0]) * .006, X[:, 0]); o = mesh(p.ad + '_sort', X, F, coll=p.coll); rest(o, X)
    p._skin(o, b['W'][u], b['I'][u]); o.modifiers['iskelet'].use_deform_preserve_volume = False; alt(o, 1, 2); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .002; o.data.materials.append(saten(p.ad + '_saten', renk)); o.data.materials.append(saten(p.ad + '_bant', bant)); fz = X[F].mean(1); fx = V[u][F].mean(1); yan = np.abs(fx[:, 1] - p.j('upperleg01.L____head')[1]) < .028
    for i, f in enumerate(o.data.polygons): f.material_index = 1 if fz[i, 2] > ust - .045 or (yan[i] and abs(fx[i, 0]) > .1) else 0
    p.sort = o; return o
KAU = 'expression/units/caucasian/'
def kur(ad, hedef, tm, gz, kaş, kesel=True):
    p = Insan(ad, hedef, kes=('finger', 'metacarpal', 'wrist') if kesel else None); rest(p.body, p.V[p.u]); alt(p.body, 1, 2); p.body.data.materials.append(tm); g = p.proxy('eyes/HighPolyEyes/HighPolyEyes.json', ad + '_goz', kemik=lambda v: 'eye.L' if v[0] > 0 else 'eye.R'); g.data.materials.append(gz); g.data.materials.append(kornea(ad + '_kornea')); alt(g, 1, 2); ul = g.data.uv_layers[0].data
    for f in g.data.polygons: f.material_index = int(np.mean([ul[i].uv[0] for i in f.loop_indices]) > .84 and np.mean([ul[i].uv[1] for i in f.loop_indices]) < .15)
    pisir(p.body, ad + '_ten'); p.goz = g; k = p.proxy('eyelashes/eyelashes02/eyelashes02.json', ad + '_kirpik'); k.data.materials.append(alfa(ad + '_kirpikm', D + 'public/data/proxies/eyelashes/eyelashes02/textures/' + os.listdir(D + 'public/data/proxies/eyelashes/eyelashes02/textures')[0], (.03, .018, .012))); return p
def arthur(coll=None):
    h = {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': .45, 'macrodetails/universal-male-young-maxmuscle-averageweight': .55, KAU + 'eye-left-closure': .34, KAU + 'eye-right-closure': .34, KAU + 'mouth-corner-puller': .16, 'eyes/l-eye-size-big': .35, 'eyes/r-eye-size-big': .35, 'nose/nose-scale-vert-decr': .2, 'nose/nose-point-up': .25, 'chin/chin-prominent-more': .2, 'head/head-oval': .3, 'chin/chin-width-max': .15}
    p = kur('arthur', h, ten('arthur_ten', (1.06, .97, .95), 1.02, cil=.75, ter=.7, kizar=.35), goz('arthur_goz', 'green'), None); r = np.random.default_rng(3); k = killi('arthur_kil', (.235, .050, .012), (.16, .062, .026), (.10, .022, .004)); sac_arthur(p, k, r); kas(p, 'eyebrow010', killi('arthur_kas', (.16, .045, .016), (.05, .025, .015)), r); return p
def kerem(coll=None):
    h = {'macrodetails/caucasian-male-young': .72, 'macrodetails/african-male-young': .28, 'macrodetails/universal-male-young-maxmuscle-averageweight': .8, 'macrodetails/universal-male-young-maxmuscle-maxweight': .2, 'macrodetails/height/male-young-maxmuscle-averageweight-maxheight': .22, KAU + 'eyebrows-left-down': .75, KAU + 'eyebrows-right-down': .75, KAU + 'nose-compression': .2, KAU + 'mouth-compression': .25, 'nose/nose-scale-horiz-incr': .25, 'nose/nose-hump-morehump': .25, 'chin/chin-width-max': .5, 'chin/chin-bones-out': .5, 'head/head-square': .5, 'neck/neck-scale-horiz-more': .5, 'eyes/l-eye-size-big': .15, 'eyes/r-eye-size-big': .15}
    p = kur('kerem', h, ten('kerem_ten', (.70, .52, .40), 1.05, sac=(.018, .013, .011), kaz=.92, ter=.9, kizar=.15), goz('kerem_goz', 'brown'), None); r = np.random.default_rng(5); k = killi('kerem_kil', (.010, .008, .007), (.030, .030, .034)); sac_kerem(p, k, r); kas(p, 'eyebrow010', k, r, 1500, .010, 5e-5); sakal(p, k, r); return p

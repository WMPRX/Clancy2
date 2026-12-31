from dunya import *
import bmesh
from sahne import uzuv, cer, gur, sm, OMUR, BOYUN, Q_, X_, Y_, Z_
def kumas(ad, yol, tip='ceket'):
    m, t, P = nt(ad); n = N(t); r = n('Attribute', _attribute_name='rest').outputs['Vector']; uv = n('TexCoord').outputs['UV']; c = n('HueSaturation', Saturation=.62, Value=.92, Color=n('TexImage', _image=img(yol), _interpolation='Cubic', Vector=uv).outputs[0]).outputs[0]; g = n('RGBToBW', Color=c).outputs[0]; ob = n.noise(r, 16., 5., .6)
    w1 = n('TexWave', Vector=n('Mapping', Vector=r, Rotation=(0, .78, 0)).outputs[0], Scale=330., _wave_type='BANDS', _bands_direction='Z', Distortion=.6).outputs[1]; w2 = n.noise(r, 700., 2.); c = n.mix(n.m('MULTIPLY', ob, .35), c, n.mix(1., c, (.45, .45, .45, 1), 'MULTIPLY')); c = n.mix(.35, c, n.mix(1., c, n.mix(w2, (.45, .45, .45, 1), (1.6, 1.6, 1.6, 1)), 'MULTIPLY')); t.links.new(c, P.inputs['Base Color'])
    nm = img(yol.replace('_diffuse', '_normal')); nm.colorspace_settings.name = 'Non-Color'; nn = n('NormalMap', Color=n('TexImage', _image=nm, _interpolation='Cubic', Vector=uv).outputs[0], Strength=1.1).outputs[0]
    P.inputs['Roughness'].default_value = .82; P.inputs['Sheen Weight'].default_value = .35; P.inputs['Sheen Roughness'].default_value = .45; k = n('TexNoise', Vector=n('Mapping', Vector=r, Scale=(1., 1., .55)).outputs[0], Scale=17., Detail=3., Distortion=1.4).outputs[0]
    t.links.new(n('Bump', Height=n.m('ADD', n.m('ADD', n.m('MULTIPLY', w1, .00035), n.m('MULTIPLY', g, .006)), n.m('MULTIPLY', k, .012)), Distance=1., Strength=.75, Normal=nn).outputs[0], P.inputs['Normal']); return m
def eski_deri(ad, renk):   # yıllanmış deri: çatlak ağı, aşınmış kabarık yer, çizik, parlaklık farkı
    m, t, P = nt(ad); n = N(t); o = n('TexCoord').outputs['Object']; v = n('TexVoronoi', Vector=n('Mapping', Vector=o, Scale=(1., .7, 1.)).outputs[0], Scale=300., _feature='DISTANCE_TO_EDGE').outputs[0]; ag = n.ramp(v, (.0, 1.), (.09, 0.)); kir = n('TexNoise', Vector=n('Mapping', Vector=o, Scale=(1., .35, 1.)).outputs[0], Scale=24., Detail=6., Distortion=.7).outputs[0]; kr = n.ramp(kir, (.46, 0.), (.50, 1.), (.54, 0.)); po = n('NewGeometry').outputs['Pointiness']; as_ = n.m('MULTIPLY', n.ramp(n.noise(o, 26., 7., .68), (.50, 0.), (.64, 1.)), n.ramp(po, (.495, .15), (.53, 1.)))
    ciz = n.ramp(n('TexNoise', Vector=n('Mapping', Vector=o, Scale=(9., 1., 6.), Rotation=(.2, .4, .7)).outputs[0], Scale=34., Detail=4.).outputs[0], (.655, 0.), (.685, 1.)); c = n.mix(n.noise(o, 11., 5.), (*[x * .55 for x in renk], 1), (*renk, 1)); c = n.mix(n.m('MULTIPLY', ag, .55), c, (*[x * .25 for x in renk], 1)); c = n.mix(n.m('MULTIPLY', n.m('MAXIMUM', as_, n.m('MULTIPLY', ciz, .8)), .72), c, (.30, .175, .115, 1)); t.links.new(c, P.inputs['Base Color'])
    t.links.new(n.m('ADD', n.m('ADD', .27, n.m('MULTIPLY', n.noise(o, 20., 4.), .22)), n.m('MULTIPLY', as_, .30)), P.inputs['Roughness']); P.inputs['Coat Weight'].default_value = .12; P.inputs['Coat Roughness'].default_value = .2; h = n.m('SUBTRACT', n.m('MULTIPLY', kir, .0022), n.m('ADD', n.m('ADD', n.m('MULTIPLY', ag, .0003), n.m('MULTIPLY', kr, .0007)), n.m('MULTIPLY', ciz, .0003))); t.links.new(n('Bump', Height=h, Distance=1., Strength=.7).outputs[0], P.inputs['Normal']); return m
def arthur_sivil():
    import kisi; h0 = {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': .55, 'macrodetails/universal-male-young-maxmuscle-averageweight': .45, KAU + 'eye-left-closure': .22, KAU + 'eye-right-closure': .22, KAU + 'mouth-corner-puller': .16, 'eyes/l-eye-size-big': .35, 'eyes/r-eye-size-big': .35, 'nose/nose-scale-vert-decr': .2, 'nose/nose-point-up': .25, 'chin/chin-prominent-more': .2, 'head/head-oval': .3, 'chin/chin-width-max': .15}
    p = kur('arthur', h0, ten('arthur_ten', (1.06, .97, .95), 1.02, cil=.42, ter=.22, kizar=.35, sac=(.13, .045, .02), kaz=.5), goz('arthur_goz', 'green'), None, kesel=False); r = np.random.default_rng(3); sac_arthur(p, killi('arthur_kil', (.185, .046, .014), (.15, .066, .032), (.085, .022, .006)), r); kas(p, 'eyebrow010', killi('arthur_kas', (.16, .045, .016), (.05, .025, .015)), r)
    g = 'male_casualsuit05'; PD = 'public/data/proxies/clothes/' + g + '/'; f = next(x for x in os.listdir(D + PD) if x.endswith('.json')); dv = np.array(J(PD + f)['metadata']['deleteVerts'], bool); print('giysi doku', os.listdir(D + PD + 'textures'), 'gizli', dv.sum())
    E0, W0 = np.array(p.H['lowerarm01.L']), np.array(p.H['wrist.L']); ek = W0 - E0; Lk = np.linalg.norm(ek); ek /= Lk; sk = lambda V: ((V - E0) @ ek) / Lk; ys = lambda V: np.linalg.norm(V - E0 - ((V - E0) @ ek)[:, None] * ek, axis=1) < .11; VB = p.V; ac_ = (sk(VB) > .70) & ys(VB) & (VB[:, 0] > .2); dv = dv & ~ac_
    o = p.proxy(f'clothes/{g}/{f}', 'ceket', 1.12); Vc = np.array([v.co[:] for v in o.data.vertices]); sc_ = sk(Vc); kl = ys(Vc) & (sc_ > .45) & (Vc[:, 0] > .2); ye = .45 + (sc_ - .45) * (.76 - .45) / (1.0 - .45); Vc[kl] += ((ye - sc_)[:, None] * ek * Lk)[kl]; o.data.vertices.foreach_set('co', Vc.astype(np.float32).ravel()); rest(o, np.array([v.co[:] for v in o.data.vertices])); alt(o, 1, 2); o.data.materials.append(kumas('ceketm', D + PD + 'textures/' + g + '_diffuse.png')); p.ceket = o; o.data.materials[0].name = 'ceketm'
    a_ = 'shoes04'; b_ = 'public/data/proxies/clothes/' + a_ + '/'; fa = next(x for x in os.listdir(D + b_) if x.endswith('.json')); q = p.proxy('clothes/' + a_ + '/' + fa, 'arthur_ayakkabi', 1.1); rest(q, np.array([v.co[:] for v in q.data.vertices])); alt(q, 1, 1); tx = [x for x in os.listdir(D + b_ + 'textures') if 'diff' in x.lower()] or os.listdir(D + b_ + 'textures'); ma, t_, P_ = nt('bot'); P_.inputs['Base Color'].default_value = (.055, .030, .018, 1); P_.inputs['Roughness'].default_value = .42; q.data.materials.append(ma); dv = dv | np.array(J(b_ + fa)['metadata']['deleteVerts'] or np.zeros(19158), bool)
    p.body.shape_key_add(name='Basis') if not p.body.data.shape_keys else None
    for ad, hd in (('kirp', {KAU + 'eye-left-closure': .80, KAU + 'eye-right-closure': .80}), ('gulum', {KAU + 'mouth-corner-puller': .55}), ('kasic', {KAU + 'eyebrows-left-inner-up': .5, KAU + 'eyebrows-right-inner-up': .5})): p.anahtar(ad, hd).value = 0
    vg = p.body.vertex_groups.new(name='gizli'); vg.add([int(i) for i in np.where(dv[p.u])[0]], 1., 'ADD'); m = p.body.modifiers.new('mask', 'MASK'); m.vertex_group = 'gizli'; m.invert_vertex_group = True
    with bpy.context.temp_override(object=p.body): bpy.ops.object.modifier_move_to_index(modifier='mask', index=0)
    p.el = {}
    for y in 'LR':   # el ekseni: +Y parmak, +X baş parmak, +Z sırt
        yy = U(p.j('wrist.%s____tail' % y) - p.j('wrist.%s____head' % y)); th = p.j('finger1-1.%s____head' % y) - p.j('finger5-1.%s____head' % y); xx = U(th - (th @ yy) * yy); zz = np.cross(xx, yy); zz = zz if zz[2] > 0 else -zz; p.el[y] = (Matrix(np.vstack([np.column_stack([xx, yy, zz, p.H['wrist.' + y]]), [0, 0, 0, 1]]).tolist()), [])
    return p
def dur(p, L, R, bel=(0, 0, 0), bas=(0, 0, 0), goz=(0, 0), nefes=0., kok=(0, 0, 0), parmak=.18):
    Q = {'root': Q_()}; e = lambda v: Q_(X_, v[0]) @ Q_(Y_, v[1]) @ Q_(Z_, v[2])
    for n in OMUR: Q[n] = e([x / 5 for x in bel])
    Q['spine02'] = Q['spine02'] @ Q_(X_, -.010 * nefes); w = {'neck01': .2, 'neck02': .2, 'neck03': .2, 'head': .4}
    for n in BOYUN: Q[n] = e([x * w[n] for x in bas])
    for y, s in (('L', 1), ('R', -1)): Q['clavicle.' + y] = Q_(Y_, -s * (.02 + .012 * nefes)); Q['eye.' + y] = Q_(Z_, goz[0]) @ Q_(X_, goz[1])
    for y in 'LR':
        ax = Vector(np.array(p.el[y][0].to_3x3().col[0])); sg = -1 if (Q_(ax, .3) @ Vector(p.el[y][0].to_3x3().col[1])).dot(Vector(p.el[y][0].to_3x3().col[2])) > 0 else 1
        for i in range(2, 6):
            for j, k in ((1, 1.), (2, 1.2), (3, .8)): Q[f'finger{i}-{j}.{y}'] = Q_(ax, sg * (parmak * (1 + .12 * (i - 3)) if not isinstance(parmak, dict) else parmak[i]) * k)
    if isinstance(parmak, dict): Q['finger1-1.L'] = Q_(Vector(np.array(p.el['L'][0].to_3x3().col[1])), parmak[1])   # baş parmak taşın üstüne
    G = p.fk(Q, kok)
    for y, (W, pole, el, sirt) in (('L', L), ('R', R)): uzuv(p, Q, G, y, Vector(W), Vector(pole), el, sirt)
    p.poz(Q, kok); return Q
def saat(p, y='L'):   # çelik saat: kasa, tırnaklı çerçeve, cam, deri kayış, kırmızı uyarı ışığı
    M = p.el[y][0]; L = []; cy = bpy.ops.mesh.primitive_cylinder_add
    def par(ad, m, **k): cy(**k); o = bpy.context.object; o.name = ad; q = o.modifiers.new('b', 'BEVEL'); q.width = .0009; q.segments = 3; o.data.shade_smooth(); o.data.materials.append(m); L.append(o); return o
    ce, t, P = nt('celik'); n = N(t); o_ = n('TexCoord').outputs['Object']; P.inputs['Metallic'].default_value = 1; P.inputs['Base Color'].default_value = (.56, .57, .58, 1); fir = n('TexNoise', Vector=n('Mapping', Vector=o_, Scale=(1., 40., 1.)).outputs[0], Scale=260., Detail=3.).outputs[0]; ciz = n.ramp(n('TexNoise', Vector=n('Mapping', Vector=o_, Scale=(14., 1., 5.), Rotation=(.1, .2, .6)).outputs[0], Scale=170., Detail=3.).outputs[0], (.63, 0.), (.66, 1.)); t.links.new(n.m('ADD', n.m('ADD', .16, n.m('MULTIPLY', fir, .16)), n.m('MULTIPLY', ciz, .25)), P.inputs['Roughness']); t.links.new(n('Bump', Height=n.m('SUBTRACT', n.m('MULTIPLY', fir, .00005), n.m('MULTIPLY', ciz, .00008)), Distance=1., Strength=.8).outputs[0], P.inputs['Normal'])
    ka, t, P = nt('kadran'); n = N(t); P.inputs['Base Color'].default_value = (.006, .007, .010, 1); P.inputs['Roughness'].default_value = .35; cam, t2, P2 = nt('saatcam'); s2 = kornea('saatcam2'); ur = bpy.data.images.load(os.environ['KAD']) ; uv = n('Mapping', Vector=n('TexCoord').outputs['Object'], Location=(.5, .5, 0), Scale=(1 / .034, 1 / .034, 1)).outputs[0]; it = n('TexImage', _image=ur, Vector=uv, _extension='CLIP').outputs[0]; t.links.new(it, P.inputs['Emission Color']); val = n('Value'); val.name = 'uyari'; val.outputs[0].default_value = 2.; t.links.new(val.outputs[0], P.inputs['Emission Strength'])
    z = .0285; par('kasa', ce, vertices=72, radius=.0205, depth=.0095, location=(0, -.030, z)); par('cerceve', ce, vertices=72, radius=.0195, depth=.0125, location=(0, -.030, z)); par('kad', ka, vertices=72, radius=.0170, depth=.0130, location=(0, -.030, z)); par('cami', s2, vertices=72, radius=.0172, depth=.0142, location=(0, -.030, z)); par('kurma', ce, vertices=24, radius=.0030, depth=.006, location=(.0232, -.030, z), rotation=(0, np.pi / 2, 0))
    K = 56; V = []; 
    for yy in np.linspace(-.041, -.019, 6):
        for k in range(K): a = 2 * np.pi * k / K; V.append((.0315 * np.cos(a), yy, .0255 * np.sin(a) - .0015))
    F = [(i * K + k, i * K + (k + 1) % K, (i + 1) * K + (k + 1) % K, (i + 1) * K + k) for i in range(5) for k in range(K)]; o = mesh('kayis', np.array(V), F); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .0024; q.offset = 1; o.data.materials.append(eski_deri('kayisd', (.085, .034, .014))); L.append(o)
    b = p.rig.data.bones['lowerarm02.' + y]
    for o in L: bm = o.matrix_basis.copy(); o.parent = p.rig; o.parent_type = 'BONE'; o.parent_bone = 'lowerarm02.' + y; o.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted(); o.matrix_basis = M @ bm
    return L
def eldivenler(p, yer):   # taş babanın üstünde bırakılmış eldivenler
    yed = p.el; p.el = {}; S_ = []
    for y, T in zip('LR', yer):
        L = eldiven(p, y, (.30, .016, .014), (.34, .31, .26), 'eb' + y); m1 = eski_deri('ebd' + y, (.30, .018, .015)); m2 = eski_deri('ebm' + y, (.36, .32, .26))
        for o, m in zip(L, (m1, m1, m2, m1, m2)): o.data.materials.clear(); o.data.materials.append(m); o.parent = None; o.matrix_parent_inverse = Matrix.Identity(4); o.matrix_world = T; S_.append(o)
    p.el = yed; return S_

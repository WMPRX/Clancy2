# Göl kıyısı: +Y göle ve şehre bakar, su z=-1.15, rıhtım kenarı y=0
from kisi import *
import random
SU = -1.15; AZ, EL = np.radians(-27), np.radians(17.5)   # güneş: sol öndeki ağaçların tepesinden
GUN = Vector((np.sin(AZ) * np.cos(EL), np.cos(AZ) * np.cos(EL), np.sin(EL)))
SIS_SOG, SIS_SIC = (.42, .53, .68), (1.35, .98, .62)
def sis(m, D=620.):   # atmosferik perspektif: uzaklıkla karşıtlık ve doygunluk düşer, mavi-gri pus gelir; güneşe doğru ısınır
    t = m.node_tree; o = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'); n = N(t); src = o.inputs[0].links[0].from_socket; g = n('NewGeometry'); cd = n('CameraData').outputs['View Distance']; z = n('SeparateXYZ', Vector=g.outputs['Position']).outputs[2]
    al = n.m('MULTIPLY', n.m('EXPONENT', n.m('MULTIPLY', n.m('MAXIMUM', n.m('SUBTRACT', z, SU), 0.), -1 / 5.)), 2.6); yuk = n.m('ADD', n.m('EXPONENT', n.m('MULTIPLY', n.m('MAXIMUM', z, 0.), -1 / 160.)), al); f = n.m('SUBTRACT', 1., n.m('EXPONENT', n.m('MULTIPLY', n.m('MULTIPLY', n.m('MAXIMUM', n.m('SUBTRACT', cd, 6.), 0.), -1 / D), yuk))); f = n.m('MULTIPLY', f, n('LightPath').outputs['Is Camera Ray'])
    do = n('VectorMath', _operation='DOT_PRODUCT'); t.links.new(g.outputs['Incoming'], do.inputs[0]); do.inputs[1].default_value = -GUN; c = n.mix(n.m('POWER', n.m('MAXIMUM', do.outputs['Value'], 0.), 7.), (*SIS_SOG, 1), (*SIS_SIC, 1)); e = n('Emission', Color=c, Strength=1.); x = n('MixShader', Fac=f); t.links.new(src, x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m
def tup(P, R, k):   # noktalar boyunca boru
    P = np.array(P); n = len(P); T = np.gradient(P, axis=0); T = U(T); a = U(np.cross(T, [.31, .17, .93])); b = np.cross(T, a); th = np.arange(k) * 2 * np.pi / k; V = (P[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]) * np.array(R)[:, None, None]).reshape(-1, 3); i = np.arange(n - 1)[:, None] * k; j = np.arange(k)[None]; return V, np.stack([i + j, i + (j + 1) % k, i + k + (j + 1) % k, i + k + j], -1).reshape(-1, 4)
def agac(ad, seed, boy=13., yap=46000, yb=.115):
    r = np.random.default_rng(seed); VV, FF, nv = [], [], 0; ucl = []
    def dal(p, d, R, L, lv):
        nonlocal nv
        n = [9, 8, 6, 5, 4][lv]; P = [p]; d = U(d)
        for i in range(n): d = U(d + r.normal(size=3) * [.05, .13, .18, .24, .3][lv] + np.array([0, 0, [.05, .07, .04, .0, -.05][lv]])); P.append(P[-1] + d * L / n)
        Rr = R * np.linspace(1, .55 if lv < 4 else .3, n + 1); 
        if lv == 0: Rr[0] *= 1.5; Rr[1] *= 1.12
        V, F = tup(P, Rr, [14, 9, 6, 4, 3][lv]); VV.append(V); FF.append(F + nv); nv += len(V)
        if lv >= 3: ucl.extend(P[1:])
        if lv < 4:
            for c in range([8, 6, 5, 4][lv]):
                u = r.uniform([.42, .25, .2, .15][lv], 1.); i = min(n - 1, int(u * n)); q = P[i] + (P[i + 1] - P[i]) * (u * n - i); a = c * 2.4 + r.uniform(-.5, .5); t_ = U(np.array(P[i + 1]) - P[i]); s = U(np.cross(t_, [.3, .2, .9])); s2 = np.cross(t_, s); ac = r.uniform(.6, 1.05); dal(q, t_ * np.cos(ac) + (s * np.cos(a) + s2 * np.sin(a)) * np.sin(ac), Rr[i] * r.uniform(.45, .62), L * [.62, .60, .56, .52][lv] * r.uniform(.75, 1.2), lv + 1)
    dal(np.zeros(3), np.array([0, 0, 1.]), boy * .021, boy * .60, 0); g = mesh(ad + '_g', np.concatenate(VV), np.concatenate(FF)); C = np.array(ucl); c = C[r.integers(0, len(C), yap)] + r.normal(size=(yap, 3)) * .13
    y = U(r.normal(size=(yap, 3)) + [0, 0, -.35]); x = U(np.cross(y, r.normal(size=(yap, 3)))); z = np.cross(x, y); s = yb * r.uniform(.65, 1.25, (yap, 1)); Pt = [(0, 0, 0), (-.42, .45, .10), (0, .5, 0), (.42, .45, .10), (0, 1.05, -.06)]; V = np.stack([c + (x * a + y * b + z * h) * s for a, b, h in Pt], 1).reshape(-1, 3); i = np.arange(yap)[:, None] * 5; F = np.concatenate([i + [0, 2, 1, 1], i + [0, 3, 3, 2], ], 0)
    F = np.concatenate([i + [0, 2, 4, 1], i + [0, 3, 4, 2]]); l = mesh(ad + '_y', V, F, smooth=False); a = l.data.attributes.new('ton', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.repeat(r.random(yap), 5).astype(np.float32)); return g, l
class Dunya:
    def __init__(s, kes=()):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.sc = bpy.context.scene; s.kol = {k: s.K(k) for k in ('uzak', 'agac', 'yakin', 'kisi', 'depo', 'su')}; s.sc.collection.children.unlink(s.kol['depo']); s.gok(); s.malzeme(); s.sehir(); s.kiyi(); s.rihtim()
    def K(s, ad): c = bpy.data.collections.new(ad); s.sc.collection.children.link(c); return c
    def tasi(s, o, k):
        for c in list(o.users_collection): c.objects.unlink(o)
        s.kol[k].objects.link(o); return o
    def kutu(s, l, b, m, k, bev=0., rot=(0, 0, 0), alt=3): bpy.ops.mesh.primitive_cube_add(size=1, location=l, scale=b, rotation=rot); o = bpy.context.object; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m); s.tasi(o, k); (lambda q: (setattr(q, 'width', bev), setattr(q, 'segments', alt)))(o.modifiers.new('b', 'BEVEL')) if bev else None; o.data.shade_smooth() if bev else None; return o
    def gok(s):
        w = bpy.data.worlds.new('w'); s.sc.world = w; t = w.node_tree; n = N(t); bg = next(q for q in t.nodes if q.type == 'BACKGROUND'); sk = n('TexSky'); print('gok tipleri', [i.identifier for i in sk.bl_rna.properties['sky_type'].enum_items]); sk.sky_type = 'MULTIPLE_SCATTERING'; sk.sun_disc = False; sk.sun_elevation = EL; sk.sun_rotation = AZ; sk.air_density = 1.1; sk.aerosol_density = 1.6
        v = n('TexCoord').outputs['Generated']; q = n('SeparateXYZ', Vector=v); z = n.m('MAXIMUM', q.outputs[2], .03); p = n('CombineXYZ', X=n.m('DIVIDE', q.outputs[0], n.m('ADD', z, .10)), Y=n.m('DIVIDE', q.outputs[1], n.m('ADD', z, .10))); bu = n('TexNoise', Vector=n('Mapping', Vector=p.outputs[0], Scale=(.55, 1.15, 1.)).outputs[0], Scale=1.25, Detail=9., Roughness=.60, Distortion=.35).outputs[0]
        do = n('VectorMath', _operation='DOT_PRODUCT'); t.links.new(v, do.inputs[0]); do.inputs[1].default_value = GUN; pa = n.m('POWER', n.m('MAXIMUM', do.outputs['Value'], 0.), 5.); gk = n('VectorMath', _operation='SCALE', Scale=.17); t.links.new(sk.outputs[0], gk.inputs[0]); bl = n.mix(pa, (.80, .84, .92, 1), (2.3, 1.75, 1.2, 1)); c = n.mix(n.m('MULTIPLY', n.ramp(bu, (.47, 0.), (.70, 1.)), .72), gk.outputs[0], bl); c = n.mix(n.m('MULTIPLY', pa, .55), c, (1.9, 1.38, .88, 1))
        uf = n.m('EXPONENT', n.m('MULTIPLY', n.m('MAXIMUM', q.outputs[2], 0.), -11.)); c = n.mix(n.m('MULTIPLY', uf, .88), c, n.mix(n.m('POWER', n.m('MAXIMUM', do.outputs['Value'], 0.), 7.), (*SIS_SOG, 1), (*SIS_SIC, 1))); t.links.new(c, bg.inputs[0]); bg.inputs[1].default_value = 1.
        L = bpy.data.lights.new('gunes', 'SUN'); L.energy = 7.5; L.angle = np.radians(.6); L.color = (1, .80, .56); o = bpy.data.objects.new('gunes', L); o.rotation_euler = GUN.to_track_quat('Z', 'Y').to_euler(); s.sc.collection.objects.link(o)
    def malzeme(s):
        def bas(ad, fn, D_=620.): m, t, P = nt(ad); n = N(t); fn(n, t, P); s.m[ad] = m; return sis(m, D_)
        s.m = {}; ob = lambda n: n('TexCoord').outputs['Object']; bump = lambda n, t, P, h, d=1., g=.6: t.links.new(n('Bump', Height=h, Distance=d, Strength=g).outputs[0], P.inputs['Normal'])
        def tas(n, t, P):   # yontma taş: gözenek, leke, yosun, aşınmış kenar
            o = n('NewGeometry').outputs['Position']; a = n.noise(o, 2.2, 6., .62); b = n.noise(o, 38., 5., .7); g = n('TexVoronoi', Vector=o, Scale=120.).outputs[0]; c = n.mix(n.ramp(a, (.36, 0.), (.66, 1.)), (.135, .125, .11, 1), (.25, .232, .205, 1)); c = n.mix(n.m('MULTIPLY', n.ramp(b, (.52, 0.), (.68, 1.)), .5), c, (.07, .066, .06, 1)); yo = n.m('MULTIPLY', n.ramp(n.noise(o, 5., 5., .7), (.55, 0.), (.68, 1.)), n.ramp(b, (.40, 0.), (.6, 1.))); c = n.mix(n.m('MULTIPLY', yo, .6), c, (.10, .13, .045, 1)); ke = n.ramp(n('NewGeometry').outputs['Pointiness'], (.505, 0.), (.55, .7)); c = n.mix(ke, c, (.36, .34, .31, 1)); t.links.new(c, P.inputs['Base Color']); t.links.new(n.ramp(b, (.3, .62), (.7, .92)), P.inputs['Roughness'])
            bump(n, t, P, n.m('ADD', n.m('MULTIPLY', b, .006), n.m('SUBTRACT', n.m('MULTIPLY', a, .012), n.m('MULTIPLY', n.ramp(g, (.10, 1.), (.26, 0.)), .0009))), 1., .8)
        def metal(n, t, P):  # dövme demir korkuluk: boya, kabaran pas, parlamış kenar, ince çizik
            o = n('NewGeometry').outputs['Position']; pas = n.ramp(n.noise(o, 16., 7., .68), (.55, 0.), (.63, 1.)); ke = n.ramp(n('NewGeometry').outputs['Pointiness'], (.51, 0.), (.56, 1.)); ciz = n.ramp(n('TexNoise', Vector=n('Mapping', Vector=o, Scale=(1., 14., 9.), Rotation=(.3, .5, .2)).outputs[0], Scale=42., Detail=3.).outputs[0], (.64, 0.), (.68, 1.)); c = n.mix(pas, (.020, .026, .028, 1), (.20, .075, .028, 1)); me = n.m('MULTIPLY', n.m('MAXIMUM', ke, n.m('MULTIPLY', ciz, .7)), n.m('SUBTRACT', 1., pas)); c = n.mix(me, c, (.46, .45, .43, 1)); t.links.new(c, P.inputs['Base Color']); t.links.new(n.m('MAXIMUM', me, .0), P.inputs['Metallic']); t.links.new(n.m('ADD', .30, n.m('MULTIPLY', pas, .55)), P.inputs['Roughness']); bump(n, t, P, n.m('SUBTRACT', n.m('MULTIPLY', n.m('MULTIPLY', pas, n.noise(o, 150., 3.)), .0016), n.m('MULTIPLY', ciz, .0004)), 1., .8)
        def yaprak(n, t, P):
            a = n('Attribute', _attribute_name='ton').outputs['Fac']; ra = n('ObjectInfo').outputs['Random']; c = n.ramp(n.m('ADD', n.m('MULTIPLY', a, .8), n.m('MULTIPLY', ra, .2)), (.0, (.030, .070, .012, 1)), (.55, (.070, .125, .018, 1)), (.82, (.16, .17, .022, 1)), (1., (.33, .20, .028, 1))); t.links.new(c, P.inputs['Base Color']); P.inputs['Roughness'].default_value = .42; P.inputs['Specular IOR Level'].default_value = .4; tr = n('BsdfTranslucent', Color=n.mix(1., c, (2.4, 2.3, .9, 1), 'MULTIPLY')); x = n('MixShader', Fac=.48); o = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'); t.links.new(P.outputs[0], x.inputs[1]); t.links.new(tr.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0])
        def kabuk(n, t, P): o = ob(n); a = n('TexNoise', Vector=n('Mapping', Vector=o, Scale=(1., 1., .22)).outputs[0], Scale=14., Detail=6., Distortion=.6).outputs[0]; t.links.new(n.mix(a, (.035, .026, .018, 1), (.17, .135, .10, 1)), P.inputs['Base Color']); P.inputs['Roughness'].default_value = .9; bump(n, t, P, n.m('MULTIPLY', a, .05), 1., .8)
        def cim(n, t, P): o = n('NewGeometry').outputs['Position']; a = n.noise(o, .9, 6., .7); t.links.new(n.mix(a, (.035, .060, .012, 1), (.12, .13, .035, 1)), P.inputs['Base Color']); P.inputs['Roughness'].default_value = .95; bump(n, t, P, n.m('MULTIPLY', n.noise(o, 14., 5., .7), .10), 1., 1.)
        def ot(n, t, P): ra = n('Attribute', _attribute_name='ton').outputs['Fac']; t.links.new(n.mix(ra, (.05, .09, .015, 1), (.20, .19, .06, 1)), P.inputs['Base Color']); P.inputs['Roughness'].default_value = .6
        for a, f in (('tas', tas), ('metal', metal), ('yaprak', yaprak), ('kabuk', kabuk), ('cim', cim), ('ot', ot)): bas(a, f)
        def bina(taban, cam, kat, acik):
            def fn(n, t, P):
                g = n('NewGeometry'); o = ob(n); sx = n('SeparateXYZ', Vector=o); nx = n('SeparateXYZ', Vector=g.outputs['Normal']); yat = n.mix(n.m('GREATER_THAN', n.m('ABSOLUTE', nx.outputs[0]), .5), n('CombineXYZ', X=sx.outputs[0], Y=sx.outputs[2]).outputs[0], n('CombineXYZ', X=sx.outputs[1], Y=sx.outputs[2]).outputs[0]); b = n('TexBrick', Vector=yat, Scale=1., Color1=(0, 0, 0, 1), Color2=(1, 1, 1, 1), Mortar=(.5, .5, .5, 1)); b.offset = 0; b.inputs['Mortar Size'].default_value = kat * .13; b.inputs['Mortar Smooth'].default_value = 0; b.inputs['Brick Width'].default_value = kat * .72; b.inputs['Row Height'].default_value = kat; duv = b.outputs['Fac']; dam = n.m('GREATER_THAN', nx.outputs[2], .5); duv = n.m('MAXIMUM', duv, dam); rs = n('RGBToBW', Color=b.outputs['Color']).outputs[0]; to = n('ObjectInfo').outputs['Random']
                tc = n.mix(1., (*taban, 1), n.mix(to, (.62, .66, .72, 1), (1.2, 1.1, 1., 1)), 'MULTIPLY'); tc = n.mix(n.m('MULTIPLY', n.noise(o, .05, 5.), .35), tc, (.12, .12, .13, 1)); t.links.new(n.mix(duv, (*cam, 1), tc), P.inputs['Base Color']); t.links.new(n.m('ADD', .06, n.m('MULTIPLY', duv, .72)), P.inputs['Roughness']); t.links.new(n.m('MULTIPLY', n.m('SUBTRACT', 1., duv), .55), P.inputs['Metallic']); isi = n.m('MULTIPLY', n.m('GREATER_THAN', rs, 1 - acik), n.m('SUBTRACT', 1., duv)); P.inputs['Emission Color'].default_value = (1, .72, .40, 1); t.links.new(n.m('MULTIPLY', isi, .7), P.inputs['Emission Strength']); bump(n, t, P, n.m('MULTIPLY', duv, .25), 1., .6)
            return fn
        s.bm = [bas('b%d' % i, bina(*q)) for i, q in enumerate([((.42, .38, .33), (.05, .075, .10), 2.6, .03), ((.30, .22, .17), (.04, .05, .06), 2.5, .035), ((.16, .19, .23), (.10, .15, .20), 2.9, .015), ((.52, .50, .47), (.06, .09, .12), 2.7, .02), ((.09, .12, .15), (.14, .20, .26), 3.0, .012)])]
    def sehir(s):
        r = random.Random(21)
        for i in range(330):
            d = r.uniform(0, 1) ** 1.2; y = 330 + 1250 * d; x = r.uniform(-1, 1) * (260 + y * .85); me = np.exp(-((x - .10 * y) / (150 + .16 * y)) ** 2); h = r.uniform(12, 34) + me * r.uniform(15, 150) * (1 if r.random() < .55 else .35) * (.7 + .6 * d); a, b = r.uniform(14, 34), r.uniform(14, 34); m = r.choice(s.bm[:2] + s.bm[3:4]) if h < 45 else r.choice(s.bm); o = s.kutu((x, y, SU + h / 2 + 1), (a, b, h), m, 'uzak')
            if h > 55 and r.random() < .7: h2 = h * r.uniform(.12, .3); s.kutu((x, y, SU + h + h2 / 2 + 1), (a * .66, b * .66, h2), m, 'uzak'); h += h2
            if h > 90 and r.random() < .6: s.kutu((x, y, SU + h + 9), (.9, .9, 20), s.m['metal'], 'uzak')
        s.kutu((0, 1170, SU - .3), (4200, 1700, 2.6), s.m['cim'], 'uzak'); s.kutu((0, 319, SU + .5), (4200, 3, 3.2), s.m['tas'], 'uzak')
        # taş kemerli köprü
        T = []; n_ = 7; ac = 17.; xs = np.linspace(-20, 150, 341); ust = 6.2 + 2.2 * np.cos((xs - 65) / 85 * np.pi / 2); u = ((xs + 20) % (170 / n_)) / (170 / n_); alt_ = np.where(np.abs(u - .5) < .40, 5.0 * np.sqrt(np.clip(1 - ((u - .5) / .40) ** 2, 0, 1)), -1.5); V = np.concatenate([np.stack([xs, np.full_like(xs, y), SU + z], 1) for y in (196, 204) for z in (alt_, ust)]); k = len(xs); i = np.arange(k - 1); q = lambda a, b: np.stack([a * k + i, a * k + i + 1, b * k + i + 1, b * k + i], 1); o = mesh('kopru', V, np.concatenate([q(0, 1), q(3, 2), q(1, 3), q(2, 0)]), smooth=False); o.data.materials.append(s.m['tas']); s.tasi(o, 'uzak')
        for y in (196.2, 203.8): 
            V = np.concatenate([np.stack([xs, np.full_like(xs, y + e), SU + ust + z], 1) for e in (-.25, .25) for z in (0, 1.1)]); o = mesh('kor', V, np.concatenate([q(0, 1), q(3, 2), q(1, 3)]), smooth=False); o.data.materials.append(s.m['tas']); s.tasi(o, 'uzak')
    def ag(s, i, l, b, rz, k='agac'):
        for m in s.tip[i]: o = bpy.data.objects.new('ag', m); o.location = l; o.scale = [b] * 3; o.rotation_euler = (0, 0, rz); s.kol[k].objects.link(o)
    def kiyi(s):
        s.tip = []
        for i in range(3):
            g, l = agac('a%d' % i, 40 + i * 7); g.data.materials.append(s.m['kabuk']); l.data.materials.append(s.m['yaprak']); s.tip.append((g.data, l.data)); [bpy.data.objects.remove(o) for o in (g, l)]
        r = random.Random(5); n = 90   # sol kıyı: göle doğru kıvrılan toprak
        def kx(y): return -7.5 - 2.2 * np.sin(y * .09) - .10 * y - .0016 * y * y
        s.kx = kx; Y = np.linspace(-1, 190, 160); X = np.linspace(0, 1, 26); V = []
        for y in Y:
            for u in X: dx = (u ** 1.6) * 130; V.append((kx(y) - dx + .35 * mn.noise(Vector((y * .4, u * 9, 0))), y, SU - .35 + min(1.6, dx * .42) + .02 * dx + .25 * mn.noise(Vector((dx * .3, y * .3, 4)))))
        F = [(a * 26 + b, a * 26 + b + 1, (a + 1) * 26 + b + 1, (a + 1) * 26 + b) for a in range(159) for b in range(25)]; o = mesh('kiyi', np.array(V), F); o.data.materials.append(s.m['cim']); s.tasi(o, 'agac'); yer = lambda x, y: SU - .35 + min(1.6, (kx(y) - x) * .42) + .02 * (kx(y) - x)
        for j in range(46): y = 7 + j * 3.6 + r.uniform(-1.5, 1.5); x = kx(y) - r.choice([3.2, 5.5, 9, 15, 22]) - r.uniform(0, 3); s.ag(r.randrange(3), (x, y, yer(x, y) - .1), r.uniform(.78, 1.12), r.uniform(0, 6.28))
        for j in range(60): x = r.uniform(60, 420); y = 235 + r.uniform(0, 75) + (.0 if x > 150 else 60); s.ag(r.randrange(3), (x, max(y, 322), SU + 1), r.uniform(.8, 1.2), r.uniform(0, 6.28), 'uzak')
        for j in range(70): s.ag(r.randrange(3), (r.uniform(-330, 420), 325 + r.uniform(0, 14), SU + .9), r.uniform(.7, 1.15), r.uniform(0, 6.28), 'uzak')
        g = np.random.default_rng(9); M = 5200; y = g.uniform(1, 95, M); dx = g.exponential(1.1, M); P = np.stack([[kx(a) for a in y] - dx, y, SU - .32 + np.minimum(1.6, dx * .42) + .02 * dx], 1); a = g.uniform(0, 6.28, M); h = g.uniform(.25, 1.05, M) * np.where(dx < .9, 1.25, .6); w = .011; e = np.stack([np.cos(a), np.sin(a), 0 * a], 1); ey = np.stack([-np.sin(a), np.cos(a), 0 * a], 1) * (h * g.uniform(.1, .5, M))[:, None]; Z = np.array([0, 0, 1.]); V = np.stack([P - e * w, P + e * w, P + ey * .35 + Z * (h * .6)[:, None] + e * w * .8, P + ey * .35 + Z * (h * .6)[:, None] - e * w * .8, P + ey + Z * h[:, None]], 1)
        # her tutam 5 yaprak
        VV = np.concatenate([V + np.concatenate([g.normal(size=(M, 1, 2)) * .10, np.zeros((M, 1, 1))], 2) for _ in range(5)]); K_ = len(VV); i = np.arange(K_)[:, None] * 5; o = mesh('saz', VV.reshape(-1, 3), np.concatenate([i + [0, 1, 2, 3], i + [3, 2, 4, 4]])[: K_].tolist() + (i + [3, 2, 4]).tolist() if False else [list(q) for q in (i + [0, 1, 2, 3])] + [list(q) for q in (i + [3, 2, 4])]); at = o.data.attributes.new('ton', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.repeat(g.random(K_), 5).astype(np.float32)); o.data.materials.append(s.m['ot']); s.tasi(o, 'agac')
    def rihtim(s):
        r = random.Random(3); 
        for i in range(-9, 16):   # kenar taşları ve döşeme
            s.kutu((i * 1.12 + .3, -.30, -.16), (1.10, .62, .34), s.m['tas'], 'yakin', .022)
            for j in range(6): s.kutu((i * 1.12 + .3 + .5 * (j % 2), -1.0 - j * .78 - .0, -.13 + r.uniform(-.006, .006)), (1.105, .765, .20), s.m['tas'], 'yakin', .014)
            s.kutu((i * 1.12 + .3, -.10, SU + .05), (1.10, .30, 1.7), s.m['tas'], 'yakin', .02)
        for i in range(-4, 7):    # babalar + demir korkuluk
            x = i * 2.35 + 1.05; s.kutu((x, -.30, .46), (.34, .34, .92), s.m['tas'], 'yakin', .02); s.kutu((x, -.30, .965), (.44, .44, .10), s.m['tas'], 'yakin', .022)
            for z, rd in ((.88, .024), (.14, .015)): bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=rd, depth=2.02, location=(x + 1.175, -.30, z), rotation=(0, np.pi / 2, 0)); o = bpy.context.object; o.data.shade_smooth(); o.data.materials.append(s.m['metal']); s.tasi(o, 'yakin')
            for k in range(12): bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.0085, depth=.74, location=(x + .25 + k * .168, -.30, .51)); o = bpy.context.object; o.data.shade_smooth(); o.data.materials.append(s.m['metal']); s.tasi(o, 'yakin')
    def su(s, dalga=.02):
        m, t, P = nt('sum'); n = N(t); P.inputs['Base Color'].default_value = (.012, .028, .028, 1); P.inputs['Roughness'].default_value = .03; P.inputs['IOR'].default_value = 1.333; o = n('NewGeometry').outputs['Position']; t.links.new(n('Bump', Height=n.m('MULTIPLY', n('TexNoise', Vector=n('Mapping', Vector=o, Scale=(1., 1.8, 1.)).outputs[0], Scale=1.6, Detail=4.).outputs[0], dalga), Distance=1., Strength=1.).outputs[0], P.inputs['Normal']); sis(m); bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 700, SU)); q = bpy.context.object; q.scale = (5000, 1400, 1); q.data.materials.append(m); s.tasi(q, 'su'); return q
    def kam(s, K, H, fl, ayna=False):
        c = s.__dict__.get('cam'); 
        if not c: c = s.cam = bpy.data.objects.new('kam', bpy.data.cameras.new('kam')); s.sc.collection.objects.link(c); s.sc.camera = c; c.data.sensor_width = 36; c.data.clip_start = .05; c.data.clip_end = 6000
        K, H = Vector(K), Vector(H)
        if ayna: K.z, H.z = 2 * SU - K.z, 2 * SU - H.z
        c.location = K; c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = (H - K).to_track_quat('-Z', 'Y'); c.data.lens = fl
    def ayar(s, w, h, spp, thr=4, seffaf=False, b=4):
        r = s.sc.render; r.engine = 'CYCLES'; c = s.sc.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = b; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 14; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; r.film_transparent = seffaf; r.resolution_x, r.resolution_y = w, h; r.threads_mode = 'FIXED'; r.threads = thr; r.use_persistent_data = True; s.sc.view_settings.view_transform = 'AgX'; s.sc.view_settings.look = 'AgX - Medium High Contrast'

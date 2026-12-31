from insan import *
def nt(ad):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; P = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); return m, t, P
class N:   # kısa düğüm kurucu
    def __init__(s, t): s.t = t
    def __call__(s, tip, **k):
        n = s.t.nodes.new('ShaderNode' + tip)
        for a, v in k.items():
            if a.startswith('_'): setattr(n, a[1:], v)
            else:
                i = n.inputs[int(a[1:])] if a[0] == 'i' and a[1:].isdigit() else n.inputs[a.replace('__', ' ')]
                if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
                else: i.default_value = v
        return n
    def mix(s, f, a, b, tip='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = tip; n.clamp_factor = True
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n.outputs[2]
    def m(s, op, a, b=0., c=0.):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n.outputs[0]
    def ramp(s, f, *st):
        n = s.t.nodes.new('ShaderNodeValToRGB'); s.t.links.new(f, n.inputs[0]); e = n.color_ramp.elements
        while len(e) < len(st): e.new(.5)
        for q, (p, c) in zip(e, st): q.position = p; q.color = c if hasattr(c, '__len__') else (c, c, c, 1)
        return n.outputs[0]
    def noise(s, vec, sc, det=3., r=.5): return s('TexNoise', Vector=vec, Scale=sc, Detail=det, Roughness=r).outputs[0]
SK = D + 'public/data/skins/'; TEN = SK + 'young_caucasian_male/textures/young_lightskinned_male_diffuse2.png'; KOYU = SK + 'young_african_male/textures/young_darkskinned_male_diffuse.png'
PIS = {}
def pisir(o, ad, boy=4096, dizin=None):   # yordamsal ten -> iki doku; çizimde dört kat hız
    dizin = dizin or os.environ['PIS']; m = bpy.data.materials[ad]; yol = [f'{dizin}/{ad}_{k}.png' for k in 'rh']; c, hh, dr, ro, co = PIS[ad]; t = m.node_tree; n = N(t)
    if not all(map(os.path.exists, yol)):
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; e = sc.cycles.samples; sc.cycles.samples = 1; out = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'); em = n('Emission'); L = out.inputs[0].links[0].from_socket; t.links.new(em.outputs[0], out.inputs[0]); gz = [q for q in o.modifiers]; 
        for q in gz: q.show_render = q.show_viewport = False
        cm = n('CombineColor'); t.links.new(n.m('ADD', n.m('MULTIPLY', hh, 900.), n.m('MULTIPLY', 0., 0.)), cm.inputs[0]); t.links.new(ro, cm.inputs[1]); t.links.new(n.m('ADD', n.m('MULTIPLY', dr, .5), n.m('MULTIPLY', co, .5)), cm.inputs[2])
        for k, (src, y) in enumerate(((c, yol[0]), (cm.outputs[0], yol[1]))):
            i = bpy.data.images.new(ad + str(k), boy, boy, float_buffer=True); i.colorspace_settings.name = 'Non-Color' if k else 'Linear Rec.709'; it = n('TexImage', _image=i); t.nodes.active = it; t.links.new(src, em.inputs[0])
            for q in bpy.context.selected_objects: q.select_set(False)
            o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='EMIT', margin=12, use_clear=True); a = np.empty(boy * boy * 4, np.float32); i.pixels.foreach_get(a)
            if not k: a = a.reshape(-1, 4); a[:, :3] = np.sqrt(np.clip(a[:, :3], 0, 1)); a = a.ravel()   # karekök: 8 bitte bant olmasın
            z = bpy.data.images.new('z', boy, boy, float_buffer=False, alpha=False); z.colorspace_settings.name = 'Non-Color'; z.pixels.foreach_set(a); z.filepath_raw = y; z.file_format = 'PNG'; z.save(); bpy.data.images.remove(z); bpy.data.images.remove(i)
        for q in gz: q.show_render = q.show_viewport = True
        sc.cycles.samples = e
    m2, t, P = nt(ad + '_p'); n = N(t); I = [img(y) for y in yol]
    for i in I: i.colorspace_settings.name = 'Non-Color'
    a = n('TexImage', _image=I[0]).outputs[0]; t.links.new(n.mix(1., a, a, 'MULTIPLY'), P.inputs['Base Color']); s = n('SeparateColor', Color=n('TexImage', _image=I[1]).outputs[0]); P0 = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    for k in ('Subsurface Weight', 'Subsurface Radius', 'Subsurface Scale', 'Coat Roughness', 'Coat IOR', 'Specular IOR Level'): P.inputs[k].default_value = P0.inputs[k].default_value
    P.subsurface_method = 'BURLEY'; b = n('Bump', Height=s.outputs[0], Distance=.0011, Strength=.55); t.links.new(b.outputs[0], P.inputs['Normal']); t.links.new(s.outputs[1], P.inputs['Roughness']); t.links.new(s.outputs[2], P.inputs['Coat Weight']); d = n('Bump', Height=s.outputs[2], Distance=.0014, Strength=.6, Normal=b.outputs[0]); t.links.new(d.outputs[0], P.inputs['Coat Normal'])
    o.data.materials[0] = m2; return m2
def kornea(ad):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); tr = n('BsdfTransparent'); gl = n('BsdfGlossy', Roughness=.02); f = n('Fresnel', IOR=1.38); mx = n('MixShader', Fac=n.m('MULTIPLY', f.outputs[0], n.m('SUBTRACT', 1., n('NewGeometry').outputs['Backfacing']))); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); o = n('OutputMaterial'); t.links.new(mx.outputs[0], o.inputs[0]); return m
def ten(ad, tint, doy=1., sac=(.03, .02, .015), kaz=.0, cil=0., ter=.6, kizar=.25):
    m, t, P = nt(ad); n = N(t); rest = n('Attribute', _attribute_name='rest').outputs['Vector']; uv = n('TexCoord').outputs['UV']
    a = n('TexImage', _image=img(TEN), _interpolation='Cubic', Vector=uv).outputs[0]; h = n('HueSaturation', Saturation=doy, Color=a).outputs[0]
    c = n.mix(1., h, (*tint, 1), 'MULTIPLY'); ben = n.noise(rest, 14., 4.); c = n.mix(n.m('MULTIPLY', n.ramp(ben, (.42, 0.), (.68, 1.)), kizar), c, n.mix(1., c, (1.12, .72, .66, 1), 'MULTIPLY'))
    v = n('TexVoronoi', Vector=rest, Scale=260., Randomness=1.); 
    if cil: lek = n.m('MULTIPLY', n.ramp(v.outputs[0], (.10, 1.), (.26, 0.)), n.ramp(n.noise(rest, 60., 2.), (.50, 0.), (.60, 1.))); c = n.mix(n.m('MULTIPLY', lek, cil), c, n.mix(1., c, (.62, .40, .27, 1), 'MULTIPLY'))
    if kaz: q = n('RGBToBW', Color=n('TexImage', _image=img(KOYU), _interpolation='Cubic', Vector=uv).outputs[0]).outputs[0]; c = n.mix(n.m('MULTIPLY', n.ramp(q, (.012, 1.), (.045, 0.)), kaz), c, (*sac, 1))
    t.links.new(c, P.inputs['Base Color']); P.inputs['Subsurface Weight'].default_value = .85; P.inputs['Subsurface Radius'].default_value = (1., .32, .16); P.inputs['Subsurface Scale'].default_value = .0065; P.subsurface_method = 'RANDOM_WALK_SKIN'
    po = n('TexVoronoi', Vector=rest, Scale=900., _feature='SMOOTH_F1', Smoothness=.6).outputs[0]; ince = n.noise(rest, 420., 3.); kir = n.noise(rest, 90., 3.)
    m_ = None; hh = n.m('ADD', n.m('MULTIPLY', po, .00016), n.m('ADD', n.m('MULTIPLY', ince, .00018), n.m('MULTIPLY', kir, .0005)))
    # ter: ince film + damlacık
    dam = n('TexVoronoi', Vector=rest, Scale=330.).outputs[0]; yer = n.ramp(n.noise(rest, 30., 3.), (.50, 0.), (.62, 1.)); dr = n.m('MULTIPLY', n.ramp(dam, (.10, 1.), (.30, 0.)), yer)
    b1 = n('Bump', Height=hh, Distance=1., Strength=.55); t.links.new(b1.outputs[0], P.inputs['Normal']); b2 = n('Bump', Height=n.m('MULTIPLY', dr, .0011), Distance=1., Strength=.8, Normal=b1.outputs[0]); t.links.new(b2.outputs[0], P.inputs['Coat Normal'])
    t.links.new(n.ramp(n.noise(rest, 22., 4.), (.3, .34), (.7, .56)), P.inputs['Roughness']); t.links.new(n.m('MULTIPLY', n.m('ADD', n.m('MULTIPLY', n.noise(rest, 9., 3.), .55), n.m('MULTIPLY', dr, .6)), ter), P.inputs['Coat Weight']); P.inputs['Coat Roughness'].default_value = .16; P.inputs['Coat IOR'].default_value = 1.33; P.inputs['Specular IOR Level'].default_value = .42; PIS[ad] = (c, hh, dr, P.inputs['Roughness'].links[0].from_socket, P.inputs['Coat Weight'].links[0].from_socket)
    return m
def goz(ad, renk):
    m, t, P = nt(ad); n = N(t); a = n('TexImage', _image=img(D + f'public/data/proxies/eyes/HighPolyEyes/textures/{renk}_eye.png')).outputs[0]; t.links.new(n.mix(1., a, (.86, .84, .82, 1), 'MULTIPLY'), P.inputs['Base Color']); P.inputs['Roughness'].default_value = .35; P.inputs['Coat Weight'].default_value = 1.; P.inputs['Coat Roughness'].default_value = .015; P.inputs['Subsurface Weight'].default_value = .1; P.inputs['Subsurface Scale'].default_value = .003; return m
def killi(ad, renk, par=(.3, .3, .3), gec=(0, 0, 0), ras=.25):   # yayınım + denetimli parlama: siyah saç arka ışıkta beyazlamaz
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); r = n('HairInfo').outputs['Random']; d = n('BsdfDiffuse', Color=n.mix(r, (*[x * (1 - ras) for x in renk], 1), (*[x * (1 + ras) for x in renk], 1)))
    h = n('BsdfHair', _component='Reflection', Color=(*par, 1), RoughnessU=.22, RoughnessV=.7); a = n('AddShader'); t.links.new(d.outputs[0], a.inputs[0]); t.links.new(h.outputs[0], a.inputs[1])
    if sum(gec): g = n('BsdfHair', _component='Transmission', Color=(*gec, 1), RoughnessU=.3, RoughnessV=.8); a2 = n('AddShader'); t.links.new(a.outputs[0], a2.inputs[0]); t.links.new(g.outputs[0], a2.inputs[1]); a = a2
    o = n('OutputMaterial'); t.links.new(a.outputs[0], o.inputs[0]); return m
def alfa(ad, yol, renk):
    m, t, P = nt(ad); n = N(t); a = n('TexImage', _image=img(yol)); P.inputs['Base Color'].default_value = (*renk, 1); t.links.new(a.outputs[1], P.inputs['Alpha']); P.inputs['Roughness'].default_value = .5; return m
def deri(ad, renk, rough=.28, dik=1.):
    m, t, P = nt(ad); n = N(t); ob = n('TexCoord').outputs['Object']; P.inputs['Base Color'].default_value = (*renk, 1); v = n('TexVoronoi', Vector=ob, Scale=420., _feature='DISTANCE_TO_EDGE').outputs[0]
    kir = n('TexNoise', Vector=n('Mapping', Vector=ob, Scale=(1., .35, 1.)).outputs[0], Scale=55., Detail=4., Distortion=1.2).outputs[0]; h = n.m('ADD', n.m('MULTIPLY', n.ramp(v, (.0, 0.), (.12, 1.)), .00012), n.m('MULTIPLY', n.ramp(kir, (.42, 0.), (.60, 1.)), .0011 * dik))
    t.links.new(n('Bump', Height=h, Distance=1., Strength=.6).outputs[0], P.inputs['Normal']); t.links.new(n.ramp(n.noise(ob, 30., 4.), (.35, rough * .75), (.7, rough * 1.6)), P.inputs['Roughness']); P.inputs['Coat Weight'].default_value = .35; P.inputs['Coat Roughness'].default_value = .12
    asi = n.ramp(n.noise(ob, 38., 6.), (.58, 0.), (.78, .35)); t.links.new(n.mix(asi, (*renk, 1), (*[min(1, x * .35 + .02) for x in renk], 1)), P.inputs['Base Color']); return m
def saten(ad, renk):
    m, t, P = nt(ad); n = N(t); P.inputs['Base Color'].default_value = (*renk, 1); P.inputs['Roughness'].default_value = .36; P.inputs['Sheen Weight'].default_value = .4; P.inputs['Sheen Roughness'].default_value = .3; P.inputs['Anisotropic'].default_value = .6; r = n('Attribute', _attribute_name='rest').outputs['Vector']
    w = n('TexNoise', Vector=n('Mapping', Vector=r, Scale=(1., 1., .28)).outputs[0], Scale=26., Detail=2., Distortion=.8).outputs[0]; t.links.new(n('Bump', Height=n.m('MULTIPLY', w, .012), Distance=1., Strength=.55).outputs[0], P.inputs['Normal']); return m

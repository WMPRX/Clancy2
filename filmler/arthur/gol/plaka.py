# çevre katmanları: python plaka.py cekim olcek spp parcalar
from ck import *
ad, olc, spp, par = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(','); d, p, O = ac(); C = O + 'kat/'; os.makedirs(C, exist_ok=True); hazirla(ad, d, p); sc = d.sc; r = sc.render
AS = 1.10; W_, H_ = int(1920 * AS * olc / 2) * 2, int((1620 if ad == 's4' else 1080 * AS) * olc / 2) * 2; bul = ad in ('s2', 's3', 's5')
if bul: W_, H_ = W_ // 2, H_ // 2
kamera(ad, .5, d, p, 0.); d.cam.data.dof.use_dof = False; d.cam.data.sensor_width = 36 * AS; d.cam.data.sensor_fit = 'HORIZONTAL'
K = d.cam.location.copy(); q = d.cam.rotation_quaternion; F = q @ Vector((0, 0, -1)); H = K + F
np.save(C + ad + '_kam.npy', np.array([*K, *(q @ Vector((1, 0, 0))), *(q @ Vector((0, 1, 0))), *F, d.cam.data.lens / (36 * AS)]))
hep = [o for k, c in d.kol.items() for o in c.objects if o.type in ('MESH', 'CURVE', 'CURVES')]; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'
def ciz(n, sef):
    t0 = time.time(); r.filepath = C + ad + '_' + n + '.exr'
    if os.path.exists(r.filepath): return
    bpy.ops.render.render(write_still=True)
    print('##', ad, n, (r.resolution_x, r.resolution_y), round(time.time() - t0, 1), flush=True)
def goster(*k):
    for a, c in d.kol.items():
        for o in c.objects:
            if o.type in ('MESH', 'CURVE', 'CURVES'): o.hide_render = a not in k and a in ('kisi', 'yakin'); o.visible_camera = a in k
def cikis(m, fn):
    t = m.node_tree; o = next((q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'), None) if t else None
    if o and o.inputs[0].links: fn(t, N(t), o)
su = bpy.data.materials['sum']; eski = next(q for q in su.node_tree.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0].links[0].from_socket
def suhold(on): t = su.node_tree; o = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'); h = t.nodes.new('ShaderNodeHoldout'); t.links.new(h.outputs[0] if on else eski, o.inputs[0])
if 'uzak' in par: goster('uzak', 'su'); suhold(True); d.ayar(W_, H_, spp); ciz('uzak', 0); suhold(False)
if 'agac' in par: goster('agac'); d.ayar(W_, H_, spp, 4, True); ciz('agac', 1)
if 'yakin' in par:
    goster('yakin', 'kisi'); isik = bpy.data.lights.new('k', 'AREA'); isik.energy = 60; isik.size = 1.; isik.color = (1, .74, .45); o = bpy.data.objects.new('k', isik); o.location = (ARX - 2.6, 1.8, 3.2); o.rotation_euler = (Vector((ARX, -.6, 1.2)) - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); d.ayar(W_, H_, spp, 4, True); ciz('yakin', 1); bpy.data.objects.remove(o)
if 'ayna' in par:
    goster('uzak', 'agac', *(('yakin', 'kisi') if ad == 's4' else ())); d.kol['su'].hide_render = True
    def kirp(t, n, o): src = o.inputs[0].links[0].from_socket; z = n('SeparateXYZ', Vector=n('NewGeometry').outputs['Position']).outputs[2]; f = n.m('MULTIPLY', n.m('LESS_THAN', z, SU + .01), n('LightPath').outputs['Is Camera Ray']); x = n('MixShader', Fac=f); t.links.new(src, x.inputs[1]); t.links.new(n('BsdfTransparent').outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0])
    for m in bpy.data.materials: cikis(m, kirp)
    d.kam(K, H, d.cam.data.lens, True); d.ayar(W_, H_, max(8, int(spp * .7))); ciz('ayna', 0); d.kol['su'].hide_render = False; d.kam(K, H, d.cam.data.lens)
if 'hacim' in par:
    goster('uzak', 'agac', 'su', *(('yakin', 'kisi') if ad in ('s1', 's6') else ()))
    for m in bpy.data.materials: cikis(m, lambda t, n, o: t.links.new(n('Holdout').outputs[0], o.inputs[0]))
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; bpy.ops.mesh.primitive_cube_add(size=1, location=(-22, 44, 9), scale=(110, 108, 21)); v = bpy.context.object; m = bpy.data.materials.new('hacim'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); s = n('VolumeScatter', Density=.02, Anisotropy=.62, Color=(1, 1, 1, 1)); o = n('OutputMaterial'); t.links.new(s.outputs[0], o.inputs['Volume']); v.data.materials.append(m); g = [o for o in d.kol['agac'].objects if o.name.startswith('ag')]
    for i in range(3):   # yapraklar kıpırdadıkça huzmelerin üç hali
        for j, o in enumerate(g): a = .011 * (i - 1) * (1 if (j // 2) % 2 else -1); o.rotation_euler[0], o.rotation_euler[1] = a, .008 * (i - 1)
        d.ayar(max(320, int(W_ * (.5 if not bul else 1))), max(180, int(H_ * (.5 if not bul else 1))), 48, 4, True, 0); sc.cycles.volume_bounces = 0; ciz('hacim%d' % i, 1)

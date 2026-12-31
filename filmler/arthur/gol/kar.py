# karakter katmanı anahtar kareleri: python kar.py cekim olcek spp [adim=8] [parca/toplam]
from ck import *
ad, olc, spp = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); adim = int(sys.argv[4]) if len(sys.argv) > 4 else 8; d, p, O = ac(); os.makedirs(O + 'kar', exist_ok=True); hazirla(ad, d, p); _, a, b = next(c for c in CEK if c[0] == ad); F = set(range(round(a * FPS), round(b * FPS), adim)) | {round(b * FPS)}
if ad == 's5' and adim <= 20: [F.update(range(round((z - .10) * FPS), round((z + .17) * FPS), 2)) for z in KIRP]
if ad == 's3':
    from tirnak import tirnak; tirnak(p); d.kol['agac'].hide_render = False
g = p.g0; 
if ad != 's3': isikyuz(d, g)
else:
    L = bpy.data.lights.new('al', 'AREA'); L.energy = 14; L.size = .5; L.color = (1, .78, .5); o = bpy.data.objects.new('al', L); o.location = PB + Vector((-1.2, .3, 1.3)); o.rotation_euler = (PB - o.location).to_track_quat('-Z', 'Y').to_euler(); d.sc.collection.objects.link(o)
katman(d, ('kisi', 'yakin')); d.ayar(int(1920 * olc), int(1080 * olc), spp, 4, True, 3); r = d.sc.render; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; uy = bpy.data.materials['kadran'].node_tree.nodes['uyari'].outputs[0]
for q in ('uzak', 'su'):
    for o in d.kol[q].objects: o.hide_render = True
F = sorted(F); F = [f for f in F if len(sys.argv) < 6 or f in {round(float(x) * FPS) for x in sys.argv[5].split(',')}]; tt = time.time()
for i, f in enumerate(F):
    y = O + f'kar/{ad}_{f / FPS:.4f}.exr'
    if os.path.exists(y): continue
    t = f / FPS; oyna(ad, t, p); kamera(ad, (t - a) / (b - a), d, p, t); uy.default_value = 2.2; r.filepath = y; bpy.ops.render.render(write_still=True)
    if i < 2 or i % 10 == 0: print('##', ad, i + 1, len(F), round((time.time() - tt) / (i + 1), 1), 'sn/kare', flush=True)

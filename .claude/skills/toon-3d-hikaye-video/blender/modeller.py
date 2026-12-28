"""Hand-modelled assets of the skill, built from code so they stay editable.
  python blender/modeller.py gozluk|ordek [out.glb] [--blend out.blend] [--qa path/to/blender-skills]     (pip install bpy, Blender 5.x)
--qa runs the checks of https://github.com/EL4CTEO/blender-skills (MIT): qa_check, review_shots, check_export.
Coordinates are Three.js style (Y up, +Z to the camera, metres). gozluk = head space of the example hero: origin at the head centre."""
import bpy, bmesh, sys, os, math, json
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B = lambda p: Vector((p[0], -p[2], p[1]))

def srgb(h): h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def material(name, color, rough=.4, metal=0.):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = srgb(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; m.diffuse_color = srgb(color); return m
def mesh(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in verts], [], faces); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(mat); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = smooth
    return ob
def sweep(name, path, frame, mat, closed=False, n=12, power=2.6):
    """Superellipse section swept along a path. frame(i) -> (u axis, v axis, half width, half height)."""
    V, F = [], []; m = len(path)
    for i, p in enumerate(path):
        u, v, a, b = frame(i)
        for k in range(n):
            t = (k + .5) / n * math.tau; c, s = math.cos(t), math.sin(t); V.append(Vector(p) + u * (a * math.copysign(abs(c) ** (2 / power), c)) + v * (b * math.copysign(abs(s) ** (2 / power), s)))
    for i in range(m if closed else m - 1):
        for k in range(n): j = (i + 1) % m; F.append((i * n + k, i * n + (k + 1) % n, j * n + (k + 1) % n, j * n + k))
    if not closed: F += [tuple(range(n)), tuple((m - 1) * n + k for k in range(n))]
    return mesh(name, V, F, mat)
def spline(P, n): # Catmull-Rom through the points
    P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        for k in range(n): t = k / n; a, b, c, d = P[i-1:i+3]; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-2]]
def join(obs, name):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join() if len(obs) > 1 else None; o = bpy.context.object; o.name = o.data.name = name; return o

def gozluk():
    """Aviator-wayfarer: acetate rims thicker at the brow, keyhole bridge, domed lenses in a groove, metal hinges, temples that hook behind the ears."""
    fr, ln, mt = material('Cerceve', '#17141f', .3), material('Cam', '#241f33', .08), material('Metal', '#e3b23c', .25, 1.)
    Y0, X0, Z0, TURN = .0140, .1010, .2660, .32; N = 56
    def outline(t): # flat brow, full cheek, tapered towards the nose; + u is the outer side
        c, s = math.cos(t), math.sin(t); p = 2.7 if s > 0 else 2.15; r = (abs(c) ** p + abs(s) ** p) ** (-1 / p); u, v = r * c * .0790, r * s * (.0560 if s > 0 else .0760); u += .010 * max(0., -v / .076) * min(1., max(-.4, -u / .05)) + .06 * max(0., v); return u, v
    rims, lens, metal = [], [], []
    for k in (1, -1):
        M = Matrix.Rotation(k * TURN, 3, 'Y'); at = lambda u, v, d: M @ Vector((k * u, v, d)) + Vector((k * X0, Y0, Z0)); nz = M @ Vector((0, 0, 1)); T = [i / N * math.tau for i in range(N)]
        path = [at(*outline(t), 0) for t in T]
        def frame(i): d = (path[(i + 1) % N] - path[i - 1]).normalized(); s = max(0., math.sin(T[i])); return d.cross(nz).normalized(), nz, .0058 + .0042 * s, .0072
        rims.append(sweep('rim', path, frame, fr, True, 12, 3.2))
        V, F, R = [], [], 9 # domed lens, closed solid 2.4 mm thick, its edge sits inside the rim
        for side in (1, -1):
            for r in range(R + 1):
                q = r / R
                for i in range(N if r else 1): u, v = outline(T[i]); V.append(at(u * q * .985, v * q * .985, .0085 * (1 - q * q) + side * .0012))
        H = 1 + R * N; ix = lambda s, r, i: s * H + (0 if r == 0 else 1 + (r - 1) * N + i % N)
        for s in (0, 1):
            for i in range(N):
                F.append((ix(s, 0, 0), ix(s, 1, i), ix(s, 1, i + 1)))
                for r in range(1, R): F.append((ix(s, r, i), ix(s, r + 1, i), ix(s, r + 1, i + 1), ix(s, r, i + 1)))
        F += [(ix(0, R, i), ix(1, R, i), ix(1, R, i + 1), ix(0, R, i + 1)) for i in range(N)]; lens.append(mesh('lens', V, F, ln))
        # end piece and temple: leaves the brow corner, passes the temple of the head, drops behind the ear
        a = at(.0715, .0315, -.001); P = spline([a, a + Vector((k * .017, .003, -.013)), (k * .232, .052, .170), (k * .258, .055, .070), (k * .262, .053, .000), (k * .256, .036, -.046), (k * .246, -.004, -.070)], 7); L = len(P)
        def tf(i): d = (P[min(i + 1, L - 1)] - P[max(i - 1, 0)]).normalized(); up = Vector((0, 1, 0)); up = (up - d * up.dot(d)).normalized(); q = i / (L - 1); return d.cross(up).normalized(), up, .0050, .0092 - .0042 * math.sin(q * math.pi) + .0016 * max(0., q - .7)
        rims.append(sweep('temple', P, tf, fr, False, 12, 3.2))
        h = P[7]; d = (P[8] - P[6]).normalized(); up = Vector((0, 1, 0)) # hinge barrel at the fold, two rivets on the brow corner
        metal.append(sweep('hinge', [h + up * y for y in (-.0135, -.0125, .0125, .0135)], lambda i, d=d: (d, d.cross(up).normalized(), .0062 if i in (1, 2) else .0050, .0072 if i in (1, 2) else .0056), mt, False, 14, 2.))
        for t in (.30, .52): c = at(*outline(t), .0058); metal.append(sweep('rivet', [c, c + nz * .0016, c + nz * .0024], lambda i: (M @ Vector((1, 0, 0)), Vector((0, 1, 0)), (.0034, .0034, .0022)[i], (.0034, .0034, .0022)[i]), mt, False, 14, 2.))
    e = Matrix.Rotation(TURN, 3, 'Y') @ Vector((*outline(2.72), 0)) + Vector((X0, Y0, Z0)); b = [(-e.x, e.y, e.z), (-e.x * .55, e.y + .009, e.z + .002), (0, e.y + .012, e.z + .003), (e.x * .55, e.y + .009, e.z + .002), tuple(e)]; P = spline(b, 6); L = len(P)
    rims.append(sweep('bridge', P, lambda i: (Vector((0, 0, 1)), Vector((0, 1, 0)), .0068, .0066 + .0022 * abs(i / (L - 1) - .5)), fr, False, 12, 3.))
    return [join(rims, 'Cerceve'), join(lens, 'Cam'), join(metal, 'Metal')]

def ordek():
    """Rubber duck: one melted body with a pointed tail and folded wings, a two-part beak with a smile, glossy eyes."""
    import toon_asset as ta
    R = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ordek.json'), encoding='utf8'))
    out = ta.build(R); out[0].name, out[1].name = 'Govde', 'GagaGoz'
    for ob in out: # one material each: the colour lives in the vertices
        ob.data.materials.clear(); m = material(ob.name, '#ffffff', .35); ob.data.materials.append(m); a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'; m.node_tree.links.new(a.outputs['Color'], next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'])
    return out

if __name__ == '__main__':
    A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; opt = lambda n: os.path.abspath(A[A.index(n) + 1]) if n in A else None
    if not A or A[0] not in ('gozluk', 'ordek'): raise SystemExit(__doc__)
    name = A[0]; out = os.path.abspath(A[1] if len(A) > 1 and not A[1].startswith('--') else os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.glb')); qa, blend = opt('--qa'), opt('--blend'); sys.argv = sys.argv[:1]
    bpy.ops.wm.read_factory_settings(use_empty=True); obs = globals()[name](); names = [o.name for o in obs]; ok = True
    if qa:
        for s in ('blender-asset-qa', 'blender-export-pipelines'): sys.path.append(os.path.join(qa, 'skills', s, 'scripts'))
        import qa_check, review_shots, check_export
        r = qa_check.run(objects=names, profile='game', uv=False, eps=.0002, tol=.0015); ok = bool(r.get('pass')); print('QA', 'GEÇTİ' if ok else 'KALDI', json.dumps({k: r.get(k) for k in ('errors', 'warnings', 'skipped')}, ensure_ascii=False)) # the whole asset at once: its parts are meant to touch
    if blend: bpy.ops.wm.save_as_mainfile(filepath=blend)
    tri = sum(len(p.vertices) - 2 for o in obs for p in o.data.polygons)
    bpy.ops.object.select_all(action='DESELECT'); [bpy.data.objects[n].select_set(True) for n in names]
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_animations=False, export_texcoords=False)
    print('TAMAM' if ok else 'SORUN VAR', out, tri, 'üçgen', os.path.getsize(out) // 1024, 'KB')
    if qa: review_shots.run(objects=names, out=os.path.splitext(blend or out)[0] + '-inceleme.png', views=['front', 'right', 'top', 'three_quarter'], mode='material', res=420)
    if qa and blend: bpy.ops.wm.save_mainfile(); r = check_export.run(file=out, source_objects=names, max_tris=20000); print('GERİ ALMA', 'GEÇTİ' if r.get('pass') else 'KALDI', json.dumps({k: r.get(k) for k in ('errors', 'warnings', 'dimensions', 'tris')}, ensure_ascii=False, default=str)[:600])

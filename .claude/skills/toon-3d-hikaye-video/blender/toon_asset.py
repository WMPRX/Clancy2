"""Blender side of the pipeline: soft, seamless "vinyl toy" assets for the toon renderer.
  blender -b -P toon_asset.py -- recipe.json out.glb        (Blender 4.2+)
  python toon_asset.py recipe.json out.glb                  (pip install bpy)
  blender -b my.blend -P toon_asset.py -- --export out.glb  (export your own model as it is)
recipe.json: {"voxel":0.012,"smooth":6,"tris":14000,"parts":[{"t":"sphere|cube|cylinder|cone|torus|tube","at":[x,y,z],"size":[sx,sy,sz],"rot":[deg],"color":"#hex","bevel":0.02,"points":[[x,y,z],...],"r":0.02,"seg":40,"keep":false}]}
Coordinates are Three.js style: Y up, +Z towards the camera, metres. keep=true parts stay sharp (not melted into the remesh)."""
import bpy, sys, json, math
from mathutils import Vector, kdtree

def argv():
    a = sys.argv; return a[a.index('--') + 1:] if '--' in a else a[1:]
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
B = lambda p: Vector((p[0], -p[2], p[1]))  # Three.js (Y up) -> Blender (Z up)

def part(p):
    o, t = bpy.ops.mesh, p['t']; s = p.get('size', [1, 1, 1])
    if t == 'sphere': o.primitive_uv_sphere_add(segments=p.get('seg', 40), ring_count=round(p.get('seg', 40) * .6), radius=.5)
    elif t == 'cube': o.primitive_cube_add(size=1)
    elif t == 'cylinder': o.primitive_cylinder_add(vertices=48, radius=.5, depth=1)
    elif t == 'cone': o.primitive_cone_add(vertices=48, radius1=.5, radius2=.5 * p.get('top', .5), depth=1)
    elif t == 'torus': o.primitive_torus_add(major_radius=.5, minor_radius=p.get('r', .1) / max(s[0], 1e-6), major_segments=48, minor_segments=16)
    elif t == 'tube':
        c = bpy.data.curves.new('tube', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = p.get('r', .02); c.bevel_resolution = 6; c.use_fill_caps = True; sp = c.splines.new('NURBS'); sp.points.add(len(p['points']) - 1); sp.use_endpoint_u = True; sp.order_u = min(4, len(p['points']))
        for q, v in zip(sp.points, p['points']): q.co = (*B(v), 1)
        ob = bpy.data.objects.new('tube', c); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.convert(target='MESH')
    else: raise SystemExit('bilinmeyen parça: ' + t)
    ob = bpy.context.object
    if t != 'tube':
        ob.scale = (s[0], s[2], s[1]); r = [math.radians(a) for a in p.get('rot', [0, 0, 0])]; ob.rotation_euler = (r[0], -r[2], r[1]); ob.location = B(p.get('at', [0, 0, 0])); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        if p.get('bevel'): m = ob.modifiers.new('b', 'BEVEL'); m.width = p['bevel']; m.segments = 4; bpy.ops.object.modifier_apply(modifier='b')
    paint(ob, lambda _: srgb(p.get('color', '#ffffff'))); return ob
def paint(ob, f):
    me = ob.data; a = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices: a.data[v.index].color = f(v.co)
def join(obs):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    return bpy.context.object
def build(R):
    bpy.ops.wm.read_factory_settings(use_empty=True); soft = [part(p) for p in R['parts'] if not p.get('keep')]; hard = [part(p) for p in R['parts'] if p.get('keep')]; out = []
    if soft:
        n = sum(len(o.data.vertices) for o in soft); k = kdtree.KDTree(n); col = []
        for o in soft:
            for v, c in zip(o.data.vertices, o.data.color_attributes['Color'].data): k.insert(v.co, len(col)); col.append(tuple(c.color))
        k.balance(); o = join(soft); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = R.get('voxel', .012); m.use_smooth_shade = True; bpy.ops.object.modifier_apply(modifier='r')
        m = o.modifiers.new('s', 'SMOOTH'); m.iterations = R.get('smooth', 6); m.factor = .5; bpy.ops.object.modifier_apply(modifier='s'); o.data.calc_loop_triangles(); t = len(o.data.loop_triangles)
        if t > R.get('tris', 14000): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = R.get('tris', 14000) / t; bpy.ops.object.modifier_apply(modifier='d')
        paint(o, lambda co: col[k.find(co)[1]]); out.append(o)
    if hard: o = join(hard); bpy.ops.object.shade_smooth_by_angle(angle=.7); out.append(o)
    return out
def export(f): bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_yup=True, export_apply=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_animations=False)

if __name__ == '__main__':
    a = argv()
    if a and a[0] == '--export': export(a[1])
    elif len(a) >= 2:
        o = build(json.load(open(a[0], encoding='utf8'))); export(a[1]); print('TAMAM', a[1], sum(len(x.data.polygons) for x in o), 'yüz')
    else: print(__doc__)

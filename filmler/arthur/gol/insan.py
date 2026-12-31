# İnsan kurucu: taban gövde + şekil hedefleri + iskelet + tel tel saç (Blender 5.3, Cycles)
import bpy, json, numpy as np, os
from mathutils import Matrix, Vector, Quaternion
D = os.environ['MH'] + '/'
_c = {}
def J(f):
    if f not in _c: _c[f] = json.load(open(D + f))
    return _c[f]
def base():
    if 'base' in _c: return _c['base']
    m = J('public/data/models/human_full_size.json'); F = np.array(m['faces']).reshape(-1, 10)
    paths = sorted(p.lower() for p in J('src/json/targets/target-list.json')['targets'])
    T = np.memmap(D + 'public/data/targets/targets.bin', np.int16, 'r').reshape(len(paths), -1, 3)
    b = dict(V=np.array(m['vertices']).reshape(-1, 3), Q=F[:, 1:5], M=F[:, 5], UQ=F[:, 6:10], UV=np.array(m['uvs'][0]).reshape(-1, 2), mats=[x['DbgName'] for x in m['materials']],
             W=np.array(m['skinWeights']).reshape(-1, 4), I=np.array(m['skinIndices']).reshape(-1, 4), bn=[x['name'].replace('____head', '') for x in m['bones']],
             jp=m['metadata']['joint_pos_idxs'], T=T, ti={p.replace('data/targets/', '').replace('.target', ''): i for i, p in enumerate(paths)})
    _c['base'] = b; return b
def tgt(n): b = base(); return b['T'][b['ti'][n.lower()]].astype(float) * 1e-3
B = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) * .1       # dm, Y yukarı -> metre, Z yukarı

def mesh(name, V, F, UV=None, UQ=None, coll=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist() if hasattr(F, 'tolist') else F)
    if UV is not None: l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', UV[np.asarray(UQ).ravel()].astype(np.float32).ravel())
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(o); return o
def sub(V, sel, Q, UQ):   # yalnız kullanılan köşeler
    q = Q[sel]; u, inv = np.unique(q.ravel(), return_inverse=True); return u, inv.reshape(-1, 4), UQ[sel]

class Insan:
    def __init__(s, ad, hedef, coll=None, kes=None):
        b = base(); s.ad = ad; s.coll = coll or bpy.context.scene.collection
        V = b['V'].copy()
        for k, w in hedef.items(): V += tgt(k) * w
        s.y0 = V[b['Q'][b['M'] == 0].ravel(), 1].min(); V[:, 1] -= s.y0; s.Vm = V; s.V = B(V); s.b = b; s._rig()
        sel = b['M'] == 0
        if kes: el = np.array([[b['bn'][i].startswith(kes) for i in r] for r in b['I']]); hw = (el * b['W']).sum(1); sel = sel & (hw[b['Q']].min(1) < .55)
        s.sel = sel; s.u, F, UQ = sub(V, sel, b['Q'], b['UQ']); s.F = F; s.UQ = UQ
        s.body = mesh(ad + '_ten', s.V[s.u], F, b['UV'], UQ, s.coll); s._skin(s.body, b['W'][s.u], b['I'][s.u])
    def j(s, n): return s.V[s.b['jp'][n]].mean(0)
    def _rig(s):
        r = J('src/json/rigs/default.json')['bones']; A = bpy.data.armatures.new(s.ad + '_iskelet'); o = s.rig = bpy.data.objects.new(s.ad + '_iskelet', A); s.coll.objects.link(o)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); s.par = {n: q['parent'] for n, q in r.items()}
        for n, q in r.items():
            e = A.edit_bones.new(n); e.head = s.j(q['head']); e.tail = s.j(q['tail'])
            if (e.tail - e.head).length < 1e-3: e.tail = e.head + Vector((0, 0, .01))
        for n, q in r.items():
            if q['parent']: A.edit_bones[n].parent = A.edit_bones[q['parent']]
        bpy.ops.object.mode_set(mode='OBJECT'); s.R = {x.name: x.matrix_local.to_quaternion() for x in A.bones}; s.H = {x.name: x.head_local.copy() for x in A.bones}
        s.sira = [x.name for x in A.bones]; done = []; 
        while len(done) < len(s.sira): done += [n for n in s.sira if n not in done and (not s.par[n] or s.par[n] in done)]
        s.sira = done
        for p in o.pose.bones: p.rotation_mode = 'QUATERNION'
    def _skin(s, o, W, I):
        g = {}
        for k in range(4):
            for v in range(len(W)):
                if W[v, k] > 1e-4: g.setdefault(s.b['bn'][I[v, k]], []).append((v, W[v, k]))
        for n, L in g.items():
            vg = o.vertex_groups.new(name=n)
            for v, w in L: vg.add([v], float(w), 'ADD')
        o.parent = s.rig; m = o.modifiers.new('iskelet', 'ARMATURE'); m.object = s.rig; m.use_deform_preserve_volume = True; return m
    def anahtar(s, ad, hedef):   # yüz ifadesi = shape key
        if not s.body.data.shape_keys: s.body.shape_key_add(name='Basis')
        k = s.body.shape_key_add(name=ad); d = sum(tgt(n) * w for n, w in hedef.items()); k.data.foreach_set('co', (s.V[s.u] + B(d)[s.u]).astype(np.float32).ravel()); s.kd = getattr(s, 'kd', {}); s.kd[ad] = d; return k
    def proxy(s, yol, ad, buyut=1.0, kemik=None):
        p = J('public/data/proxies/' + yol); md = p['metadata']; r = np.array(md['ref_vIdxs']); w = np.array(md['weights']); of = np.array(md['offsets'])
        V = (s.Vm[r] * w[..., None]).sum(1) + of * buyut; F = np.array(p['faces']).reshape(-1, 10); o = mesh(ad, B(V), F[:, 1:5], np.array(p['uvs'][0]).reshape(-1, 2), F[:, 6:10], s.coll)
        if kemik: W = np.tile([1., 0, 0, 0], (len(V), 1)); I = np.array([[s.b['bn'].index(kemik(x)), 0, 0, 0] for x in B(V)])
        else: # üç dayanak köşenin ağırlık karışımı
            W = np.zeros((len(V), 4)); I = np.zeros((len(V), 4), int)
            for i in range(len(V)):
                d = {}
                for a in range(3):
                    for k in range(4): d[s.b['I'][r[i, a], k]] = d.get(s.b['I'][r[i, a], k], 0) + abs(w[i, a]) * s.b['W'][r[i, a], k]
                t = sorted(d.items(), key=lambda q: -q[1])[:4]; S = sum(q[1] for q in t) or 1
                for k, (n, v) in enumerate(t): I[i, k] = n; W[i, k] = v / S
        s._skin(o, W, I); return o
    # --- duruş: her kemik için dünya eksenli yerel dönüş (dinlenme yönü birim)
    def poz(s, Q, kok=(0, 0, 0)):
        for n, q in Q.items():
            if n in s.R: R = s.R[n]; s.rig.pose.bones[n].rotation_quaternion = R.inverted() @ q @ R
        r = s.rig.pose.bones['root']; r.location = s.R['root'].inverted() @ Vector(kok)
    def fk(s, Q, kok=(0, 0, 0)):  # -> {kemik: (dünya dönüşü, baş konumu)} iskelet uzayında
        G = {}
        for n in s.sira:
            p = s.par[n]; q = Q.get(n, Quaternion())
            if not p: G[n] = (q.copy(), s.H[n] + Vector(kok))
            else: g, h = G[p]; G[n] = (g @ q, h + g @ (s.H[n] - s.H[p]))
        return G

def img(path): return bpy.data.images.load(path, check_existing=True)
def sac(ad, kok, yon, uz, kal, mat, rig=None, kemik='head', coll=None, n=8, ucinc=.25, egri=None):
    """kok (N,3), yon (N,n,3) noktalar -> Cycles saç telleri"""
    N, K = yon.shape[:2]; c = bpy.data.hair_curves.new(ad); c.add_curves([K] * N); c.points.foreach_set('position', yon.astype(np.float32).ravel())
    r = np.linspace(1, ucinc, K)[None] * np.broadcast_to(np.asarray(kal), (N,))[:, None]; a = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', r.astype(np.float32).ravel())
    c.materials.append(mat); o = bpy.data.objects.new(ad, c); (coll or bpy.context.scene.collection).objects.link(o)
    if rig: o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = kemik; b = rig.data.bones[kemik]; o.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
    return o
def ornekle(V, F, w, N, rng):   # yüzeyde ağırlıklı rastgele nokta -> konum, normal, yüz, barisentrik
    T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; n = np.cross(b - a, c - a); A = np.linalg.norm(n, axis=1); p = A * w[T].mean(1); i = rng.choice(len(T), N, p=p / p.sum())
    u, v = rng.random(N), rng.random(N); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; bc = np.stack([1 - u - v, u, v], 1)
    return (V[T[i]] * bc[..., None]).sum(1), (n / (A[:, None] + 1e-12))[i], T[i], bc

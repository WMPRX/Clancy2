# kayıtlı dünyayı aç; plan kameraları ve duruşlar
import sys, pickle, time; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from sivil import *
class P: pass
def ac():
    O = os.environ['O'] + '/'; bpy.ops.wm.open_mainfile(filepath=O + 'dunya.blend'); q = pickle.load(open(O + 'p.pkl', 'rb')); p = P(); p.par, p.sira = q['par'], q['sira']; p.R = {k: Quaternion(v) for k, v in q['R'].items()}; p.H = {k: Vector(v) for k, v in q['H'].items()}; p.el = {k: (Matrix(v), []) for k, v in q['el'].items()}; p.gz = Vector(q['gz']); p.rig = bpy.data.objects['arthur_iskelet']; p.body = bpy.data.objects['arthur_ten']; d = Dunya.__new__(Dunya); d.sc = bpy.context.scene; d.kol = {k: bpy.data.collections[k] for k in ('uzak', 'agac', 'yakin', 'kisi', 'su')}; p.poz = lambda Q, k=(0, 0, 0): Insan.poz(p, Q, k); p.fk = lambda Q, k=(0, 0, 0): Insan.fk(p, Q, k); return d, p, O
def gozk(p): bpy.context.view_layer.update(); b = p.rig.pose.bones['head']; return p.rig.matrix_world @ (b.matrix @ (b.bone.matrix_local.inverted() @ p.gz))
PB = Vector((1.05, -.30, 1.015))
def one(p, t, x=-.10, don=0.):   # öne (kıyıya sırtını vermiş) duruş, kameraya bakar
    p.rig.location = (x, -.60, -.03); p.rig.rotation_euler = (0, 0, 0); n = np.sin(t * 2 * np.pi / 3.9); g = lambda f, i: gur(t, f, i)
    dur(p, ((.33 + .002 * g(.3, 9), .17, .93), (.35, 1, -.1), (.25, .75, -.6), (.35, .5, .8)), ((-.33, .17, .93), (-.35, 1, -.1), (-.25, .75, -.6), (-.35, .5, .8)), bel=(-.03 + .006 * g(.31, 1), .010 * g(.23, 2), .10 + .02 * g(.19, 3)), bas=(.02 + .03 * g(.27, 4), .03 * g(.21, 5), .10 + don + .05 * g(.24, 6)), nefes=n, goz=(p.__dict__.get('bk', (0, 0))))
PARMAK = {1: -.6, 2: -.12, 3: -.08, 4: -.04, 5: 0.}
def arka(p, x, t=0., bak_=.12, elsol=None, sag=False):   # göle dönük; elleri korkulukta (ya da sol el taş babada)
    p.rig.location = (x, -.66, -.03); p.rig.rotation_euler = (0, 0, np.pi); I = p.rig.matrix_world.inverted() if False else (Matrix.Translation(p.rig.location) @ Matrix.Rotation(np.pi, 4, 'Z')).inverted(); W = lambda q: I @ Vector(q); L = elsol or (x - .30, -.36, .955); n = np.sin(t * 2 * np.pi / 3.9)
    dur(p, (W(L), (.6, .7, -.5), (.12, -1, -.18) if not elsol else (.30, -1, -.10), (0, -.15, 1)), ((W((x + .30, -.36, .955)), (-.6, .7, -.5), (-.12, -1, -.18), (0, -.15, 1)) if not sag else ((-.30, .02, .84), (-.5, .8, -.2), (-.1, .0, -1), (-.9, .2, .1))), bel=(.10, 0, 0), bas=(.05, 0, bak_), nefes=n, parmak=.42 if not elsol else PARMAK)

def isikyuz(d, g):
    def alan(ad, l, w, b, c): L = bpy.data.lights.new(ad, 'AREA'); L.energy = w; L.size = b; L.color = c; o = bpy.data.objects.new(ad, L); o.location = g + Vector(l); o.rotation_euler = (-Vector(l)).to_track_quat('-Z', 'Y').to_euler(); d.sc.collection.objects.link(o)
    alan('ana', (1.9, -1.1, .75), 30, .8, (1, .84, .66)); alan('kenar', (-1.7, 1.0, .8), 46, .5, (1, .72, .42)); alan('dolgu', (-1.6, -1.8, .1), 5, 1.6, (.65, .80, 1))
def katman(d, gor):   # yalnız verilen koleksiyonlar kameraya görünür; ötekiler ışığa katılır
    for k, c in d.kol.items():
        for o in c.objects:
            if o.type in ('MESH', 'CURVE', 'CURVES'): o.visible_camera = k in gor

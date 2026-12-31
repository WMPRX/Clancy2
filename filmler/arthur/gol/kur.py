import sys, time, pickle; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from sivil import *
O = os.environ['O'] + '/'; t0 = time.time(); d = Dunya(); d.su(); p = arthur_sivil(); PB_ = Vector((1.05, -.30, 1.015)); saat(p)
R_ = Matrix.Rotation; T_ = Matrix.Translation; E_ = eldivenler(p, [T_(PB_ + Vector((.13, .055, .052))) @ R_(1.75, 4, 'Z') @ R_(.05, 4, 'Y') @ T_((0, -.03, 0)), T_(PB_ + Vector((.10, .135, .135))) @ R_(2.15, 4, 'Z') @ R_(-.42, 4, 'X') @ R_(-.35, 4, 'Y') @ T_((0, -.03, 0))])
for o in E_: d.tasi(o, 'yakin')
for o in list(d.sc.collection.objects):
    if o.name.startswith(('arthur', 'ceket')) or o.parent == p.rig: d.tasi(o, 'kisi')
pickle.dump(dict(par=p.par, R={k: tuple(v) for k, v in p.R.items()}, H={k: tuple(v) for k, v in p.H.items()}, sira=p.sira, el={k: [list(r) for r in v[0]] for k, v in p.el.items()}, gz=tuple((p.j('eye.L____head') + p.j('eye.R____head')) / 2)), open(O + 'p.pkl', 'wb'))
bpy.ops.wm.save_as_mainfile(filepath=O + 'dunya.blend', compress=False); print('## kur', time.time() - t0, [(c.name, len(c.objects)) for c in bpy.data.collections])

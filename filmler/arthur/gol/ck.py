from ac import *; from plan import *
def kamera(ad, u, d, p, t):   # u: çekim içi 0-1
    e = u * u * (3 - 2 * u); L = lambda a, b: Vector(a) + (Vector(b) - Vector(a)) * e; h = Vector((.0022 * gur(t, .8, 1), .0018 * gur(t, .7, 2), .0022 * gur(t, .9, 3))); f = None
    if ad == 's1': K, H, fl = Vector((3.7, -6.4, 1.95)), Vector((.15, 6, 1.75)), 29
    elif ad == 's2': g = p.g0; K, H, fl, f, N_ = g + L((.62, -1.86, -.12), (.52, -1.58, -.08)) + h, g + L((-.46, 0, -.14), (-.38, 0, -.11)), 52, 'goz', 1.8
    elif ad == 's3': K, H, fl, f, N_ = PB + L((-.60, -.50, .34), (-.44, -.55, .26)) + h * .5, PB + L((.05, -.03, .055), (.06, -.06, .045)), 50, 'el', 4.
    elif ad == 's4': K, H, fl = Vector((1.5, .55, -.62)), Vector((-1.0, 30, .55)), 31
    elif ad == 's5': g = p.g0; K, H, fl, f, N_ = g + L((.24, -1.14, -.03), (.15, -.88, -.012)) + h, g + L((-.10, 0, -.045), (-.075, 0, -.02)), 72, 'goz', 2.
    elif ad == 's6': K, H, fl = Vector((-.9, -8.2, 3.3)), Vector((11., 60, -.4)), 34
    d.kam(K, H, fl); c = d.cam.data; c.dof.use_dof = bool(f)
    if f: c.dof.aperture_fstop = N_; c.dof.aperture_blades = 9; q = gozk(p) + Vector((0, -.012, 0)) if f == 'goz' else PB + Vector((.03, -.13, .055)); c.dof.focus_distance = (q - K).dot(d.cam.rotation_quaternion @ Vector((0, 0, -1)))
def oyna(ad, t, p):
    if ad in ('s2', 's5'):
        p.bk = (.012 * gur(t, .33, 12) + (.05 if ad == 's2' else .015), .02 + .008 * gur(t, .4, 13)); one(p, t, .25, .14 if ad == 's2' else 0.)
        kb = p.body.data.shape_keys.key_blocks; k = max([max(0, 1 - abs((t - z) / (.075 if t < z else .13))) for z in KIRP] or [0]); kb['kirp'].value = k * k * (3 - 2 * k); kb['kasic'].value = .55 * sm(t, 19.4, 20.4) * (1 - .6 * sm(t, 23.2, 24.2)); kb['gulum'].value = .16 * sm(t, 24.6, 25.8) if ad == 's5' else .05
    else: arka(p, ARX, t, .10 + .05 * gur(t, .2, 5) if ad != 's6' else -.18, EL_, ad == 's3')
    bpy.context.view_layer.update()
def hazirla(ad, d, p): oyna(ad, {'s2': 7., 's5': 22.}.get(ad, 0.), p); p.g0 = gozk(p).copy()

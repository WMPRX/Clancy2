# sol elin tırnakları: dinlenme uzayında parmak eksenine göre tanımlı parlak plaka (renk, pürüz, kenar kabartması)
from ck import *; import numpy as np
def tirnak(p):
    m = p.body.data.materials[0]; t = m.node_tree; n = N(t); P = t.nodes['Principled BSDF']; r = n('Attribute', _attribute_name='rest').outputs['Vector']; ZZ = np.array(p.el['L'][0].to_3x3().col[2]); A = p.rig.data.bones; top = uc = None
    def nokta(v, w): q = t.nodes.new('ShaderNodeVectorMath'); q.operation = 'DOT_PRODUCT'; t.links.new(v, q.inputs[0]); q.inputs[1].default_value = tuple(w); return q.outputs['Value']
    for i in range(2, 6):
        B = A[f'finger{i}-3.L']; h = np.array(B.head_local); y = np.array(B.tail_local) - h; L = np.linalg.norm(y) / .0297; y /= np.linalg.norm(y); X = np.array(p.el['L'][0].to_3x3().col[0]); z = ZZ if i > 1 else -X * .8 + ZZ * .6; z = z - (z @ y) * y; z /= np.linalg.norm(z); x = np.cross(y, z)
        q = t.nodes.new('ShaderNodeVectorMath'); q.operation = 'SUBTRACT'; t.links.new(r, q.inputs[0]); q.inputs[1].default_value = tuple(h); q = q.outputs[0]; s, a, c = nokta(q, y / L), nokta(q, x / L), nokta(q, z / L)
        k = lambda v, m0, w: n.m('POWER', n.m('ABSOLUTE', n.m('DIVIDE', n.m('SUBTRACT', v, m0), w)), 3.)
        R = n.m('ADD', k(s, .0207, .0076), k(a, .0010, .0060)); g = n.m('MULTIPLY', n.ramp(R, (.80, 1.), (1.0, 0.)), n.ramp(n.m('MULTIPLY', c, 100.), (.05, 0.), (.15, 1.), (.75, 1.), (.90, 0.))); ke = n.m('MULTIPLY', n.m('MULTIPLY', n.ramp(R, (.72, 0.), (.95, 1.)), n.ramp(R, (.98, 1.), (1.0, 0.))), n.ramp(n.m('MULTIPLY', c, 100.), (.05, 0.), (.15, 1.), (.75, 1.), (.90, 0.))); u_ = n.m('MULTIPLY', g, n.ramp(n.m('MULTIPLY', s, 30.), (.775, 0.), (.80, 1.)))
        top = g if top is None else n.m('MAXIMUM', top, g); uc = u_ if uc is None else n.m('MAXIMUM', uc, u_); ken = ke if i == 2 else n.m('MAXIMUM', ken, ke)
    def araya(ad, f):
        g = P.inputs[ad]; e = g.links[0].from_socket if g.links else None; v = e if e else (tuple(g.default_value) if hasattr(g.default_value, '__len__') else g.default_value); t.links.new(f(v), g)
    araya('Base Color', lambda e: n.mix(n.m('MULTIPLY', ken, .45), n.mix(uc, n.mix(n.m('MULTIPLY', top, .75), e, (.72, .40, .33, 1)), (.78, .66, .56, 1)), (.36, .15, .11, 1)))
    araya('Roughness', lambda e: n.m('ADD', n.m('MULTIPLY', e, n.m('SUBTRACT', 1., top)), n.m('MULTIPLY', top, .24)))
    b = n('Bump', Height=n.m('MULTIPLY', top, .00035), Distance=1., Strength=.8); g = P.inputs['Normal']
    if g.links: t.links.new(g.links[0].from_socket, b.inputs['Normal'])
    t.links.new(b.outputs[0], g)

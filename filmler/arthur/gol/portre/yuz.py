# Arthur yakın plan yüz: yeni kafa biçimi + silindirik yüz haritası tabanı
import sys, os; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]; from kisi import *
PO = os.environ['O'] + '/por/'
HED = {'macrodetails/caucasian-male-young': .86, 'macrodetails/caucasian-male-old': .14, 'macrodetails/universal-male-young-averagemuscle-averageweight': .55, 'macrodetails/universal-male-young-maxmuscle-averageweight': .45,
    KAU + 'eye-left-closure': .0, KAU + 'eye-right-closure': .03, KAU + 'eye-left-opened-up': .22, KAU + 'eye-right-opened-up': .20, KAU + 'mouth-corner-puller': .24, 'eyes/l-eye-size-big': .30, 'eyes/r-eye-size-big': .30, 'nose/nose-scale-vert-decr': .1, 'nose/nose-hump-morehump': .18, 'nose/nose-width1-min': .3, 'chin/chin-prominent-more': .25, 'head/head-oval': .35, 'chin/chin-width-max': .1, 'chin/chin-bones-out': .25,
    'cheek/l-cheek-bones-out': .30, 'cheek/r-cheek-bones-out': .30, 'cheek/l-cheek-volume-deflate': .40, 'cheek/r-cheek-volume-deflate': .36, 'mouth/mouth-upperlip-volume-deflate': .35, 'mouth/mouth-lowerlip-volume-deflate': .20, 'mouth/mouth-philtrum-volume-increase': .4, 'mouth/mouth-laugh-lines-in': .25, 'eyes/l-eye-bag-out': .25, 'eyes/r-eye-bag-out': .28, KAU + 'eyebrows-left-down': .05, KAU + 'eyebrows-right-down': .10, 'eyebrows/eyebrows-trans-depth-more': .15,
    'asym/asym-brown-1-l': .30, 'asym/asym-jaw-1-r': .25, 'asym/asym-nose-1-l': .22, 'asym/asym-mouth-1-r': .28, 'asym/asym-eye-3-l': .22, 'asym/asym-cheek-1-l': .25, 'asym/asym-ear-1-r': .3}
def kafa_kur(ad='yarthur'):
    p = Insan(ad, HED); rest(p.body, p.V[p.u]); return p
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); p = kafa_kur(); 
    for n in p.b['jp']:
        if any(q in n for q in ('eye', 'oris', 'head_', 'jaw', 'levator', 'orbic', 'temporalis', 'special')) and 'tail' not in n: print('##j', n, p.j(n).round(4))
    H = p.V[p.u]; k = H[:, 2] > p.j('eye.L____head')[2] - .13; h = H[k]; print('##kafa', h.min(0).round(4), h.max(0).round(4)); f = h[np.abs(h[:, 0]) < .004]; f = f[f[:, 1] < p.j('eye.L____head')[1] + .02]; print('##profil', [tuple(x) for x in f[np.argsort(-f[:, 2])][:, 1:].round(4)])
    alt(p.body, 2, 2); m = bpy.data.materials.new('kil'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.5, .42, .38, 1); p.body.data.materials.append(m); g = p.proxy('eyes/HighPolyEyes/HighPolyEyes.json', 'gg'); alt(g, 1, 1)
    V = np.array([v.co[:] for v in g.data.vertices]); s = V[:, 0] > 0; print('##goz', len(V), V[s].min(0).round(4), V[s].max(0).round(4)); np.save(PO + 'gozv.npy', V)
    sc = bpy.context.scene; e = p.j('eye.L____head'); c = Vector((0, e[1], e[2] - .02)); sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.render.resolution_x = sc.render.resolution_y = 700; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .27, .3, 1)
    l = bpy.data.lights.new('a', 'AREA'); l.energy = 9; l.size = .25; lo = bpy.data.objects.new('a', l); lo.location = c + Vector((.7, -.6, .5)); lo.rotation_euler = (c - lo.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(lo); cd = bpy.data.cameras.new('c'); cd.lens = 85; co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co
    for i, a in enumerate((0, .6)): co.location = c + Vector((np.sin(a), -np.cos(a), .03)) * .95; co.rotation_euler = (c - co.location).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = PO + f'kil{i}.png'; bpy.ops.render.render(write_still=True)

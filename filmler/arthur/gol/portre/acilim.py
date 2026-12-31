# yüzün silindirik açılımı: yarıçap + kaba ten rengi (ışın atarak)
from yuz import *; import cv2
YC, Z0, HZ = -.055, 1.46, .32
bpy.ops.wm.read_factory_settings(use_empty=True); p = kafa_kur(); m = p.body.modifiers.new('s', 'SUBSURF'); m.levels = 2; m.show_viewport = True; p.body.modifiers['iskelet'].show_viewport = False
dg = bpy.context.evaluated_depsgraph_get(); me = p.body.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); n = len(me.vertices); V = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); TL = np.empty_like(T.ravel()); me.loop_triangles.foreach_get('loops', TL); TL = TL.reshape(-1, 3); UVL = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', UVL); UVL = UVL.reshape(-1, 2)
k = (V[T][:, :, 2].max(1) > Z0 - .01); T, TL = T[k], TL[k]; bvh = BVHTree.FromPolygons(V.tolist(), T.tolist()); W, H = 1024, 512; P = np.full((H, W, 3), np.nan, np.float32); I = np.full((H, W), -1, np.int32)
for j in range(H):
    z = Z0 + HZ * (j + .5) / H
    for i in range(W):
        a = ((i + .5) / W - .5) * 2 * np.pi; s, c = np.sin(a), -np.cos(a); h = bvh.ray_cast(Vector((.3 * s, YC + .3 * c, z)), Vector((-s, -c, 0)), .3)
        if h[0]: P[j, i] = h[0]; I[j, i] = h[2]
ok = I >= 0; t = I[ok]; A, B_, C = V[T[t, 0]], V[T[t, 1]], V[T[t, 2]]; Q = P[ok]; nn = np.cross(B_ - A, C - A); d = (nn ** 2).sum(1); w1 = (np.cross(Q - A, C - A) * nn).sum(1) / d; w2 = (np.cross(B_ - A, Q - A) * nn).sum(1) / d; w0 = 1 - w1 - w2; uv = UVL[TL[t, 0]] * w0[:, None] + UVL[TL[t, 1]] * w1[:, None] + UVL[TL[t, 2]] * w2[:, None]
tx = cv2.GaussianBlur(cv2.imread(TEN)[..., ::-1].astype(np.float32), (0, 0), .7); h_, w_ = tx.shape[:2]; UU = np.zeros((H, W, 2), np.float32); UU[ok] = uv; R = cv2.remap(tx, UU[..., 0] * w_ - .5, (1 - UU[..., 1]) * h_ - .5, cv2.INTER_CUBIC); R[~ok] = 0; Rd = np.hypot(P[..., 0], P[..., 1] - YC); np.savez(PO + 'ac.npz', R=R, P=P, Rd=Rd); 
g = np.nan_to_num(Rd); sh = np.clip(128 + 9000 * (np.roll(g, 2, 1) - g) + 9000 * (np.roll(g, -2, 0) - g), 0, 255)
f = slice(230, 794); o = np.hstack([R[::-1][:, f, ::-1], np.repeat(sh[::-1][:, f, None], 3, 2)]); cv2.imwrite(PO + 'ac.png', cv2.resize(o, None, fx=1.7, fy=1.7 * .97))

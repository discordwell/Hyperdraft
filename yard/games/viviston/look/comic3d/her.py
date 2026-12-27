# Shows a body from any side. blender -b -P her.py -- a|b out.png WxH view state arms
# view: side, three, high, below, front. state: fold, fight, load. arms: fold, stand, or a comma list like fold0,stand1
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *
import numpy as np
C = {'hide': '#7f8cab', 'belly': '#e8cbbb', 'in': '#8f5f68', 'bone': '#efe4cc', 'eye': '#23222c', 'lid': '#6f7c9c', 'horn': '#d9c7a4'}
BOXCOL = {}
FILL = [0, 1, 2, 3, 5, 10, 11, 12, 13]          # which berths hold something: her heavy end is the front
CR = ['#c8452f', '#3f78a8', '#e3b13a', '#d9d3bf', '#6f8a4a', '#c8452f', '#3f78a8', '#d9d3bf', '#e3b13a']
# the gesture of the whole body: her back runs straight over the bays, then the tail rises, and its flukes are turned a little to the left side, the one we see in a fight
_x = np.linspace(-70, 70, 1401); _a = np.where(_x < -25, -.0128*np.minimum(-25-_x, 33), np.where(_x > 24, -.0030*(_x-24), 0)); _dx, _dz = np.cos(_a), np.sin(_a); _k = np.argmin(np.abs(_x))
CX = np.concatenate([[0], np.cumsum((_dx[1:]+_dx[:-1])/2*.1)]); CX -= CX[_k]; CZ = np.concatenate([[0], np.cumsum((_dz[1:]+_dz[:-1])/2*.1)]); CZ -= CZ[_k]; AX = 4.0; TWIST = .50
def warp(v):
    v = np.asarray(v, float); x, y, z = v[..., 0], v[..., 1], v[..., 2]-AX; t = np.clip((-47-x)/11, 0, 1); t = TWIST*t*t*(3-2*t); y, z = y*np.cos(t)-(z-.8)*np.sin(t), y*np.sin(t)+(z-.8)*np.cos(t)+.8
    a = np.interp(x, _x, _a); return np.stack([np.interp(x, _x, CX)-np.sin(a)*z, y, np.interp(x, _x, CZ)+np.cos(a)*z+AX], -1)
def rigid(v, r, s=None):
    """what stands on her goes along with its root and is not bent itself"""
    r = np.asarray(r, float); a = float(np.interp(r[0], _x, _a)); q = (v-r)*(ARMS_AT if s is None else s); o = warp(r); return np.stack([o[0]+q[:, 0]*math.cos(a)-q[:, 2]*math.sin(a), o[1]+q[:, 1], o[2]+q[:, 0]*math.sin(a)+q[:, 2]*math.cos(a)], -1)
def mesh(name, v, f, mats, pick=None, P=None, bend=True):
    raw = v; v = (warp(v) if bend is True else rigid(v, bend)) if bend is not False else v
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(f), 3, np.int32)); me.update(); me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    if pick is not None and len(me.polygons) == len(f): me.polygons.foreach_set('material_index', pick(raw[f].mean(1)).astype(np.int32))
    if P: o.parent = P
    return o
def eyeball(c, r, m, P):
    if EYE_SHUT and r > 1:                                   # asleep: the lids meet in one long quiet seam
        s = 1 if c[1] > 0 else -1; q = warp(np.array(c)); ball('lid', tuple(q), r*1.12, mat('lidrose', '#c99a94'), 24, (1.35, .66, .80), parent=P); tube('seam', smoothline([(q[0]-1.75*r, q[1]+s*.10*r, q[2]+.18*r), (q[0]-.8*r, q[1]+s*.60*r, q[2]-.16*r), (q[0]+.5*r, q[1]+s*.66*r, q[2]-.26*r), (q[0]+1.7*r, q[1]+s*.16*r, q[2]+.02*r)], 6), .07*r, m, 8, parent=P); return
    ball('eye', tuple(warp(np.array(c))), r, m, 24, (1.3, .62, .72), parent=P)
def crate(c, s, col, P, lean=0.):
    if lean:
        Q = empty('lean'); crate((0, 0, 0), s, col, Q); Q.parent = P; Q.matrix_local = Matrix.Translation(c) @ Matrix.Rotation(lean, 4, 'Y'); return
    x, y, z = c; w, d, h = s; box('crate', c, s, mat('c'+col, col), bevel=.08, parent=P); m = mat('cd', '#5a4a44')
    for e in (-1, 1):
        box('dl', (x, y+e*d/2, z), (.10, .12, h*.92), m, parent=P)
        for q in (-.3, -.12, .12, .3): box('bar', (x+q*w, y+e*(d/2+.02), z), (.09, .14, h*.86), m, parent=P)
        for q in (-1, 1): box('co', (x, y+e*d/2, z+q*(h/2-.12)), (w*1.01, .18, .26), mat('c'+col, col), parent=P)
EYE_SHUT = False
ARMS_AT = 1.          # how large the arms that are up are, about their roots: smaller where she stands for a landscape (page 6)
def bare_bones(v, f, hems):
    """of her bones only what no skin lies over (body_b.py: skin, EDGES, O)"""
    c = v[f].mean(1); J = json.load(open(f'{HERE}/mesh/b.json')); FR, TL = J['FR'], J['TL']; X = np.linspace(TL, FR, 300); T, B, W, *_ = np.load(f'{HERE}/mesh/b-out.npy'); z = c[:, 2]; x = c[:, 0]+J['lean']*np.maximum(np.abs(z)-1.5, 0)*np.clip((FR-c[:, 0])/12, 0, 1)
    t, b, w = (np.interp(x, X, q) for q in (T, B, W)); a = 2/np.pi*np.arctan2((z-(t+b)/2)/((t-b)/2), np.abs(c[:, 1])/w); E = [TL, *sorted(J['ribs']), 24.05, 60]; keep = np.ones(len(f), bool)
    for k, u in enumerate(hems):
        if u < 1: keep &= ~((x >= E[k]-(.9 if k and hems[k-1] < 1 else -1.2)) & (x < E[k+1]+(.9 if k < 6 and hems[k+1] < 1 else -1.2)) & (a > (-9 if u <= 0 else -1.0+u*1.84)))
    return f[keep]
HEMS = {'opendock': [0, 0, 1, 1, 0, 0, 0], 'open0': [0, 0, 0, 0, 0, 0, .35], 'open1': [0, 0, 0, 0, 0, .5, 1], 'open2': [0, 0, 0, .12, .55, 1, 1], 'open3': [0, 0, .3, .75, 1, 1, 1], 'open4': [.4, .7, 1, 1, 1, 1, 1]}
def body(which, state='fight', arms='stand', crates=9, scale=1.):
    if which == 'd':                                          # the ship in segments (ship_d.py): state is its json there, or 'shut'
        import ship_d; how = {'doors': 'shut', 'boxes': []} if isinstance(state, str) else dict(state); return ship_d.ship(arms=[a for a in arms.split(',') if a], asleep=EYE_SHUT, scale=scale, **how)
    P = empty('her'); A = np.load(f'{HERE}/mesh/{which}-body.npz'); J = json.load(open(f'{HERE}/mesh/{which}.json')); M = {k: mat(k, v) for k, v in C.items()}
    if which == 'a':
        tb = lambda x: np.array([hermite(TB, q) for q in x]); TB = [(-52, .3), (-30, .28), (0, .30), (22, .34), (34, .42), (44, .5), (51, .55)]
        import body_keys as K
        def pick(c):
            x = c[:, 0]; t = np.interp(x, K.X, K.T); b = np.interp(x, K.X, K.B); f = np.interp(x, [-52, -30, 0, 22, 34, 44, 51], [.34, .30, .25, .25, .33, .40, .44]) + .02*np.sin(x*.3); w = np.interp(x, K.X, K.W)
            r = np.where((c[:, 2]-b)/(t-b) < f, 1, 0); inside = (np.abs(c[:, 1]) < w*.6) & (c[:, 2] > b+1.5) & (c[:, 2] < t-1.8) & (x < 23.3) & (x > -25); return np.where(inside, 2, r)
        o = mesh('body', A[('load' if state == 'load' else 'fight')+'_v'], A[('load' if state == 'load' else 'fight')+'_f'], [M['hide'], M['belly'], M['in']], pick, P)
        two = lambda c: pick(c) % 2
        for i in range(5):
            for q in (0, 1):
                if state == 'fold' and i+q == 0: mesh('core', A['core_v'], A['core_f'], [M['in']], None, P)
                for lv in (0, 1):
                    n = i*2+q+10*lv
                    if state == 'fold' or n not in J.get('fill', FILL)[:max(crates, 9)]:
                        v, f = A[f'side{i}{q}_v'], A[f'side{i}{q}_f']; f = f[(v[f][:, :, 2].mean(1) > .3) == bool(lv)]; mesh('side', v, f, [M['hide'], M['belly']], two, P)
                v = A[f'back{i}{q}_v']
                if state == 'load':        # the leaf stands up beside its rib
                    x, t = J['bays'][i][0], J['bays'][i][1]; hx = x - J['lean']*(t-2) + (-4.15 if q == 0 else 4.15); hz = t-1.9; a = math.radians(-78 if q == 0 else 78); X, Z = v[:, 0]-hx, v[:, 2]-hz; v = np.stack([hx+X*math.cos(a)+Z*math.sin(a), v[:, 1], hz-X*math.sin(a)+Z*math.cos(a)], 1)
                mesh('back', v, A[f'back{i}{q}_f'], [M['hide']], None, P)
        # eyes: the large one low at the back of her head, where she sees her own holds; small ones at each rib
        import body_keys as K
        for s in (1, -1):
            for (x, z, r, o) in [(28.2, -4.4, 1.2, 0)] + [(q+.1, .4, .36, 1.05) for q in J['ribs']] + [(42, 5.4, .4, .2), (-33, 3.6, .34, .2)]: eyeball((x, s*(K.flank(x, z)+o-.12*r), z-.08*r), r, M['eye'], P)
            for j in range(3):
                for q in range(5 - (j == 2)): x, z = 27.2+q*1.55+j*.4, 7.6-j*2.4-.10*q; w = K.flank(x, z); ball('win', tuple(warp(np.array((x, s*w, z)))), .3, M['eye'], 12, (1, .5, 1.25), parent=P)
    if which == 'b':
        X = np.linspace(-60, 51.4, 400); T, BB, WW, N, NB = np.load(f'{HERE}/mesh/b-keys.npy')
        def fl(x, z): t, b, w, n, nb = (float(np.interp(x, X, q)) for q in (T, BB, WW, N, NB)); zc, q = (t+b)/2, (t-b)/2; q = min(abs(z-zc)/q, .999); n = n if z > zc else nb; return w*(1-q**n)**(1/n)
        rose, slate, bone = mat('rose', '#c99a94'), mat('slate', '#6d7a94'), mat('bone', C['bone'])
        def pick(c): x = c[:, 0]; t, b = np.interp(x, X, T), np.interp(x, X, BB); return np.where((c[:, 2]-b)/(t-b) < np.interp(x, [-54, 20, 34, 53], [.3, .3, .36, .46])+.02*np.sin(x*.3), 1, 0)
        mesh('ship', A['ship_v'], A['ship_f'], [slate, rose], pick, P); (mesh('bones', A['bones_v'], bare_bones(A['bones_v'], A['bones_f'], HEMS[state]) if state in HEMS else A['bones_f'], [bone], None, P) if state not in ('fold', 'bare') else None)
        if state[:4] == 'open':
            S = np.load(f'{HERE}/mesh/b-{state}.npz')
            mesh('skin', S['skin_v'], S['skin_f'], [rose, slate], lambda c: np.where(c[:, 2] > 1.2+.02*c[:, 0]+.5*np.sin(c[:, 0]*.18), 1, 0), P)
            if len(S['furled_f']): mesh('furl', S['furled_v'], S['furled_f'], [slate], None, P)
        elif state == 'fold': mesh('skin', A['skin_v'], A['skin_f'], [rose, slate], lambda c: np.where(c[:, 2] > 1.2+.02*c[:, 0]+.5*np.sin(c[:, 0]*.18), 1, 0), P)
        elif state != 'bare': mesh('furl', A['furled_v'], A['furled_f'], [slate], None, P)
        for s in (1, -1):
            for (x, z, r, o) in [(33.4, -3.4, 1.2, 0)] + [(q+6, .4, .36, .5) for q in J['ribs']] + [(43, 5.4, .4, .2), (-41, 1.6, .34, .5)]: eyeball((x, s*(fl(x, z)+o-.12*r), z-.08*r), r, M['eye'], P)
            for j in range(3):
                for q in range(5 - (j == 2)): x, z = 34.4+q*1.35+j*.35, 7.8-j*2.3; w = fl(x, z); ball('win', tuple(warp(np.array((x, s*w, z)))), .3, M['eye'], 12, (1, .5, 1.25), parent=P)
        M['hide'] = slate
    r = random.Random(4); k = 0; boxes = J.get('berths') or [(J['bays'][i][0]+(q-.5)*3.45+J['lean']*z, 0, z) for lv in ('low', 'high') for i in range(5) for q in (0, 1) for z in [J[lv][i][0]+2.25]]
    if state != 'fold':
        for n in J.get('fill', FILL)[:crates]: c = tuple(warp(np.array(boxes[n], float))); crate(c, tuple(J.get('crate', (3.1, 13, 3.9))), CR[k % 9], P, (-1 if c[2] > 0 else 1)*math.atan(J['lean'])*.92 if J.get('lean_box') else 0.); k += 1
    if ',work' in ','+arms: crate(tuple(rigid(np.array([J['work']], float), J['roots'][1])[0]), tuple(v*ARMS_AT for v in J['crate']), CR[0], P)
    for n, q in ((0, 'quay'), (3, 'quay3')):
        if f'quay{n}' in arms.split(','): crate(tuple(rigid(np.array([J[q]], float), J['roots'][n])[0]), tuple(v*ARMS_AT for v in J['crate']), CR[0], P)
    B = np.load(f'{HERE}/mesh/{which}-arms.npz')
    six = [a[2:] for a in arms.split(',') if a.startswith('x_')]; arms = ','.join(a for a in arms.split(',') if not a.startswith('x_'))+(',' if six else '')
    if six:
        S = np.load(f'{HERE}/mesh/six-arms.npz'); SJ = json.load(open(f'{HERE}/mesh/six.json'))['boxes']
        for a in six:
            mesh('arm', S[a+'_v'], S[a+'_f'], [M['hide']], None, P, J['roots'][int(a[-1])] if a[:4] in ('wait', 'cuff') else False)
            if a in SJ: crate(tuple(SJ[a]), tuple(J['crate']), BOXCOL.get(a, CR[0]), P)
    for a in ([f'{arms}{i}' for i in range(J.get('arms', 5))] if arms and ',' not in arms and arms[-1:].isalpha() else [a for a in arms.split(',') if a]): mesh('arm', B[a+'_v'], B[a+'_f'], [M['hide'], M['bone']], None, P, True if 'fold' in a else J['roots'][int(a[-1])])
    P.scale = (scale,)*3; return P
VIEW = {'work': ((70, -120, 48), (6, -6, 8), 62, None), 'palm': ((30, -60, -40), (4, -10, 6), 28, None), 'side': ((-6.5, -300, 5), (-6.5, 0, 5), 0, 126), 'three': ((150, -175, 60), (-2, 0, 4.5), 70, None), 'front': ((190, -70, 5), (4, 0, 2), 62, None), 'high': ((45, -95, 190), (0, 0, 0), 55, None), 'below': ((90, -90, -75), (4, 0, 4), 45, None), 'rear': ((-150, -150, 50), (-2, 0, 2), 58, None)}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; which, out, size, view, state, arms = a[:6]; w, h = map(int, size.split('x')); clear(); body(which, state, arms); at, to, lens, o = VIEW[view]
    camera(at, to, lens or 50, ortho=o); render(out, w, h, sky='#cfe0d6')

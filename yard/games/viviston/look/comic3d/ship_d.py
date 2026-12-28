# The ship D from any side. blender -b -P ship_d.py -- out.png WxH view [json: doors, arms, crates]
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import her; from her import *; SHAPE = os.environ.get('SHAPE', 'segments'); J = json.load(open(f'{HERE}/mesh/d-{SHAPE}.json'))
VIEWS = {'second': ((13, -300, 2.0), (13, 0, 2.0), 0, 95), 'game': ((-2.2, -300, 2.5), (-2.2, 0, 2.5), 0, 119), 'side': ((-2.5, -300, 3), (-2.5, 0, 3), 0, 126), 'wide': ((-2.5, -300, 8.5), (-2.5, 0, 8.5), 0, 132), 'three': ((150, -175, 60), (-4, 0, 2), 70, None), 'high': ((60, -120, 120), (-4, 0, 0), 55, None), 'rear': ((-150, -150, 50), (-4, 0, 2), 58, None), 'near': ((40, -90, 34), (4, -6, 3), 60, None)}
LINE = lambda x: -1.9+np.where(x > 24, .05*(x-24), 0)+np.where(x < -30, .22*(-30-x), 0)+.25*np.sin(x*.21)          # slate over rose
def rod(name, a, b, r, m, **k): return tube(name, [a, b], r, m, 8, **k)
def turn(v, o, axis, deg):
    a = math.radians(deg); u = np.asarray(axis, float); q = np.asarray(v, float)-np.asarray(o, float); return np.asarray(o)+q*math.cos(a)+np.cross(u, q)*math.sin(a)+np.outer(q@u, u)*(1-math.cos(a))
def angles(state):
    if state == 'nap': A, B = angles('shut'), angles('roll'); return {n: (A if n[0] in 'wuv' and n[1] in '124' else B)[n] for n in A}      # the title: three roofs are shut, an arm asleep on each
    if state == 'two': A, B = angles('shut'), angles('roll'); return {n: (B if n[1] in '23' else A)[n] for n in A}
    if state == 'last': A, B = angles('shut'), angles('roll'); return {n: (B if n[1] in '34' else A)[n] for n in A}        # the two holds nearest her stern stand open
    low = {'roll': 'tall', 'some': 'part'}.get(state, state)
    """how far each leaf is open, in degrees"""
    A = {}
    for i in range(5):
        if state in ('roll', 'shut', 'some'): A[f'w{i}'] = (0, 0, 0, 0) if state == 'shut' else {'roll': [(1, 10, 32, 56), (1, 14, 36, 60), (1, 8, 28, 50), (1, 12, 34, 58), (1, 9, 30, 54)], 'some': [(1, 10, 32, 56), (1, 14, 36, 60), (.55, 0, 8, 16), (1, 12, 34, 58), (0, 0, 0, 0)]}[state][i]
        for e in (0, 1) if state not in ('roll', 'shut', 'some') else (): A[f'u{i}{e}'] = {'shut': (0, 0), 'roof': (([76, 70, 80, 58, 72], [70, 78, 62, 74, 80])[e][i], -([146, 132, 154, 112, 138], [134, 150, 118, 142, 154])[e][i]), 'tall': (([84, 88, 80, 86, 78], [80, 86, 88, 78, 84])[e][i], ([-12, -8, -14, -10, -12], [-10, -14, -8, -12, -9])[e][i]), 'work': [(84, 34), (88, 26), (80, 44), (86, 30), (76, 52)][i] if e == 0 else [(80, 40), (86, 30), (88, 24), (78, 48), (84, 36)][i], 'part': [(84, 34), (88, 26), (62, 60), (34, 40), (0, 0)][i]}[state]
        for s in (0, 1):
            A[f'v{i}{s}'] = {'shut': 0, 'roof': [112, 104, 118, 108, 114][i], 'tall': [112, 104, 118, 108, 114][i], 'work': [112, 104, 118, 108, 114][i], 'part': [112, 104, 80, 0, 0][i]}[low]
            for q in (0, 1): A[f'l{i}{s}{q}'] = {'shut': 0, 'roof': [[82, 100], [70, 104], [88, 92], [64, 108], [76, 98]][i][q], 'tall': [[82, 100], [70, 104], [88, 92], [64, 108], [76, 98]][i][q], 'work': [[82, 100], [70, 104], [88, 92], [64, 108], [76, 98]][i][q], 'part': [[82, 100], [70, 104], [44, 60], [20, 24], [0, 0]][i][q]}[low]
    if state == 'roll':
        for i in range(5): A.update({f'v{i}{s}': [122, 116, 126, 119, 124][i] for s in (0, 1)}, **{f'l{i}{s}{q}': [[106, 132], [98, 138], [110, 126], [96, 140], [104, 130]][i][q] for s in (0, 1) for q in (0, 1)})
    return A
def ship(which='open', arms_at=1., asleep=False, doors='roll', arms=(), boxes=None, scale=1., both=False):
    """both: her far side stands open too; else it is shut, and the holds have a back wall"""
    P = empty('her'); A = np.load(f'{HERE}/mesh/d-{SHAPE}-body.npz'); slate, rose, inn, metal = mat('slate', '#6d7a94'), mat('rose', '#c99a94'), mat('inn', '#cfc3b0'), mat('metal', '#8d8f93'); eyem = mat('eye', '#23222c')
    X = np.linspace(*J['x'], 400); T, BB, WW, N, NB = np.load(f'{HERE}/mesh/d-{SHAPE}-keys.npy')
    def skin(c, deep=.86):
        t, b, w, n, nb = (np.interp(c[:, 0], X, q) for q in (T, BB, WW, N, NB)); zc, hh = (t+b)/2, (t-b)/2; e = np.where(c[:, 2] > zc, n, nb); f = (np.abs(c[:, 1]/w)**e+np.abs((c[:, 2]-zc)/hh)**e)**(1/e); return np.where((f < deep) & (c[:, 0] < 24) & (c[:, 0] > -36), 2, np.where(c[:, 2] < LINE(c[:, 0]), 1, 0))
    mesh('hull', A[which+'_v'], A[which+'_f'], [slate, rose, inn, metal], lambda c: np.where(c[:, 0] < J['x'][0]-.4, 3, skin(c)), P, bend=False)
    L = np.load(f'{HERE}/mesh/d-{SHAPE}-doors.npz'); HJ = J['hinges']
    for n, how in sorted((angles(doors) if isinstance(doors, str) else doors).items()):
        if not both and n[0] in 'vl' and n[2] == '1': how = 0
        for q in ((0, 1) if n[0] == 'u' else (0, 1, 2) if n[0] == 'w' else (0,)):
            if how is None: continue
            k = n+str(q) if n[0] in 'uw' else n; v0 = L[k+'_v']; f = L[k+'_f']; v = v0
            if n[0] == 'u' and q == 1: v = turn(v, *HJ[n][1], how[1])
            if n[0] == 'w': v = v0-np.array([(q*3.43)*how[0], 0, -.28*q*how[0]])
            v = turn(v, *HJ[n][0], how[1+q] if n[0] == 'w' else how[0] if isinstance(how, (list, tuple)) else how); c0 = v0[f].mean(1); far = not both and n[0] in 'vl' and n[2] == '1'; mats = np.full(len(f), 2) if far else skin(c0, .90); me = mesh('door', v, f, [slate, rose, inn], (lambda m: lambda c: m)(mats), P, bend=False)
        if n in J['struts'] and isinstance(how, (int, float)) and how > 25:
            for p0, p1 in J['struts'][n]: q1 = turn(np.array([p1]), *HJ[n][0], how)[0]; m = (np.array(p0)+q1)/2; tube('strut', [tuple(p0), tuple(m)], .17, mat('steel', '#b9b6ae'), 8, parent=P); tube('strut', [tuple(m), tuple(q1)], .10, mat('steel', '#b9b6ae'), 8, parent=P)
    if not both:                                              # each hold has a plain back wall; behind shut doors it is dark
        for i, x in enumerate(J['bays']):
            for z0, z1, y, n in ((J['floor']-.1, 9.3, 7.6, f'v{i}0'), (J['low'][i]-.2, J['sill']+.2, 7.0, f'l{i}00')):
                D_ = angles(doors) if isinstance(doors, str) else doors; box('wall', (x, y, (z0+z1)/2), (10.5, .3, z1-z0), inn if D_.get(n, 0) else mat('dark', '#3a3a48'), parent=P)
    for s in '01': mesh('lid', A[(asleep if isinstance(asleep, str) else 'shut' if asleep else 'lid')+s+'_v'], A[(asleep if isinstance(asleep, str) else 'shut' if asleep else 'lid')+s+'_f'], [slate], None, P, bend=False)
    rail, dark, pale = mat('rail', '#e6dcc6'), mat('dark', '#3a3a48'), mat('pale', '#d8cfbd')
    for p, r in J['eyes']: eyeball_(p, r, eyem, P)
    for p, r in J['windows']: ball('win', tuple(p), r, eyem, 10, (1, .5, 1), parent=P)
    for p, r in J['gates']: s = 1 if p[1] > 0 else -1; box('gate', (p[0], p[1]+.02*s, p[2]), (r*1.1, .16, r*2.1), rail, bevel=.05, parent=P); box('gate', (p[0], p[1]+.07*s, p[2]), (r*.75, .16, r*1.75), dark, bevel=.04, parent=P)
    deck = lambda x: float(np.interp(x, [q[0] for q in J['deck']], [q[1] for q in J['deck']]))
    for x0, x1 in ((25, 47), (-50, -37)):                     # a railing along her deck, for ants
        for s in (1, -1):
            for q in np.arange(x0, x1, .9): rod('post', (q, s*2.6, deck(q)-.3), (q, s*2.6, deck(q)+.55), .045, rail, parent=P)
            for z in (.28, .55): tube('rail', [(q, s*2.6, deck(q)+z) for q in np.linspace(x0, x1, 14)], .04, rail, 6, parent=P)
    for x, l, y in ((29.5, 5.2, -1.2), (31.4, 3.2, .8), (-43.5, 4.0, -1.0)):      # masts: three yards of unequal length, a ring on top, two stays; never one bar near the top, that is a cross
        z = deck(x); rod('mast', (x, y, z-.3), (x, y, z+l), .11, pale, parent=P)
        for at_, half, off in ((.46, 1.15, .25), (.63, .8, -.2), (.80, .45, .1)): rod('yard', (x-half+off, y, z+l*at_), (x+half+off, y, z+l*at_), .06, pale, parent=P)
        tube('ring', [(x+.34*math.cos(t), y, z+l+.34+.34*math.sin(t)) for t in np.linspace(0, 2*math.pi, 17)], .07, pale, 8, parent=P)
        for q in (-1, 1): rod('stay', (x, y, z+l*.9), (x+q*l*.42, y, z-.1), .035, pale, parent=P)
    ball('dish', (33.8, -1.0, deck(33.8)+1.7), 1.0, pale, 20, (1, 1, .42), parent=P) if False else None; ball('dish', (33.8, -1.0, deck(33.8)+1.2), .62, pale, 20, (1, 1, .42), parent=P); rod('foot', (33.8, -1.0, deck(33.8)-.3), (33.8, -1.0, deck(33.8)+1.1), .12, dark, parent=P)
    for n, (i, q, low) in enumerate(boxes if boxes is not None else [(0, 0, 0), (0, 1, 0), (1, 0, 0), (1, 1, 0), (3, 1, 0), (0, 0, 1), (0, 1, 1), (1, 1, 1), (2, 0, 1)]):
        c = (J['bays'][i]+(.5-q)*5.1, 0, (J['low'][i]+.25 if low else J['floor']+.1)+2.5); crate(c, tuple(J['crate']), CR[n % 9], P)
    AR = np.load(f'{HERE}/mesh/d-{SHAPE}-arms.npz')
    for a in arms:
        if a in J.get('held', {}): r_ = np.array([J['turret'][int(a[-1])][0], 0, J['turret'][int(a[-1])][1]]); crate(tuple(r_+(np.array(J['held'][a])-r_)*arms_at), tuple(q*arms_at for q in J['crate']), her.CR[0], P)
        z = AR[a+'_v']; i_ = int(a[-1]) if a[-1].isdigit() else None
        if arms_at != 1. and i_ is not None: r_ = np.array([J['turret'][i_][0], 0, J['turret'][i_][1]]); z = r_+(z-r_)*arms_at
        mesh('arm', z, AR[a+'_f'], [slate], None, P, bend=False)
    P.scale = (scale,)*3; return P
def eyeball_(c, r, m, P): ball('eye', tuple(c), r*1.02, m, 32, (1, .72, 1), parent=P)
def flat(path, w, h, white, names=()):
    """a mask: these materials white, everything else black, nothing where she is not"""
    s = bpy.context.scene; render(path, w, h, transparent=True) if False else None; s.render.engine = 'BLENDER_WORKBENCH'; sh = s.display.shading; sh.light = 'FLAT'; sh.color_type = 'MATERIAL'; sh.show_object_outline = False; sh.show_cavity = False; sh.show_shadows = False; s.display.render_aa = '16'
    if names:
        one, no = bpy.data.materials.new('one'), bpy.data.materials.new('no'); white = [*white, 'one']
        for o in list(bpy.data.objects):
            if o.type != 'MESH': continue
            if o.name.split('.')[0] in names: o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(one)
    for m in bpy.data.materials: m.diffuse_color = (1, 1, 1, 1) if m.name.split('.')[0] in white else (0, 0, 0, 1)
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.filepath = str(path); bpy.ops.render.render(write_still=True)
def between(t):
    """her doors on their way: t 0 shut, 1 open. First the roof runs back, then it stands up, and the sides follow"""
    e = lambda u: (lambda u: u*u*(3-2*u))(min(1, max(0, u))); A, B = angles('shut'), angles('roll'); run, up, side = e(t/.6), e((t-.4)/.6), e((t-.15)/.85)
    return {n: (tuple([run]+[a*up for a in B[n][1:]]) if n[0] == 'w' else side*B[n]) for n in A}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; out, size, view = a[:3]; how = json.loads(a[3]) if len(a) > 3 else {}; w, h = map(int, size.split('x')); clear(); only = how.pop('only', None); mask = how.pop('mask', None); names = how.pop('names', ()); clean = how.pop('clean', False); at, to, lens, o = VIEWS[view]
    if 't' in how: how['doors'] = between(how.pop('t'))
    ship(**how); camera(at, to, lens or 50, ortho=o)
    if only:
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.name.split('.')[0] not in only: o.hide_render = True
    if mask is not None: flat(out, w, h, mask, names)
    else: render(out, w, h, sky='#ffffff' if clean else '#e9e2d2', transparent=clean)

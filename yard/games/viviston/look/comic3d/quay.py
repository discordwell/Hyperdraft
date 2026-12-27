# The quay at her berth, in metres: pages 2, 6 and 8. She lies to the right of it, her bow towards us; crates near us, her ramp at the far end, and nothing between.
# blender -b -P quay.py -- out.png WxH a|b shot
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import json, numpy as np, her; from page1 import IV, SAILS, boat, melk, nest, comma
K = 2.5; X0, X1, Y0, Y1 = -250, 215, -112, -7        # the deck, from far to near and from its outer edge to her side
def box_(c, s, col, r=0.): 
    P = empty('box'); her.crate((0, 0, 0), s, col, P); P.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'Z')
def deck(r):
    iv, sand, line = mat('ivory', IV), mat('sand', '#ecd6a8'), mat('seam', '#c9ab78')
    box('deck', ((X0+X1)/2, (Y0+Y1)/2, -1.2), (X1-X0, Y1-Y0, 2.4), sand)
    for x in range(X0+31, X1, 31): box('seam', (x, (Y0+Y1)/2, .02), (.5, Y1-Y0, .06), line)
    for y in (Y0+4, Y1-4): box('edge', ((X0+X1)/2, y, .05), (X1-X0, .6, .12), line)
    # what bears it: the great spar below, and ribs from it to both edges
    tube('spar', [(X1+40, -46, -26), (X1, -46, -24), (0, -46, -21), (X0, -46, -20), (X0-160, -46, -18)], [9, 13, 15, 17, 20], iv, 20)
    for x in range(X0+10, X1, 38):
        for y in (Y0+3, Y1-3): tube('rib', smoothline([(x, -46, -22), (x, (y-46)/2, -17), (x, y, -2.4)], 5), [3.4, 2.4, 1.5], iv, 8)
    for x in range(X0+20, X1, 46): tube('bollard', [(x, Y1-3, 0), (x, Y1-3, 2.2)], [1.1, 1.5], iv, 10)
    for x in range(X0+8, X1, 14): tube('post', [(x, Y0+1.6, 0), (x, Y0+1.6, 3.0)], .22, iv, 5)
    tube('rail', [(X0+8, Y0+1.6, 3.0), (X1-6, Y0+1.6, 3.0)], .2, iv, 5)
def folk(r, n=46):
    for i in range(n):
        x, y = r.uniform(X0+5, -95), r.uniform(Y0+6, Y1-30)
        if i % 5 == 0: x, y = r.uniform(-95, 20), r.uniform(Y0+4, Y0+16)
        if i < len(FEW): x, y = FEW[i]
        person((x, y, 0), r.uniform(1.9, 2.3), mat('f', r.choice(['#3f7f8c', '#d9583c', '#e8b84a', '#5a5f7c', '#f3ead2'])))
FEW = [(-46, -58), (-40, -60), (-58, -40), (-30, -52), (-66, -62), (66, -66), (69, -63), (30, -40), (24, -44), (-20, -80), (4, -28), (118, -60), (150, -34), (153, -36), (-45, -60)]      # the few that one can count; the rest is far off
def person(c, h, m):
    c = Vector(c); tube('p', [c, c+Vector((0, 0, h*.78))], [h*.16, h*.19], m, 6); ball('ph', c+Vector((0, 0, h*.9)), h*.12, m, 8)
def ramp():
    m = mat('ramp', '#b98f62'); V = [(-52, -46, .3), (-52, -34, .3), (-92, -12, 17), (-92, -24, 17)]; obj('ramp', V+[(x, y, z-1.2) for x, y, z in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    for t in np.linspace(.04, .96, 14): a = Vector(V[0]).lerp(Vector(V[3]), t); b = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [a+Vector((0, 0, .2)), b+Vector((0, 0, .2))], .28, mat('sand', '#ecd6a8'), 5)
def build(which='b', arms='fold0,fold1,fold2,load3,fold4', crates=8, seed=3, stem=True):
    r = random.Random(seed); deck(r); folk(r); ramp()
    H = her.body(which, 'opendock' if which == 'b' else 'fold', arms, crates, K); H.matrix_world = Matrix.Translation((-15 if which == 'd' else 0, 26, 19)) @ Matrix.Scale(K, 4)
    # the pile near us, left: what is to be loaded and what is to be hidden behind
    S = tuple(v*K for v in json.load(open(f'{HERE}/mesh/{which}.json'))['crate']); z = S[2]/2
    for (x, y, lv, col, a) in [(116, -101, 0, '#3f78a8', .03), (117, -88, 0, '#d9d3bf', -.03), (113, -101, 1, '#6f8a4a', .02), (78, -102, 0, '#e3b13a', -.05), (80, -89, 0, '#c9a24a', .16)]: box_((x, y, z+lv*S[2]), S, col, a+math.pi/2)
    # ships of the Bitaxi at the other berths, beyond the quay and behind her
    for i, (x, y, L, a) in enumerate([(150, -134, 58, .05), (72, -136, 66, .02), (-4, -133, 52, -.03), (-76, -137, 70, .03), (-150, -134, 60, 0), (-215, -136, 64, .02)]): boat((x, y, 1), math.pi+a, L, r, 0, [2, 1, 3, 2, 1, 3][i])
    for n, (x, y, z, L, a) in enumerate([(20, 96, 3, 58, 3.1), (-60, 98, 2, 66, 3.2)]): boat((x, y, z), a, L, r, 0, [1, 2, 1, 3, 2][n])
    if 0: tube('pier2', smoothline([(-320, 116, -14), (-100, 112, -8), (90, 106, -5), (240, 84, -3)], 6), [9, 6, 4.4, 2.4], mat('ivory', IV), 12)
    if 0: obj('walk', V, [(0, 1, 3, 2)], mat('sand', '#ecd6a8'))
    boat((143, 10, -13), math.pi+.35, 38, r, 0, 2); boat((126, 46, -18), math.pi+.2, 36, r, 0, 1); boat((176, 2, -12), math.pi+.3, 38, r, 0, 3)      # BOWSHIP: they reach up to her jaw
    ball('world', (900, 3900, -3900), 3560, mat('world', '#f2c9a0'), 160)
    if stem:            # the stem, the wood in its cup, and the spars over it, as on page 1 (her place there: the lowest spar)
        J = json.load(open(f'{HERE}/mesh/tree.json')); A = np.load(f'{HERE}/mesh/tree.npz'); iv = mat('ivory', IV); T = empty('tree'); cup = Vector(J['cup'])
        for k in ('stem', 'cup'): her.mesh(k, A[k+'_v'], A[k+'_f'], [iv], None, T, False)
        for i, P in enumerate(J['spars']):
            if i != J['berth']: tube('spar', P, [5.2*(1.9-9*t if t < .1 else 1-(t-.1)*.72) for t in [q/(len(P)-1) for q in range(len(P))]], iv, 10, parent=T)
        for o in list(bpy.data.objects):
            if o.parent == T: pass
        s = 1/1.32*1.0; T.matrix_world = Matrix.Translation((-300, 96, 262)) @ Matrix.Rotation(TREE, 4, 'Z') @ Matrix.Scale(.76, 4) @ Matrix.Translation((150, 0, 0)); M = T.matrix_world
        q = random.Random(5)
        for i in range(120): a, d = q.uniform(0, 6.28), math.sqrt(q.random()); import page1; page1.tree(M @ (cup+Vector((math.cos(a)*126*d, math.sin(a)*106*d, 4))), .76*q.uniform(44, 108)*(1.15-.5*d), q)
        for i in range(60): a, d = q.uniform(0, 6.28), q.uniform(.4, .99); nest(M @ (cup+Vector((math.cos(a)*138*d, math.sin(a)*118*d, -74*math.sqrt(max(0, 1-d*d))+2))), .76*q.uniform(7, 15), q, .76*q.uniform(6, 62))
        for i, P in enumerate(J['spars']):
            if i == J['berth']: continue
            for t in range(3, len(P)-1, 1):
                for u in (.2, .7):
                    p = M @ Vector(P[t]).lerp(Vector(P[t+1]), u); d = (M @ Vector(P[t+1])-M @ Vector(P[t])); boat(p+Vector((0, 0, 4)), math.atan2(d.y, d.x)+math.pi/2*q.choice((1, -1))+q.uniform(-.2, .2), .76*q.uniform(42, 74), q)
    for i in range(0): comma((r.uniform(-250, 60), r.uniform(-160, 10), r.uniform(60, 220)), r.uniform(2.4, 3.6), r)
TREE = 1.2
SHOT = {'p2': ((194, -106, 56), (74, -12, 19), 25, 3), 'flank': ((150, -118, 7), (18, 16, 24), 25, 0), 'over': ((60, -150, 330), (-20, -30, 0), 40, 0), 'low': ((-10, -60, 4), (-80, -20, 22), 24, 0)}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); her.EYE_SHUT = True; build(a[2]); at, to, lens, roll = SHOT[a[3]] if ',' not in a[3] else eval(a[3])
    camera(at, to, lens, roll=roll); render(a[0], w, h, sun=(-.3, -.8, .5), sky='#7fc4c0')

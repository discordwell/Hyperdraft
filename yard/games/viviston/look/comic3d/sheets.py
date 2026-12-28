# Clay for the third mock, all in the scale of the stage times two and a half: blender -b -P sheets.py -- what
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import numpy as np, her
what = sys.argv[sys.argv.index('--')+1]; OUT = f'{HERE}/fight3/lay'; clear(); S = np.load(f'{HERE}/mesh/six-arms.npz'); J = json.load(open(f'{HERE}/mesh/b.json')); hide = mat('slate', '#6d7a94')
def arm(n, dx, dz=None):
    i = int(n[-1]); dz = (6.5-J['keel'][4-i] if n[0] in 'wc' else 0) if dz is None else dz; v = S[n+'_v']+np.array([dx-J['roots'][i][0], 0, dz]); return her.mesh('arm', v, S[n+'_f'], [hide], None, None, False)
def tip(n, dx):
    i = int(n[-1]); dz = 6.5-J['keel'][4-i]; v = S[n+'_v']; k = v[:, 2] < v[:, 2].min()+.5; p = v[k].mean(0); return Vector((p[0]+dx-J['roots'][i][0], p[1], p[2]+dz))
def shot(name, x, z, wide, w=1600, h=900): camera((x, -300, z), (x, 0, z), 50, ortho=wide); render(f'{OUT}/{name}.png', w, h, sun=(-.3, -.6, .8), sky='#efe0c8'); print('SCALE', name, w/wide)
if what == 'arms':
    X = [-28, -14, 0, 14, 28]
    for n, x in zip(('wait0', 'wait1', 'cuff2', 'cuff3', 'wait4'), X): arm(n, x)
    p = tip('cuff2', 0); iron, dark, paint = mat('iron', '#77706a'), mat('dark', '#4a4547'), mat('p', '#a8553c')      # of the Melk: a cuff torn from a hull, three blunt iron jaws
    tube('collar', [p+Vector((0, 0, .5)), p+Vector((0, 0, -.9))], 1.75, dark, 8, smooth=False); box('plate', p+Vector((0, -1.0, -2.1)), (3.9, 1.1, 2.3), iron, bevel=.12); box('odd', p+Vector((.55, -1.62, -2.0)), (1.9, .3, 1.5), paint, Matrix.Rotation(.14, 3, 'Y'), bevel=.05)
    for q in (-1, 0, 1):
        x = p.x+q*1.32; box('j1', (x, p.y-1.0, p.z-4.0), (1.0, 1.0, 2.1), iron, bevel=.1); box('band', (x, p.y-1.0, p.z-4.9), (1.16, 1.16, .4), dark); obj('j2', [(x-.5, p.y-1.5, p.z-5.0), (x+.5, p.y-1.5, p.z-5.0), (x+.5, p.y-.5, p.z-5.0), (x-.5, p.y-.5, p.z-5.0), (x-.12-q*.3, p.y-1.35, p.z-7.1), (x+.12-q*.3, p.y-1.35, p.z-7.1)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (3, 2, 1, 0)], mat('steel', '#b3aea2'))
    x = p.x+2.4; box('th', (x, p.y-1.0, p.z-2.6), (.9, .9, 1.9), iron, Matrix.Rotation(-.5, 3, 'Y'), bevel=.1); obj('th2', [(x+.3, p.y-1.4, p.z-3.2), (x+1.1, p.y-1.4, p.z-3.5), (x+1.1, p.y-.6, p.z-3.5), (x+.3, p.y-.6, p.z-3.2), (x+.4, p.y-1.1, p.z-5.2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat('steel', '#b3aea2'))
    p = tip('cuff3', 14); iv = mat('ivory', '#f0e4c8')                                                               # of the Bitaxi: long thin ceramic spars, sprung, bound at the root
    revolve('ring', p+Vector((0, 0, -.6)), [(1.2, .7), (1.5, .3), (1.25, -.5), (.9, -1.0)], iv, seg=20)
    for q, L in zip((-1.35, -.5, .4, 1.25), (6.0, 7.0, 6.8, 5.7)): tube('spar', smoothline([p+Vector((q*.45, -.3, -1.0)), p+Vector((q*1.05, -.9, -2.7)), p+Vector((q*1.25, -.9, -4.6)), p+Vector((q*.8, -.4, -L))], 6), [.36, .27, .2, .07], iv, 8)
    tube('spar', smoothline([p+Vector((.9, -.3, -.9)), p+Vector((2.5, -1.0, -2.0)), p+Vector((2.9, -1.1, -3.6)), p+Vector((2.2, -.8, -5.0))], 6), [.36, .27, .2, .07], iv, 8)
    for z in (-2.1, -3.6): tube('bind', smoothline([p+Vector((q*(1.0+.09*-z), -1.05, z+.12*math.sin(q*4))) for q in (-1.3, -.5, .4, 1.2)], 5), .09, mat('cord', '#a8553c'), 5)
    shot('arms', 3.2, .4, 78)
if what == 'work':
    for n, x in (('hold2', -12), ('guard1', 8)): arm(n, x)
    shot('work', 1, J['roots'][2][2]+9, 48)
if what == 'bare':
    her.FILL[:] = []; her.body('b', 'fight', '', 0); shot('bare', -6.63, 1.5, 126)
if what == 'boxes':
    for i, c in enumerate(['#c8452f', '#3f78a8', '#e3b13a', '#d9d3bf', '#6f8a4a']): her.crate((i*7.6-15.2, 0, 0), tuple(J['crate']), c, None)
    shot('boxes', 0, 0, 40)
if what == 'snatcher':
    # a fat winch drum with a small hull round it, and an iron hook out in front on a chain
    iron, dark, steel = mat('iron', '#77706a'), mat('dark', '#4a4547'), mat('steel', '#a9a49a'); r = random.Random(5); PAINT = ['#a8553c', '#8a8f78', '#c9b58a', '#5f7f8a', '#b98a4a', '#d6cbb2']
    revolve('drum', (0, -6.6, 0), [(8.4, 0), (8.4, 1.2), (5.6, 1.4), (5.6, 11.8), (8.4, 12), (8.4, 13.2)], iron, (0, 1, 0), 34, False)
    for i in range(9): revolve('coil', (0, -4.8+i*1.15, 0), [(6.1, -.45), (6.5, 0), (6.1, .45)], dark, (0, 1, 0), 30)
    for i in range(8): a = i*math.pi/4; box('spoke', (math.cos(a)*4.2, -6.7, math.sin(a)*4.2), (6.6, .5, 1.1), dark, Matrix.Rotation(-a, 3, 'Y'))
    revolve('hub', (0, -7.3, 0), [(2.2, 0), (2.4, .8), (1.6, 1.0)], steel, (0, 1, 0), 18, False)
    for i in range(18): a = r.uniform(-.9, 1.3); q = r.uniform(8.6, 9.3); c = r.choice(PAINT); box('plate', (math.cos(a)*q, r.uniform(-6, 5), math.sin(a)*q), (.6, r.uniform(3.5, 7), r.uniform(3, 6)), mat('p'+c, c), Matrix.Rotation(-a, 3, 'Y') @ Matrix.Rotation(r.uniform(-.2, .2), 3, 'X'), bevel=.1)
    for z in (4.6, -4.6): revolve('eng', (8.5, 0, z), [(2.0, 0), (3.6, 3), (3.9, 8), (3.4, 9.5), (4.4, 13), (3.9, 13), (3.0, 10.5)], mat('eng', '#7d7672'), (1, 0, .02*z), 20, False)
    P = [Vector((-5.6, 0, 4.4)), Vector((-12, 0, 2.2)), Vector((-18, 0, -2.2)), Vector((-22.5, 0, -7.5))]; Q = smoothline(P, 6)
    for i in range(0, len(Q)-1): d = (Q[i+1]-Q[i]).normalized(); c = (Q[i]+Q[i+1])/2; revolve('link', c, [(.45, -.75), (.8, -.75), (.8, .75), (.45, .75)] if i % 2 else [(.3, -.9), (.55, -.9), (.55, .9), (.3, .9)], dark, d, 10, False)
    h = Q[-1]; tube('hook', smoothline([h, h+Vector((-.6, 0, -3.2)), h+Vector((-.4, 0, -7.0)), h+Vector((-3.4, 0, -9.8)), h+Vector((-7.0, 0, -8.2)), h+Vector((-7.4, 0, -4.6))], 7), [1.1, 1.3, 1.6, 1.7, 1.2, .02], steel, 10); revolve('eye', h, [(.9, -.5), (1.7, -.5), (1.7, .5), (.9, .5)], iron, (0, 1, 0), 14, False)
    bpy.context.scene.camera = None; camera((-34, -150, 34), (-3.5, 0, -2.0), 74, roll=-6); render(f'{OUT}/snatcher.png', 1500, 900, sun=(-.4, -.6, .7), sky='#efe0c8')
if what == 'grinder':
    # one great saw wheel standing upright, and a small hull behind that is only there to push it
    iron, dark, steel = mat('iron', '#77706a'), mat('dark', '#4a4547'), mat('steel', '#b3aea2'); r = random.Random(9); PAINT = ['#a8553c', '#8a8f78', '#c9b58a', '#5f7f8a', '#b98a4a', '#d6cbb2']; n = 26; V, F = [], []
    for y in (-.45, .45):
        for i in range(n*2): a = i*math.pi/n+(.09 if i % 2 else 0); q = 11.6 if i % 2 else 9.7; V.append((math.cos(a)*q, y, math.sin(a)*q))
    F = [tuple(range(n*2)), tuple(range(n*2, n*4))[::-1]]+[(i, (i+1) % (2*n), (i+1) % (2*n)+2*n, i+2*n) for i in range(2*n)]; obj('saw', V, F, steel)
    for (q, y) in ((8.6, -.7), (3.4, -1.5)): revolve('disc', (0, y, 0), [(q, 0), (q, .5), (q-.6, .9)], iron, (0, 1, 0), 40, False)
    for i in range(6): a = i*math.pi/3; ball('bolt', (math.cos(a)*6.4, -.9, math.sin(a)*6.4), .5, dark, 10)
    revolve('hub', (0, -3.0, 0), [(1.4, 0), (1.9, .5), (1.9, 6), (1.4, 6.4)], dark, (0, 1, 0), 18, False)
    for y in (-2.4, 2.4): box('fork', (8.2, y, 1.4), (17.5, .9, 2.6), iron, Matrix.Rotation(-.14, 3, 'Y'), bevel=.1)
    tube('hull', [(14, 0, 2.4), (19, 0, 3.0), (25, 0, 3.8)], [3.2, 4.6, 4.2], dark, 8, smooth=False)
    for i in range(26): x = r.uniform(14.5, 24.5); a = r.uniform(2.9, 6.6); c = r.choice(PAINT); box('plate', (x, math.cos(a)*4.5, 3+math.sin(a)*4.5), (r.uniform(2.4, 4.6), r.uniform(2, 3.6), .45), mat('p'+c, c), Matrix.Rotation(a-math.pi/2, 3, 'X') @ Matrix.Rotation(r.uniform(-.25, .25), 3, 'Z'), bevel=.08)
    for z in (6.2, .6): revolve('eng', (23, 0, z), [(1.6, 0), (2.7, 2), (2.9, 6), (2.5, 7), (3.3, 9.6), (2.9, 9.6)], mat('eng', '#7d7672'), (1, 0, .12), 18, False)
    camera((-26, -120, 24), (8, 0, .5), 70, roll=-8); render(f'{OUT}/grinder.png', 1500, 900, sun=(-.4, -.6, .7), sky='#efe0c8')

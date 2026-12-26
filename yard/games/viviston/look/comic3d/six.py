# Page 6: one camera that does not move, nine frames. blender -b -P six.py -- out/six 712x978 [frames]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.makedirs(HERE+"/out", exist_ok=True)
from lib import *; import json, numpy as np, her, quay; from page1 import IV
RED, BLUE, OCHRE = '#b9695a', '#6f8ea6', '#cdab62'      # dulled by the distance
SUIT = ['#6b6f7c', '#7a6a62', '#5e6b6a', '#80788a']; GLASS = '#c8b06a'
def runner(c, az, h, ph, r, up=False, wave=False, bend=.25, out=False):
    """somebody of the boarding party, h high; ph: where in his stride; up: looks up; out: arms and legs apart, seen from above"""
    P = empty('man'); m = mat('suit', r.choice(SUIT)); g = mat('glass', GLASS); b = mat('belt', '#4a4648'); s = h/2.2; lean = bend; hip = Vector((0, 0, 1.0*s)); neck = hip+Vector((math.sin(lean)*.72*s, 0, math.cos(lean)*.72*s))
    tube('trunk', [hip, hip.lerp(neck, .55), neck], [.24*s, .34*s, .30*s], m, 10, parent=P); hd = neck+Vector((.10*s+math.sin(lean)*.2*s, 0, .24*s)); ball('helm', hd, .25*s, m, 14, parent=P)
    ball('pane', hd+(Vector((.06*s, 0, .13*s)) if up else Vector((.14*s, 0, .02*s))), .19*s, g, 12, parent=P)
    for q in (-1, 1):
        a = math.sin(ph+(0 if q > 0 else math.pi)); k = hip+Vector((math.sin(a*.8)*.5*s, q*(.14 if not out else .32)*s, -.46*s)); f = k+Vector((-.10*s-max(0, -a)*.42*s, q*(0 if not out else .2)*s, -.50*s+max(0, -a)*.22*s)); tube('leg', [hip+Vector((0, q*.13*s, 0)), k, f, f+Vector((.17*s, 0, 0))], [.17*s, .135*s, .11*s, .10*s], m, 8, parent=P)
        sh = neck+Vector((0, q*.32*s, -.06*s)); a = -a
        if out: e = sh+Vector((.10*s, q*.36*s, .02*s)); w = e+Vector((.28*s, q*.26*s, .10*s))
        elif wave and q > 0: e = sh+Vector((-.1*s, .16*s, .34*s)); w = e+Vector((-.05*s, .06*s, .40*s))
        else: e = sh+Vector((math.sin(a)*.34*s, q*.10*s, -.30*s)); w = e+Vector((.26*s, -q*.05*s, .04*s))
        tube('arm', [sh, e, w], [.12*s, .10*s, .10*s], m, 8, parent=P)
    P.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(az, 4, 'Z'); return P
START, END = Vector((-34, -178, 0)), Vector((9, -56, 0))
def party(n, r):
    t = {1: .0, 2: .10, 3: .27, 4: .43, 5: .57, 6: .69, 7: .81, 8: .92}[n]; long = {1: .05, 2: .20, 3: .22, 4: .20, 5: .17, 6: .11, 7: .09, 8: .075}[n]; k = 4 if n == 1 else 12; d = END-START; s = Vector((d.y, -d.x, 0)).normalized(); az = math.atan2(d.y, d.x)
    for i in range(k):
        q = t+long*(1-i/(k-1))+r.uniform(-.008, .008); w = (1 if i % 2 else -1)*r.uniform(1.2, 4.2)*(1.25-.45*t)+r.uniform(-1, 1)
        if n == 1: w = -8+i*5.2; q = .015+.02*(i % 2)
        runner(START+d*q+s*w, az+r.uniform(-.2, .2), 3.4, r.uniform(0, 6.28), r, up=(n == 5 and i == 6), wave=(n == 3 and i == 0), bend={1: .75, 2: .62, 3: .45}.get(n, .32))
def plate(n):
    quay.Y0, quay.X0, quay.X1 = -212, -330, 330; r = random.Random(3); sand, seam, iv = mat('sand', '#ecd6a8'), mat('seam', '#c9ab78'), mat('ivory', IV)
    box('deck', (0, -110, -1.2), (700, 206, 2.4), sand)
    for x in range(-330, 331, 30): box('seam', (x-12, -110, .02), (.6, 206, .06), seam)
    for y in range(-205, -10, 32): box('seam', (0, y, .02), (700, .6, .06), seam)
    for x in range(-150, 150, 40): tube('bollard', [(x, -9, 0), (x, -9, 3)], [1.5, 2.1], iv, 10)
    # her ramp, right of the middle, and the dark hatch it leads to
    m = mat('ramp', '#b98f62'); V = [(3, -46, .3), (17, -46, .3), (16, -4, 15.5), (4, -4, 15.5)]; obj('ramp', V+[(x, y, z-1.2) for x, y, z in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    for t in np.linspace(.04, .96, 13): a = Vector(V[0]).lerp(Vector(V[3]), t); b = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [a+Vector((0, 0, .3)), b+Vector((0, 0, .3))], .32, sand, 5)
    # what they hide behind, below; and the pile the crane takes from, far left
    S = (11.1, 31, 14.5)
    for (x, y, z, c, a) in [(-56, -190, 7.2, '#8fa0a0', 1.5), (-40, -197, 7.2, '#c9b58a', 1.62), (-84, -188, 7.2, '#b98a72', 1.55), (-55, -194, 21.8, '#a5a58a', 1.57)]: quay.box_((x, y, z), S, c, a)
    pile = [(-86, -44, 7.2, RED), (-98, -44, 7.2, BLUE), (-110, -45, 7.2, OCHRE), (-98, -44, 21.8, OCHRE), (-110, -44, 21.8, RED)]
    for i, (x, y, z, c) in enumerate(pile):
        if n >= 3 and i == 0: continue
        quay.box_((x, y, z), S, c, 0)
    her.BOXCOL.update({'work1': OCHRE, 'work3': RED, 'work4': RED, 'work5': RED}); her.CR[:] = [RED, BLUE, OCHRE, '#c9c4b0', '#8d9a78', RED, BLUE, '#c9c4b0', OCHRE]
    H = her.body('b', 'fight', f'x_work{n},x_rest0,x_rest1,x_rest4', 9, quay.K); H.matrix_world = Matrix.Translation((0, 26, 19)) @ Matrix.Scale(quay.K, 4)
CAM = dict(at=(-14, -290, 66), to=(-14, -120, 20.5), lens=48)
def frame(n):
    clear(); MATS.clear(); r = random.Random(20+n)
    if n < 9: plate(n); party(n, r); camera(CAM['at'], CAM['to'], CAM['lens']); return (-.55, -.35, .75)
    # straight down, from where the hand is: twelve who look up, and only its shadow
    box('deck', (0, 0, -1), (400, 400, 2), mat('sand', '#ecd6a8'))
    for x in range(-200, 200, 30): box('seam', (x+9, 0, .02), (.5, 400, .06), mat('seam', '#c9ab78')); box('seam', (0, x+4, .02), (400, .5, .06), mat('seam', '#c9ab78'))
    V = [(4, 19, .3), (17, 19, .3), (17, 60, 14), (4, 60, 14)]; obj('ramp', V, [(0, 1, 2, 3)], mat('ramp', '#b98f62'))
    for t in np.linspace(.02, .98, 12): a = Vector(V[0]).lerp(Vector(V[3]), t); b = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [a, b], .3, mat('sand', '#ecd6a8'), 5)
    P = [(-9.5, 5), (-3, 9), (4, 7), (9.5, 10.5), (-7, -1.5), (0, .5), (6.5, 0), (-10.5, -8), (-3.5, -7), (3.5, -8), (10, -6.5), (0, -14)]
    for i, (x, y) in enumerate(P): runner(Vector((x+r.uniform(-.7, .7), y+r.uniform(-.7, .7), 0)), math.pi/2+r.uniform(-.9, .9), 3.4, r.uniform(0, 6), r, up=True, bend=-.12, out=True)
    S = np.load(f'{HERE}/mesh/six-arms.npz'); v, f = S['shadow_v'], S['shadow_f']; o = her.mesh('hand', v, f, [mat('h', '#6d7a94')], None, None, False); o.location = (0, 0, 60)
    camera((0, 1.5, 50), (0, 1.5001, 0), 50, ortho=52); return (0, 0, 1)
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x'))
    for n in (map(int, a[2].split(',')) if len(a) > 2 else range(1, 10)): sun = frame(n); render(f'{a[0]}-{n}.png', w, h, sun=sun, sky='#a9d6cf')

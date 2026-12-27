# Page 6 with the ship in segments: one huge picture and a strip of four, turned over at the end so that they run to the right. blender -b -P six_d.py -- out/name N WxH ['camera']
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import json, numpy as np, her, quay, six; from page1 import IV
her.ARMS_AT = .56; K6 = 3.9; ORG = Vector((0, 44, 30))
def plate(arms, pile=3, slit=False):
    sand, seam, iv = mat('sand', '#ecd6a8'), mat('seam', '#c9ab78'), mat('ivory', IV)
    box_('deck', (0, -162, -1.6), (900, 302, 3.2), sand)
    for x in range(-440, 441, 32): box_('seam', (x, -162, .02), (.5, 302, .06), seam)
    for y in range(-300, -14, 32): box_('seam', (0, y, .02), (900, .5, .06), seam)
    for x in range(-300, 220, 44): tube('bollard', [(x, -14, 0), (x, -14, 3)], [1.4, 2.0], iv, 10)
    m = mat('ramp', '#b98f62'); V = [(-101, -60, .3), (-87, -60, .3), (-88, -2, 24), (-100, -2, 24)]; obj('ramp', V+[(x, y, z-1.3) for x, y, z in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    for t in np.linspace(.03, .97, 16): a = Vector(V[0]).lerp(Vector(V[3]), t); b = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [a+Vector((0, 0, .3)), b+Vector((0, 0, .3))], .3, sand, 5)
    her.CR[:] = ['#b9695a', '#6f8ea6', '#cdab62', '#c9c4b0', '#8d9a78', '#b9695a', '#6f8ea6', '#c9c4b0', '#cdab62']
    import ship_d; H = ship_d.ship(doors='last', arms=arms, boxes=[(4, 0, 0), (3, 1, 1), (4, 1, 1), (3, 0, 0)], scale=K6, asleep='slit' if slit else True, arms_at=.62); H.matrix_world = Matrix.Translation(ORG) @ Matrix.Scale(K6, 4)
    S = (13.2, 30.2, 12.3); z = S[2]/2                              # the containers on the quay: what they hide behind, and the stack the crane works at
    for (x, y, lv, c, a) in [(101, -143, 0, '#a5a58a', .06), (115, -141, 0, '#8fa0a0', -.04), (88, -152, 0, '#c9b58a', .24)]: quay.box_((x, y, z+lv*S[2]), S, c, a+math.pi/2)
    for (x, y, lv, c) in [(-54, -28, 0, '#6f8ea6'), (-54, -42.5, 0, '#cdab62'), (-54, -28, 1, '#b9695a')][:pile]: quay.box_((x, y, z+lv*S[2]), S, c, 0)
box_ = box
START, END = Vector((84, -124, 0)), Vector((-104, -62, 0))
def party(t, long, seed, h=2.5, wide=1., n=12):
    r = random.Random(seed); d = END-START; s = Vector((d.y, -d.x, 0)).normalized(); az = math.atan2(d.y, d.x)
    for i in range(n): q = t+long*(1-i/(n-1))+r.uniform(-.006, .006); w = (1 if i % 2 else -1)*r.uniform(.8, 3.4)*wide+r.uniform(-.8, .8); six.runner(START+d*q+s*w, az+r.uniform(-.25, .25), h, r.uniform(0, 6.28), r, bend=.42)
STRIP = ((-31, -150, 42), 115.4, -13.4, 31.5, 0)
CAM = {1: ((106, -184, 44), 113, -12.0, 30, -8), 2: STRIP, 3: STRIP, 4: STRIP, 5: STRIP, 9: STRIP}
def look(at, az, pitch, lens, roll):
    a, p = math.radians(az), math.radians(pitch); camera(at, Vector(at)+Vector((math.cos(a)*math.cos(p), math.sin(a)*math.cos(p), math.sin(p))), lens, roll=roll)
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; n = int(a[1]); w, h = map(int, a[2].split('x')); clear(); MATS.clear()
    if n == 1: plate(['fold0', 'fold1', 'stand2', 'load3', 'stand4'], slit=True); party(.075, .14, 5, h=2.7)
    if n == 2: plate(['sixA', 'stand2', 'stand4']); party(.62, .12, 6, h=3.5, wide=1.7)
    if n == 3: plate(['sixB', 'stand2', 'stand4']); party(.70, .13, 7, h=3.5, wide=1.7)
    if n == 4: plate(['sixC', 'stand2', 'stand4']); party(.80, .13, 8, h=3.5, wide=1.7)
    if n == 5:
        plate(['stand2', 'stand4']); r = random.Random(9); S = np.load(f'{HERE}/mesh/six-arms.npz'); v, f = S['shadow_v'].copy(), S['shadow_f']; v[:, 2] = .07; o = her.mesh('hand', v, f, [mat('shade', '#9c8fae')], None, None, False); o.matrix_world = Matrix.Translation((-68, -84, 0)) @ Matrix.Rotation(math.radians(192), 4, 'Z') @ Matrix.Scale(1.16, 4)
        for i in range(12): x, y = -80+(i % 4)*6.6+r.uniform(-.9, .9)+(i//4)*1.2, -96+(i//4)*8.6+r.uniform(-.9, .9); six.runner(Vector((x, y, 0)), r.uniform(0, 6.28), 3.5, r.uniform(0, .5), r, up=True, wave=(i % 5 == 0), bend=-.10)
    c = eval(a[3]) if len(a) > 3 else CAM[n]; look(*c); render(f'{a[0]}.png', w, h, sun=(.55, -.35, .75), sky='#a9d6cf')
    import subprocess; subprocess.run(['/opt/homebrew/bin/magick', f'{a[0]}.png', '-flop', f'{a[0]}.png'])

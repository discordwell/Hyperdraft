# Page 6 as one huge picture and a strip of four. She is taken half as large again here, and the picture is turned over at the end, so that they run to the right. blender -b -P six_b.py -- out/name N WxH ['camera']
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import json, numpy as np, her, quay, six; from page1 import IV
her.ARMS_AT = .56; K6 = 3.9; ORG = Vector((0, 34, 30))
def plate(arms, box=None, state='opendock', pile=3):
    r = random.Random(3); sand, seam, iv = mat('sand', '#ecd6a8'), mat('seam', '#c9ab78'), mat('ivory', IV)
    box_('deck', (0, -160, -1.6), (900, 306, 3.2), sand)
    for x in range(-440, 441, 32): box_('seam', (x, -160, .02), (.5, 306, .06), seam)
    for y in range(-300, -10, 32): box_('seam', (0, y, .02), (900, .5, .06), seam)
    for x in range(-300, 220, 44): tube('bollard', [(x, -10, 0), (x, -10, 3)], [1.4, 2.0], iv, 10)
    m = mat('ramp', '#b98f62'); V = [(-113, -58, .3), (-99, -58, .3), (-100, -6, 21), (-112, -6, 21)]; obj('ramp', V+[(x, y, z-1.3) for x, y, z in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    for t in np.linspace(.03, .97, 16): a = Vector(V[0]).lerp(Vector(V[3]), t); b = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [a+Vector((0, 0, .3)), b+Vector((0, 0, .3))], .3, sand, 5)
    her.EYE_SHUT = True; her.CR[:] = ['#b9695a', '#6f8ea6', '#cdab62', '#c9c4b0', '#8d9a78', '#b9695a', '#6f8ea6', '#c9c4b0', '#cdab62']; her.BOXCOL.update({n: '#b9695a' for n in ('six2', 'six3', 'six4')})
    H = her.body('b', state, arms, 9, K6); H.matrix_world = Matrix.Translation(ORG) @ Matrix.Scale(K6, 4)
    S = (5.45*K6*.62, 12.5*K6*.62, 5.1*K6*.62); z = S[2]/2          # the containers on the quay: what they hide behind, and the stack the crane works at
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
    if n == 1: plate('foldo0,foldo1,stand2,quay3,stand4'); party(.075, .14, 5, h=2.7)
    if n == 2: plate('x_six2,stand2,stand4', pile=2); quay.box_((-54, -28, 18.6), (13.2, 30.2, 12.3), '#b9695a', 0); party(.62, .12, 6, h=3.5, wide=1.7)
    if n == 3: plate('x_six3,stand2,stand4'); party(.70, .13, 7, h=3.5, wide=1.7)
    if n == 4: plate('x_six4,stand2,stand4'); party(.80, .13, 8, h=3.5, wide=1.7)
    if n == 9: her.EYE_SHUT = True; q = her.body('b', 'opendock', 'x_six4', 9, K6); q.matrix_world = Matrix.Translation(ORG) @ Matrix.Scale(K6, 4); [setattr(o, 'hide_render', True) for o in bpy.data.objects if not o.name.startswith('arm')]
    if n == 5:
        plate('stand2,stand4'); r = random.Random(9); S = np.load(f'{HERE}/mesh/six-arms.npz'); v, f = S['shadow_v'].copy(), S['shadow_f']; v[:, 2] = .07; o = her.mesh('hand', v, f, [mat('shade', '#9c8fae')], None, None, False); o.matrix_world = Matrix.Translation((-84, -69, 0)) @ Matrix.Rotation(math.radians(192), 4, 'Z') @ Matrix.Scale(1.16, 4)
        for i in range(12): x, y = -95+(i % 4)*6.6+r.uniform(-.9, .9)+(i//4)*1.2, -83+(i//4)*8.6+r.uniform(-.9, .9); six.runner(Vector((x, y, 0)), r.uniform(0, 6.28), 3.5, r.uniform(0, .5), r, up=True, wave=(i % 5 == 0), bend=-.10)
    c = eval(a[3]) if len(a) > 3 else CAM[n]; look(*c); render(f'{a[0]}.png', w, h, sun=(.55, -.35, .75), sky='#a9d6cf')
    import subprocess; subprocess.run(['/opt/homebrew/bin/magick', f'{a[0]}.png', '-flop', f'{a[0]}.png'])

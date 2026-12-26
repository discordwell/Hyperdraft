# 8.1: the hand has just come down. From the quay's floor, low, behind the ramp. blender -b -P eight.py -- out.png WxH
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import numpy as np, her, quay, six; from page1 import IV
a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); r = random.Random(4); sand, seam, side = mat('sand', '#ecd6a8'), mat('seam', '#c9ab78'), mat('side', '#b99c6c'); hide = mat('slate', '#6d7a94')
S = np.load(f'{HERE}/mesh/six-arms.npz'); v, f = S['slam_v'], S['slam_f']; her.mesh('hand', v, f, [hide], None, None, False)
# plates of the quay: those at its edge have jumped
for i in range(-9, 10):
    for j in range(-6, 9):
        x, y = i*7.0, j*7.0; d = math.hypot(x*.74, (y+1)*(.86 if y < 0 else 1.05)); lift, tilt = 0, None
        if 13.6 < d < 22: q = (22-d)/8.4*(.55 if y < -8 and abs(x) < 15 else 1); lift = q*r.uniform(.5, 1.6); u = Vector((x, y, 0)).normalized(); tilt = Matrix.Rotation(-.34*q*r.uniform(.5, 1.2), 3, Vector((-u.y, u.x, 0))) @ Matrix.Rotation(r.uniform(-.05, .05)*q, 3, 'Z')
        elif d <= 13.6: lift = -1.3
        box('plate', (x, y, -.35+lift), (6.86, 6.86, .7), sand, tilt, bevel=.06); 
box('under', (0, 6, -2.4), (160, 120, 2), side)
for (x, y, z, s) in [(-15.5, -9, 4.8, .8), (17, -8, 6.0, .6), (12.5, -13, 3.2, .45), (-20, -4, 7.4, .5), (21, 3, 5.4, .7), (-11, -13.5, 2.4, .4), (8, -15, 5.6, .35)]: box('bit', (x, y, z), (2.2*s, 1.6*s, .5*s), sand, Euler((r.uniform(0, 3), r.uniform(0, 3), 0)).to_matrix(), bevel=.05)
P = quay.box_((-31, 13, 8.2), (11.5, 26, 11), '#6f8ea6', .35)      # the blue container rocks on one edge
P_ = [o for o in bpy.data.objects if o.name.startswith('box')]
V = [(21, 4, .3), (33, 7, .3), (30, 34, 16), (18, 31, 16)]; obj('ramp', V+[(x, y, z-.9) for x, y, z in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mat('ramp', '#b98f62'))
for t in np.linspace(.03, .97, 15): c = Vector(V[0]).lerp(Vector(V[3]), t); e = Vector(V[1]).lerp(Vector(V[2]), t); tube('cleat', [c+Vector((0, 0, .25)), e+Vector((0, 0, .25))], .24, sand, 5)
# one who was thrown clear, bottom right, on his back
M = six.runner(Vector((0, 0, 0)), 0, 2.9, 1.2, r, up=True, bend=-.1, out=True); M.matrix_world = Matrix.Translation((12.6, -19.5, 1.3)) @ Matrix.Rotation(math.radians(-28), 4, 'Z') @ Matrix.Rotation(-1.42, 4, 'Y')
import ship_d; H = ship_d.ship(doors='last', arms=['stand2'], boxes=[(4, 0, 0), (3, 1, 1), (3, 0, 0)], scale=3.9, asleep=True, arms_at=.62); H.matrix_world = Matrix.Translation((119, 92, 29)) @ Matrix.Scale(3.9, 4); cam = eval(a[2]) if len(a) > 2 else ((3.5, -41, 7.2), (0, 0, 7.4), 27, 0); camera(cam[0], cam[1], cam[2], roll=cam[3]); render(a[0], w, h, sun=(-.65, -.45, .6), sky='#a9d6cf')

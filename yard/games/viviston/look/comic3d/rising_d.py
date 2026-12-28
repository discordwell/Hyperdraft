# 8.3: she goes up. Three quarters from below and behind, climbing to the upper right, the blue container in one hand, her ramp torn off, the mooring lines whipping. blender -b -P rising.py -- out.png WxH
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import her
a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); import ship_d; her.CR[0] = '#3f78a8'
P = ship_d.ship(doors='two', arms=['fold0', 'fold1', 'stand2', 'low3', 'fold4'], boxes=[(2, 0, 0), (2, 1, 1), (3, 0, 1), (3, 1, 0), (2, 0, 1)]); P.rotation_euler = Euler((math.radians(6), math.radians(-36), math.radians(4)), 'XYZ')
M = P.rotation_euler.to_matrix(); at = lambda x, y, z: M @ Vector((x, y, z)); rope = mat('rope', '#c9ab78'); r = random.Random(2)
for (x, y, z, L, k) in [(18, -7, -8.5, 26, 1), (-6, -8, -8.6, 30, -1), (-33, -5, -4, 24, 1)]:
    p = at(x, y, z); pts = [p]
    for i in range(1, 9): t = i/8; pts.append(p+Vector((-L*.55*t+3.5*math.sin(t*6+k)*t, -3*t+2.5*math.cos(t*5)*t, -L*t+k*2.4*math.sin(t*7)*t)))
    tube('line', smoothline(pts, 5), .22, rope, 6)
o = Vector((2, -14, -38)); R = Euler((math.radians(38), math.radians(-28), math.radians(20)), 'XYZ').to_matrix(); m = mat('ramp', '#b98f62'); V = [o+R @ Vector(q) for q in ((-9, -2.6, 0), (-9, 2.6, 0), (9, 2.6, 0), (9, -2.6, 0))]; N = R @ Vector((0, 0, -.6)); obj('ramp', V+[v+N for v in V], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
for i in range(13): x = -8.4+i*1.4; tube('cleat', [o+R @ Vector((x, -2.6, .12)), o+R @ Vector((x, 2.6, .12))], .16, mat('sand', '#ecd6a8'), 5)
camera((-120, -165, -84), (-8.5, -4, -6), 84); render(a[0], w, h, sun=(-.5, -.6, .3), sky='#cfe0d6')

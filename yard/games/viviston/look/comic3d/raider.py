# The Raider: a fork. Two thick prongs, a short hull plated with pieces of ships it has broken, four engines much too large for it. blender -b -P raider.py -- out.png WxH
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *
IRON, DARK = '#6d6660', '#4a4547'; PAINT = ['#a8553c', '#8a8f78', '#c9b58a', '#5f7f8a', '#b98a4a', '#7a6a62', '#d6cbb2', '#56705e']
def wedge(a, b, wa, ha, wb, hb, m, chisel=0., **k):
    """a beam from a to b along x, tapering; the far end cut to an edge"""
    V = []; 
    for (c, w, h, e) in ((a, wa, ha, 0), (b, wb, hb, chisel)): x, y, z = c; V += [(x-(e if False else 0), y-w, z-h), (x, y+w, z-h), (x+e, y+w, z+h), (x+e, y-w, z+h)]
    return obj('beam', V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, **k)
def raider(seed=8):
    r = random.Random(seed); P = empty('raider'); iron, dark = mat('iron', IRON), mat('dark', DARK)
    # the fork: two prongs above one another, as thick as houses, their points cut to a chisel and bent towards each other
    for s in (1, -1):
        wedge((6, 0, s*4.4), (24, 0, s*5.4), 3.2, 2.7, 2.5, 2.3, iron, parent=P); wedge((23.5, 0, s*5.4), (38, 0, s*3.3), 2.5, 2.35, 1.1, .75, mat('steel', '#a9a49a'), parent=P)
        for x in (10, 15.5, 21): box('band', (x, 0, s*(4.4+(x-6)*.055)), (1.1, 6.9, 5.9-.03*x), dark, parent=P)
        for n in range(7): box('notch', (25.5+n*1.15, -2.35+n*.10, s*(5.0-n*.15)), (.28, .5, 2.0-.12*n), dark, parent=P)          # a notch for every kill
    # the root of the fork and the short hull
    tube('hull', [(8.5, 0, 0), (3, 0, 0), (-8, 0, 0), (-15, 0, 0)], [5.0, 7.0, 7.4, 6.4], dark, 8, smooth=False, parent=P)
    for i in range(46):
        x = r.uniform(-13.5, 5.5); a = r.uniform(-.2, 3.4)+math.pi; q = 7.05; c = r.choice(PAINT); box('plate', (x, math.cos(a)*q, math.sin(a)*q), (r.uniform(3.2, 7.0), r.uniform(2.6, 5.0), .55), mat('p'+c, c), Matrix.Rotation(a-math.pi/2, 3, 'X') @ Matrix.Rotation(r.uniform(-.22, .22), 3, 'Z'), bevel=.12, parent=P)
    for i in range(20):
        x = r.uniform(-13, 5); a = r.uniform(.1, 3.0); c = r.choice(PAINT); box('plate', (x, math.cos(a)*7.05, math.sin(a)*7.05), (r.uniform(3.2, 7.0), r.uniform(2.6, 5.0), .55), mat('p'+c, c), Matrix.Rotation(a-math.pi/2, 3, 'X') @ Matrix.Rotation(r.uniform(-.22, .22), 3, 'Z'), bevel=.12, parent=P)
    for (y, z) in ((-5.4, 5.6), (-5.4, -5.6), (5.4, 5.6), (5.4, -5.6)):
        revolve('eng', (-11, y, z), [(2.4, 4), (3.6, 1), (4.3, -4), (4.6, -10), (4.1, -11.5), (4.9, -14.5), (4.4, -14.5), (3.4, -12)], mat('eng', '#7d7672'), (1, 0, 0), 20, False, parent=P); revolve('ring', (-11, y, z), [(4.75, -4.6), (4.95, -4.6), (4.95, -6.2), (4.75, -6.2)], dark, (1, 0, 0), 20, False, parent=P)
        tube('strut', [(-9, y*.5, z*.5), (-12, y*.9, z*.9)], 1.5, dark, 6, parent=P)
    return P
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); P = raider(); P.rotation_euler = Euler((math.radians(-8), 0, math.radians(180+24)), 'XYZ')
    camera((-7, -130, 22), (-8, 0, .5), 58, roll=-12); render(a[0], w, h, sun=(-.4, -.6, .7), sky='#efe0c8')

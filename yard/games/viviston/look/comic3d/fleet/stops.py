# Four of the seven kinds of stop on the chart, as clay; the other three are laid out of what is painted. HER=... blender -b -P stops.py -- OUTDIR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import bitaxi, crossing
def jail():
    """a squat hull with one window in it, barred, and a light behind that"""
    m = iron(); bev(slab('hull', [(-34, -9), (26, -11), (38, -4), (38, 5), (30, 11), (-34, 10)], -11, 11, m), .8, 2); box('frame', (4, 11.4, 0), (18, 1.6, 15), dark(), bevel=.3); box('light', (4, 12.0, 0), (14.6, 1.0, 11.6), mat('lit', '#f2c65a')); [box('bar', (-1.4+i*3.6, 12.9, 0), (1.15, 1.0, 12.4), dark()) for i in range(4)]
    patch([bpy.data.objects['hull']], 9, (5, 9), 4, PAINT, where=lambda p, n: abs(p.x-4) > 13, thick=.8, turn=.2); [bell((-34, y, z), 4.4, 13) for y in (-5, 5) for z in (-4.6, 4.8)]
def harbour():
    """a mast, three rings round it for whoever comes by, cabins, and somebody's washing"""
    w = mat('wood', '#b98f63'); tube('mast', [(0, 0, -34), (0, 0, 40)], [1.7, 1.0], w, 10); [tube('stay', [(0, 0, 38), (x, y, -4)], .3, w, 5) for x, y in ((20, 3), (-20, 3))]
    for z, R, t, c in ((-18, 15, .06, '#d8b9a4'), (-3, 24, -.05, '#e9dcc0'), (15, 12, .08, '#8fa3ad')):
        tube('ring', [(R*math.cos(a), R*math.sin(a), z+t*R*math.cos(a)) for a in [2*math.pi*i/48 for i in range(49)]], 1.9, mat('r'+c, c), 10); [tube('spoke', [(0, 0, z), (R*math.cos(a), R*math.sin(a), z+t*R*math.cos(a))], .55, w, 6) for a in (0, 2.1, 4.2)]
        for i in range(3): a = -2.3+i*.75; bitaxi.pod(Vector((R*math.cos(a), R*math.sin(a), z+3.6)), 2.2)
    bitaxi.washing((0, -1, 30), (22, -4, -1), 4, 2.6); bitaxi.washing((-1, -2, 13), (-23, -4, -1), 5, 2.2); ball('top', (0, 0, 41.5), 1.8, mat('red', '#c65a48'), 14); tube('pier', [(24, -3, -4), (37, -5, -5)], 1.1, w, 8); tube('pier', [(-15, -2, -18), (-30, -4, -20)], 1.1, w, 8)
def dish():
    """a big bowl for listening, leaning on its post as if it slept"""
    c = mat('cream', '#e7dcc4'); w = mat('wood', '#8f8377'); up = Vector((-.62, -.55, .56)).normalized(); C = Vector((-4, 0, 8)); revolve('bowl', C, [(.5, -7), (9, -5.6), (17, -1.6), (22, 4), (21.4, 4.6), (16, -.4), (8.6, -4.4), (.4, -5.8)], c, up, 44)
    tip = C+up*17; q = up.orthogonal().normalized(); [tube('leg', [C+up*1.5+(q*math.cos(a)+up.cross(q)*math.sin(a))*17, tip], .5, w, 6) for a in (0, 2.1, 4.2)]; ball('ear', tuple(tip), 2.0, mat('red', '#c65a48'), 16)
    tube('post', [C-up*6, C-up*9+Vector((2, 1, -8)), Vector((9, 4, -34))], [2.6, 2.2, 2.6], w, 10); box('hut', (12, 3, -30), (12, 9, 9), mat('rose', '#d09a86'), bevel=.4); box('door', (10, -2, -31), (3, .6, 5), dark()); box('foot', (9, 4, -36), (26, 12, 2.4), w, bevel=.3); tube('wire', [Vector((16, 3, -26)), tip+Vector((3, 0, -4))], .22, w, 5)
def lee():
    """an old broken hull like a roof, ribs and all, and she under it, shut, small"""
    r = random.Random(3); old, rib = mat('old', '#6f6a72'), mat('rib', '#4d4a55'); n = 26
    for i in range(9):                                                                                       # plates of a shell that is open below and in front
        x0 = -62+i*14; R0, R1 = (34*math.sqrt(max(.12, 1-((x+4)/78)**2)) for x in (x0, x0+13.2)); a0, a1 = math.radians(r.uniform(4, 24)), math.radians(r.uniform(150, 196)); P = [Vector((x, R*math.cos(a)*.9, R*math.sin(a))) for x, R in ((x0, R0), (x0+13.2, R1)) for a in [a0+(a1-a0)*k/n for k in range(n+1)]]
        F = [(k, k+1, n+2+k, n+1+k) for k in range(n)]; o = obj('shell', P, F, old if i % 3 else mat('old2', '#8a7a72')); sol = o.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 1.6; tube('rib', [Vector((x0, R0*math.cos(a)*.86, R0*math.sin(a)*.96)) for a in [a0*.4+(a1+.2-a0*.4)*k/20 for k in range(21)]], 1.1, rib, 7)
    tube('keel', [(-66, 0, 30), (0, 0, 33), (60, 0, 27)], 1.6, rib, 8); BANK = crossing.BANK
def lee_all(out):
    crossing.bake('her', crossing.hers); clear(); MATS.clear(); lee(); crossing.stand('her', (4, -14, -4), .62, 180+0)
if __name__ == '__main__':
    out = sys.argv[sys.argv.index('--')+1]; V = {'jail': dict(yaw=0, tip=-4, up=6), 'harbour': dict(yaw=180, tip=-4, up=14), 'dish': dict(yaw=180, tip=0, up=6)}
    for f in (jail, harbour, dish): clear(); MATS.clear(); f(); view(w=1200, h=900, **V[f.__name__]); shoot(f'{out}/stop_{f.__name__}.png', 1200, 900)
    lee_all(out); view(yaw=180, tip=0, up=5, w=1200, h=900); shoot(f'{out}/stop_lee.png', 1200, 900)

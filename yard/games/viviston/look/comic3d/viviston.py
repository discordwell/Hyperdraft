# Freeport Viviston, whole, from the side, hanging in space: grown bowls in layers, towers of discs, roots, and forty mirrors in eight rows of five. blender -b -P viviston.py -- city/clay.png 1600x900 -> also city/lights.json
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import page1
from bpy_extras.object_utils import world_to_camera_view as wcv
CREAM, ROSE, GREEN, SILVER = '#f3e6cb', '#e0a79c', '#7fa069', '#c9ced2'
BOWLS = [(0, 0, 0, 45, 21), (-7, 12, 15, 25, 10), (21, 9, 12, 19, 8), (3, 15, 25, 15, 6.5), (-57, -2, 5, 20, 10), (-74, 6, -7, 11, 6), (57, -2, -3, 21, 11), (75, 5, 8, 11, 6), (-31, -8, -20, 15, 7.5), (27, -6, -24, 17, 8.5), (-2, -4, -32, 11, 6), (52, 2, -21, 9, 5), (-56, 2, -16, 9, 5)]
def bowl(x, y, z, R, d, r):
    c = Vector((x, y, z)); up = (r.uniform(-.04, .04), -.05, 1); revolve('bowl', c, [(R*.05, -d), (R*.30, -d*.90), (R*.60, -d*.62), (R*.84, -d*.30), (R*.97, -d*.07)], mat('rose', ROSE) if R < 30 else mat('cream', CREAM), up, 64); revolve('rim', c, [(R*.965, -d*.09), (R*1.0, -d*.03), (R*1.0, d*.045), (R*.94, d*.06)], mat('cream', CREAM), up, 64)
    for i in range(int(R*.42)):                              # roots from the round underside
        a, q = r.uniform(0, 6.28), R*r.uniform(.15, .8); p = c+Vector((math.cos(a)*q, math.sin(a)*q*.8, -d*(1-(q/R)**2)*.95)); L = r.uniform(.25, .75)*d+2; tube('root', smoothline([p+Vector((0, 0, 1)), p+Vector((r.uniform(-1, 1), 0, -L*.5)), p+Vector((r.uniform(-2.2, 2.2), 0, -L))], 4), [.62, .4, .06], mat('cream', CREAM), 6)
def tower(x, y, z, n, w, r):
    t = 0
    for i in range(n): h = r.uniform(1.7, 2.5); R = w*(1-.55*i/n)*r.uniform(.8, 1.12); c = r.choice([CREAM, CREAM, ROSE, GREEN]); t += h; revolve('disc', (x, y, z+t), [(R*.35, -.7), (R*.9, -.25), (R, .05), (R*.92, .3)], mat('d'+c, c), seg=26)
    tube('core', [(x, y, z-1), (x, y, z+t)], [w*.30, w*.16], mat('cream', CREAM), 10); return z+t
def build():
    r = random.Random(6)
    for (a, b) in [(0, 1), (0, 2), (1, 3), (0, 4), (4, 5), (0, 6), (6, 7), (0, 8), (0, 9), (8, 10), (9, 10), (6, 11), (4, 12), (8, 12), (9, 11)]:      # what holds them together
        A, B = Vector(BOWLS[a][:3]), Vector(BOWLS[b][:3]); A = A+Vector((0, 0, -BOWLS[a][4]*.45)); B = B+Vector((0, 0, -BOWLS[b][4]*.55)); m = (A+B)/2+Vector((0, 0, -4)); tube('arm', smoothline([A, m, B], 7), [5.2, 2.6, 3.4], mat('cream', CREAM), 14)
    for b in BOWLS: bowl(*b, r)
    for (i, n) in ((1, 5), (2, 4), (3, 3), (4, 5), (5, 2), (6, 5), (7, 2), (8, 2), (9, 3), (10, 1), (11, 1), (12, 1), (0, 7)):
        x, y, z, R, d = BOWLS[i]
        for k in range(n):
            a = r.uniform(0, 6.28); q = R*r.uniform(.25, .78) if i else R*r.uniform(.72, .9); a = a if i else (r.uniform(.15, .85) if k % 2 else r.uniform(2.3, 3.0)); tower(x+math.cos(a)*q, y+math.sin(a)*q*.8, z+d*.04, r.randrange(3, 7) if i else r.randrange(2, 4), r.uniform(2.2, 3.8), r)
        for k in range(int(R*.30)): a, q = r.uniform(0, 6.28), R*r.uniform(.3, .85); page1.tree(Vector((x+math.cos(a)*q, y+math.sin(a)*q*.8, z)), r.uniform(3.5, 6.5), r)
    tower(3, 15, 26, 9, 5.2, r)
    # the mirrors: eight rows of five, from the top to the bottom, each row at a height of its own; six are larger: the harbour's (first), the top's, and the ends of the longest arms
    ROWS = [(51.5, [-24, -10, 3, 17, 31]), (43, [-43, -17, 10, 25, 47]), (35, [-60, -31, -3, 37, 63]), (27.5, [-70, -48, -20, 30, 55]), (19.5, [-81, -38, 14, 44, 76]), (10.5, [-65, -29, 3, 36, 88]), (-8.5, [-87, -45, -13, 40, 70]), (-19, [-68, -38, 23, 36, 60])]
    GREAT = {(5, 2): 'harbour', (0, 2): 'top', (4, 0): 'end', (5, 4): 'end', (6, 0): 'end', (2, 4): 'end'}; out = []
    for i, (z, xs) in enumerate(ROWS):
        for k, x in enumerate(xs):
            zz = z+[.6, -.5, .3, -.6, .4][(i+k) % 5]; big = (i, k) in GREAT; R = 3.5 if big else 2.35
            near = [b for b in BOWLS if b[2] < zz-3 and abs(b[0]-x) < b[3]*.86]; best = max(near, key=lambda b: b[2]) if near else min(BOWLS, key=lambda b: max(0, abs(b[0]-x)-b[3])+abs(b[2]-zz)*.8)
            bx = max(best[0]-best[3]*.90, min(best[0]+best[3]*.90, x)); side = math.sqrt(max(0, 1-((bx-best[0])/best[3])**2)); by = best[1]-best[3]*side*.62; foot = Vector((bx, by, best[2]+.5)); y = by-1.0
            if best[2] > zz-3 or not near: by = best[1]-best[3]*side*.93; foot = Vector((bx, by, best[2]+.3)); y = by-3.5
            zz = (zz-(y*.141))/.99; top = Vector((x, y, zz))
            P = [Vector((x, y, foot.z)), top] if near else [foot, foot.lerp(top, .5)+Vector(((x-bx)*.30, -1.5, -abs(x-bx)*.16-(2.5 if zz < foot.z else 0))), top]; tube('stalk', smoothline(P, 8), .34, mat('stalk', '#8a7f76'), 6)
            revolve('mirror', top, [(R*.2, -.5), (R, -.28), (R*1.04, .05), (R*.9, .22)], mat('silver', SILVER), (.05, -.62, 1), 28); out.append((top+Vector((0, 0, .1)), GREAT.get((i, k)), i))
    return out
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); L = build(); cam = camera((0, -300, 48), (0, 0, 5.5), 50, ortho=192); bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = w, h; bpy.context.view_layer.update()
    pts = []
    for p, g, i in L: q = wcv(bpy.context.scene, cam, p); pts.append({'x': round(q.x*w, 1), 'y': round((1-q.y)*h, 1), 'row': i, **({'great': g} if g else {})})
    for i in range(8): ys = [p['y'] for p in pts if p['row'] == i]; print('ROW', i, min(ys), max(ys))
    pts.sort(key=lambda p: (p.get('great') != 'harbour',)); json.dump({'size': [w, h], 'lights': pts}, open(f'{HERE}/city/lights.json', 'w')); render(a[0], w, h, sun=(-.6, -.5, .7), sky='#efe0c8')

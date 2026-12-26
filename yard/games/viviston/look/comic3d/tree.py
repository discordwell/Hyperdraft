# The station's living-looking frame: one stem that divides into boughs, a woven cup in the crook for the wood, long spars. -> mesh/tree.npz, tree.json
import json, random; from sdf import *; HERE = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
r = random.Random(11)
STEM = spline([(-128, 30, -950), (-168, 20, -620), (-158, 6, -360), (-128, 0, -150), (-110, 0, -40)], 8)
BOUGH = {'l': [(-122, 0, -110), (-196, 10, 10), (-262, 30, 160), (-282, 44, 320), (-250, 60, 470), (-205, 66, 560)], 'r': [(-118, 0, -110), (-36, -34, 10), (48, -40, 130), (104, -20, 290), (104, 4, 450), (66, 20, 590), (30, 26, 660)], 'b': [(-118, 0, -110), (-104, 110, 40), (-70, 168, 210), (-86, 200, 380), (-120, 210, 500)]}
F = Field((-420, -160, -950), (220, 300, 700), 3.6)
F.tube(STEM, np.interp(np.linspace(0, 1, len(STEM)), [0, .5, 1], [34, 25, 19]), 14)
for k, P in BOUGH.items(): P = spline(P, 8); F.tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .12, .5, 1], [18, 15, 10, 3.6]), 14)
# the stem is a bundle: thinner ones wind round it and join it at the crook, with air between
for k in (0, 1, 2):
    P = []; Q = STEM[::2]
    for i, p in enumerate(Q): a = i*.46+k*2.1; q = (30+34*np.sin(min(1, (len(Q)-1-i)/9)*np.pi/2)); P.append(p+V(np.cos(a)*q, np.sin(a)*q*.85, 0))
    F.tube(spline(P, 4), 6.6, 9)
    for i in range(2, len(P)-1, 2): F.tube([Q[i], P[i]], [3.6, 3.0], 6)
# the cup that the boughs hold: a shallow woven bowl, a little askew, open to the sky
C = V(-96, 34, 40); G = Field((-300, -160, -120), (100, 220, 120), 3.6); T = np.array([unit((1, 0, .07)), unit((0, 1, -.10)), unit((-.07, .10, 1))])
G.ball(C, (142, 122, 78), 1, T); G.ball(C+V(0, 0, 30), (134, 114, 84), 6, T, how=-1); G.box(C+V(4, 0, 98), (230, 210, 86), 4, 4, T, how=-1)
for i in range(9): a = i*2*np.pi/9+.3; G.tube(spline([C+V(np.cos(a)*10, np.sin(a)*9, -77), C+V(np.cos(a+.25)*92, np.sin(a+.25)*80, -58), C+V(np.cos(a+.5)*139, np.sin(a+.5)*119, -8+9*np.cos(a+.5)-11*np.sin(a+.5))], 6), [5, 4.4, 3.4], 5)
spars = []
def spar(root, az, L, lift, r0=5., dip=0.): 
    root = V(*root); d = V(np.cos(np.radians(az)), np.sin(np.radians(az)), 0); P = spline([root-d*10, root+d*L*.2+V(0, 0, lift*.45), root+d*L*.55+V(0, 0, lift*.95-dip), root+d*L*.85+V(0, 0, lift*1.02-dip*.6), root+d*L+V(0, 0, lift)], 6); F2.tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .1, 1], [r0*1.9, r0, r0*.34]), 6); spars.append(P.tolist())
F2 = Field((-640, -360, -520), (560, 420, 640), 5.)
at = lambda P, t: spline(P, 8)[int(t*(len(P)-1)*8)]
S = lambda z: STEM[np.argmin(np.abs(STEM[:, 2]-z))]
L_, R_, B_ = BOUGH['l'], BOUGH['r'], BOUGH['b']
for a in [(S(-300), 190, 270, 30), (S(-235), 160, 300, 26), (S(-205), 222, 230, 34), (S(-170), -22, 190, 24), (at(L_, .30), 200, 215, 44), (at(L_, .44), 168, 190, 30), (at(L_, .55), 214, 190, 40), (at(L_, .60), 18, 170, 22), (at(L_, .72), 184, 150, 30), (at(L_, .84), 352, 140, 26), (at(L_, .95), 196, 128, 24), (at(L_, .99), 20, 90, 18),
          (at(R_, .28), -14, 330, 46), (at(R_, .38), 22, 290, 30), (at(R_, .50), -34, 250, 44), (at(R_, .57), 176, 160, 24), (at(R_, .64), 6, 270, 34), (at(R_, .74), 198, 150, 26), (at(R_, .81), -10, 210, 30), (at(R_, .90), 170, 120, 20), (at(R_, .95), 12, 140, 22), (at(R_, .995), 196, 84, 14),
          (at(B_, .55), 20, 260, 26), (at(B_, .78), 164, 210, 20), (at(B_, .95), 8, 170, 18)]: spar(*a)
berth = len(spars); spar(S(-372), -5, 640, -4, 10., dip=30)
save(f'{HERE}/mesh/tree.npz', {'stem': F.mesh(.7), 'cup': G.mesh(.5), 'spars': F2.mesh(.5)})
json.dump({'spars': spars, 'berth': berth, 'cup': C.tolist(), 'stem': STEM.tolist(), 'bough': {k: spline(P, 8).tolist() for k, P in BOUGH.items()}}, open(f'{HERE}/mesh/tree.json', 'w'))

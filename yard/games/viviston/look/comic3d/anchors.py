# Where everything is on her, in dots of a picture of her from the side: the numbers that look/body/make.py asks for. python3 anchors.py [dots a unit] -> mesh/b-anchors.json
# The picture is an orthographic side view; x to the right, y down, 0,0 at the dot of LEFT, TOP.
import json, sys, types; import numpy as np; src = open('her.py').read(); ns = {'np': np}; exec(src[src.index('_x = np.linspace'):src.index('def rigid')], ns); warp = ns['warp']
J = json.load(open('mesh/b.json')); A = np.load('mesh/b-body.npz'); U = float(sys.argv[1]) if len(sys.argv) > 1 else 1736/118.; v = np.concatenate([warp(A['ship_v']), warp(A['bones_v'])]); LEFT, TOP = v[:, 0].min(), v[:, 2].max()
P = lambda x, z: [round(float((warp(np.array([x, 0., z]))[0]-LEFT)*U), 1), round(float((TOP-warp(np.array([x, 0., z]))[2])*U), 1)]
def rect(x, z, w, h): a = P(x, z); return [round(a[0]-w*U/2, 1), round(a[1]-h*U/2, 1), round(a[0]+w*U/2, 1), round(a[1]+h*U/2, 1)]
w, _, h = J['crate']; ber = J['berths']; out = {'size': [round((v[:, 0].max()-LEFT)*U), round((TOP-v[:, 2].min())*U)], 'crate': [round(w*U), round(h*U)]}
low, high = lambda i, q: ber[i*2+q], lambda i, q: ber[10+i*2+q]
out['cubicles'] = [[rect(b[0], b[2], w+.35, h+.35) for b in (high(i, 0), high(i, 1), low(i, 0), low(i, 1))] for i in range(4, -1, -1)]                       # from her tail on: two above, two below, the one nearer her tail first
out['places'] = [rect((f(i, 0)[0]+f(i, 1)[0])/2, f(i, 0)[2], 10.8, h+.6) for i in range(4, -1, -1) for f in (high, low)]
out['wounds'] = [rect(x, .35, 3.4, 4.6) for x in sorted(J['ribs'])]; out['neck'] = P(24, 0)[0]; out['stem'] = [rect(x, 1.6+.02*(-36-x), 3.2, 3.6-.08*(-40-x)) for x in (-40.2, -43.8, -47.2, -50.4)]
b = [J['roots'][i] for i in range(4, -1, -1)]; out['roots'] = {'above': [[*P(r[0], r[2]), round(4.7*U)] for r in b], 'below': [[*P(x-J['lean']*8, z), round(4.4*U)] for x, z in zip(sorted(J['ribs']), J['keel'])]}
t = np.linspace(0, 2*np.pi, 24, endpoint=False); out['eyes'] = {'side': [[[round(P(33.4, -3.5)[0]+1.55*U*np.cos(a), 1), round(P(33.4, -3.5)[1]+.86*U*np.sin(a), 1)] for a in t]], 'watch': [[[round(P(x+6, .4)[0]+.42*U*np.cos(a), 1), round(P(x+6, .4)[1]+.3*U*np.sin(a), 1)] for a in t[::2]] for x in sorted(J['ribs'])]}
out['hatch'] = rect(29.4, .6, 5.0, 4.2); json.dump(out, open('mesh/b-anchors.json', 'w')); print(out['size'], 'crate', out['crate'], 'ribs', [round((q[0]+q[2])/2) for q in out['wounds']], 'neck', out['neck'])

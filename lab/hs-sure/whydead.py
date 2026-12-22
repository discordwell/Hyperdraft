"""whydead.py DEATHS MATCHES AGAIN n   deaths the new bot left standing"""
import base, sys, json
from base import *
ways = {(x['seed'], x['turn']): x for x in map(json.loads, open(sys.argv[1])) if x['way']}
by = {m['seed']: m for m in matches(sys.argv[2])}
n = 0; skip = int(sys.argv[5]) if len(sys.argv) > 5 else 0
for x in map(json.loads, open(sys.argv[3])):
    k = (x['seed'], x['turn'])
    if k not in ways: continue
    for seat, t, start, did, before, end in turns(by[x['seed']]):
        if t != x['turn']: continue
        g = start.clone(); before = g; drew = []
        for mv in x['did']:
            before = g.clone(); g.blind = False; g.do(Move(*mv))
            if g.blind: drew.append(named(start, [Move(*mv)]))
        if g.over: continue
        e = W.Eyes(before); its = {}
        for nodes in (500, 1500, 3000, 6000, 16000):
            if e.dies(e.world, nodes): its = nodes; break
        if not its: continue
        n += 1
        if n <= skip or n > skip + int(sys.argv[4]): continue
        s = W.Eyes(start); w = [Move(*v) for v in ways[k]['way']]
        print(f"==== {k} dies found with {its}; turned up by: {drew[:-1]}; the way out holds: " + str([s.holds(tuple(w), c) for c in (1500, 4000)]) + f"; ways found with 6000: {[named(start, z) for z in s.ways_out(s.world, 6000, 3)]}")
        print(show(start)); print('DID:    ', named(start, [Move(*v) for v in x['did']])); print('WAY OUT:', named(start, w))
        n2 = e.world.clone(); n2.do(END); e.theirs.nodes = 20000; print('DIES BY:', named(before, e.theirs.line(e.theirs.sight(n2))))
print(n)

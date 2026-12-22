import sys, os, json, random
sys.path.insert(0, '~/wt/clankers'); os.environ['LAB']='none'
import base
from base import *
from src.ai.clankers import win as W
seen = []
R0 = W.Search.repeats
def rep(self, s, line):
    t = C.clone(s)
    for m in line:
        if m[0] in ('send','back','fight') and C.to_move(t) is None:
            seen.append((down(s), line, t.winner, self.me, [q.life for q in s.seats], [q.life for q in t.seats])); break
        if t.phase == 'over' or m not in C.moves(t): break
        C.do(t, m)
    return R0(self, s, line)
W.Search.repeats = rep
s = up(json.load(open('crash_646_0.json'))); b = B.make(B.HARD)(C.SEATS[0], random.Random(0)); b.move(s)
print(len(seen))
d, line, w, me, l0, l1 = seen[0]
print(line[0], 'winner', w, 'me', me, l0, l1)
print(show(up(d))); print([ [d['names'][x] for x in q['hand']] for q in d['seats']], [q['spent'] for q in d['seats']], d['yard'], [q['machines'] for q in d['seats']], [q['programs'] for q in d['seats']], [q['compute'] for q in d['seats']])
json.dump([d, line], open('crash_inner.json','w'))

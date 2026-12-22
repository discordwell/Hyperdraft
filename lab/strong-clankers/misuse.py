"""Cards after whose playing Hard wins less, or more, than its judge said when the turn began.   misuse.py FILE..."""
import sys, os, json, collections; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from src.ai.clankers import bot as B
from src.engine import clankers_core as C
from pos import up
D = collections.defaultdict(list); base = []
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l)
        for t in r['turns']:
            i = t['seat']; s = up(t['start']); p = B.chance(B.JUDGE.worth(s, i)); w = .5 if r['winner'] is None else float(r['winner'] == i)
            d = w - p; base.append(d); names = t['start']['names']; done = set()
            for m in t['moves']:
                x = m[1].split()
                if m[0] == i and x[0] in ('build', 'weld', 'run', 'set', 'yard', 'act'):
                    c = next((y for y in x[1:] if y in names), None)
                    if c: done.add((x[0], names[c]))
            for k in done: D[(r['decks'][i], *k)].append(d); D[(r['decks'][i], *k, r['decks'][1 - i])].append(d)
print(len(base), 'turns, all', round(sum(base) / len(base), 3))
out = []
for k, v in D.items():
    if len(v) < 25: continue
    m = sum(v) / len(v); se = (sum((x - m) ** 2 for x in v) / len(v)) ** .5 / len(v) ** .5
    if abs(m) > 2.6 * se: out.append((m, se, len(v), k))
for m, se, n, k in sorted(out): print(f'{100*m:+.0f} (+-{200*se:.0f}) n {n}', ' '.join(k))

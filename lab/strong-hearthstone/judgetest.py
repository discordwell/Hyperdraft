"""judgetest.py JUDGE...   the loss of judges on the end-of-turn positions of duel7 (Hard v Hard, new decks), all, by phase, by pairing"""
import sys, os, json, math, collections
sys.path.insert(0, os.environ.get('TREE', '~/wt/strong-hearthstone'))
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone.judge import Judge, FILE
from pathlib import Path
Js = {p: Judge.load(FILE if p == 'now' else Path(p)) for p in (sys.argv[1:] or ['now'])}
L = lambda p, y: -(y * math.log(max(p, 1e-3)) + (1 - y) * math.log(max(1 - p, 1e-3)))
T = {p: collections.defaultdict(list) for p in Js}; start = {p: collections.defaultdict(list) for p in Js}
for l in open(os.path.expanduser('~/lab/strong-hearthstone/duel7.jsonl')):
    m = json.loads(l); g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed'])
    if m['w'] is None: continue
    for mv in m['moves']:
        mv = C.Move(*mv)
        if mv.kind == 'end' and g.phase == 'main':
            me = g.active; y = float(m['w'] == me)
            for p, J in Js.items():
                c = J.chance(g, me); q = T[p]; q['all'].append((c, y)); q[f"turn {min(5, (g.turn - 1) // 6)}"].append((c, y)); q[(m['da'], m['db'])[me]].append((c, y))
                if g.turn <= 2: start[p][(m['da'], m['db'])[me], (m['da'], m['db'])[1 - me]].append((c, y))
        g.do(mv)
for p in Js:
    print(p, ' '.join(f"{k} {sum(L(*x) for x in v)/len(v):.4f}/{len(v)}" for k, v in sorted(T[p].items())))
    b = collections.defaultdict(list)
    for c, y in T[p]['all']: b[min(9, int(10 * c))].append((c, y))
    print('   said -> won:', ' '.join(f"{100*sum(c for c, _ in v)/len(v):.0f}->{100*sum(y for _, y in v)/len(v):.0f} ({len(v)})" for _, v in sorted(b.items())))

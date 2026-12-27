"""rows.py <matches a pairing> <out.json>: plays matches and keeps every step in which something of one kind happens more than three times (both sides' eyes: seen by p1)."""
import sys, json, os, random, itertools, time
from collections import Counter, defaultdict
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.games.clankers import GAME
from src.ai.clankers.port import PORT, HAND, new_game
from src.ai.clankers.bot import QUICKER, Bot
from src.engine import clankers_core as C
N, OUT = int(sys.argv[1]), sys.argv[2]
kept, steps, most, turns = [], 0, Counter(), Counter()
many = defaultdict(list)
t0 = time.time()
for pair in itertools.product(('forge', 'ethos', 'mirth', 'bulwark'), repeat=2):
    for seed in range(N):
        g = new_game(9000 + seed, *pair); bots = [Bot(x, QUICKER, random.Random(seed * 7 + k)) for k, x in enumerate(C.SEATS)]
        while (d := PORT.decision(g)) is not None:
            a = bots[C.SEATS.index(d.seat)].decide(g, d, PORT)
            was = g.copied() if a.kind in ('end', 'fight', 'hold', 'run', 'act', 'pick', 'block') else None
            PORT.apply(g, a); steps += 1
            if was is None: continue
            for seat in ('p1',):
                beats = GAME.beats(was, g, a, seat)
                n = Counter((b['what'], b.get('cause') if b['what'] == 'workshop' and (not b.get('by')) else '') for b in beats)
                for k, c in n.items():
                    if k[0] in ('draw', 'turn', 'attack', 'build', 'weld', 'lifted', 'to hand', 'over', 'moved out'): continue
                    many[a.kind, *k].append(c)
                if max((c for (w, _), c in n.items() if w not in ('draw', 'turn', 'attack', 'build', 'weld')), default=0) > 3:
                    kept.append(dict(pair=pair, seed=seed, turn=was.state.turn, kind=a.kind, by='you' if d.seat == seat else 'foe', id=a.id, source=a.source, targets=list(a.targets), label=a.label,
                        before=GAME.board(was, seat), board=GAME.board(g, seat), beats=beats))
        turns[g.state.turn // 4 * 4] += 1
print('steps', steps, 'kept', len(kept), 'turns', sorted(turns.items()), round(time.time() - t0), 's')
for k, v in sorted(many.items(), key=lambda kv: -sum(c > 5 for c in kv[1])):
    if sum(c > 3 for c in v): print(f'{" ".join(k):60} steps {len(v):6}  >3: {sum(c > 3 for c in v):5}  >5: {sum(c > 5 for c in v):5}  most {max(v)}')
json.dump(kept, open(OUT, 'w'))

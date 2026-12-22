"""What a Hard turn is made of: how many steps the page shows, how long they take, and Cash borrowed for nothing."""
import sys, random, collections, os
sys.path.insert(0, os.path.expanduser('~/wt/finance'))
from src.engine import finance_core as C
from src.cards.finance.floor import deck, DECKS
from src.ai.finance.mind import LEVELS, Mind
from dataclasses import replace
hard = replace(LEVELS['hard'], tries=48); D = list(DECKS); tot = collections.Counter(); turns = []; waste = []
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    r = random.Random(seed); a, b = r.sample(D, 2); f = C.new_floor(seed, (deck(a), deck(b)))
    m = [Mind(0, hard, random.Random(seed)), Mind(1, LEVELS['regular'], random.Random(seed + 1))]; cur = []; got = {}; sent = set()
    while f.winner is None and f.turn < 60:
        s = C.to_move(f); mv = m[s].move(f)
        if s == 0 and f.phase == 'main':
            cur.append(mv[0])
            if mv[0] == 'borrow': got[mv[1]] = got.get(mv[1], 0) + mv[2]
            if mv[0] == 'fight': sent |= set(f.sent) & set(got)
            if mv[0] == 'end':
                left = f.seats[0].cash; idle = sum(n for c, n in got.items() if c not in sent)
                if got: waste.append((min(left, idle), sum(got.values()), a, f.day + 1, f.seats[0].capital))
                turns.append(cur); cur, got, sent = [], {}, set()
        assert C.apply(f, mv) is None
    print(seed, a, b, 'won' if f.winner == 0 else 'lost', f.day, flush=True)
for t in turns: tot.update(t)
print(tot, 'turns', len(turns)); L = sorted(len(t) for t in turns); print('steps median', L[len(L)//2], 'nine in ten under', L[len(L)*9//10], 'most', L[-1])
w = [x for x in waste if x[0] > 0]; print('turns with borrowing', len(waste), 'with borrowed Cash left over and no attack for it', len(w), sorted(w, reverse=True)[:12])
for t in turns[5:200:12]: print(' '.join(t))

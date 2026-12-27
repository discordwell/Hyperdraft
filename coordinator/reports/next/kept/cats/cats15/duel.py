"""duel.py <first deal> <part>/<parts> <seconds> [looks]: Hard with the judge against Hard without, all 36 pairings in turn, each deal twice with the chairs changed. One line a match."""
import json, random, sys, time
sys.path.insert(0, '~/wt/cats')
from src.ai.cat_house import bot as B
from src.ai.cat_house.judge import Judge
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
first = int(sys.argv[1]); i, n = map(int, sys.argv[2].split('/')); until = time.time() + float(sys.argv[3]); looks = int(sys.argv[4]) if len(sys.argv) > 4 else B.LOOKS
names = sorted(DECKS); d = first + i; spent = [0.0, 0.0]; took = [0, 0]
while time.time() < until:
    a, b = names[d % 6], names[d // 6 % 6]
    for new in (0, 1):  # which side has the judge
        h = E.deal(((DECKS[a].head, DECKS[a].cats), (DECKS[b].head, DECKS[b].cats)), 70000 + d); rng = random.Random(d)
        while h.phase != E.OVER:
            legal = E.legal(h); me = E.to_move(h)
            if len(legal) == 1: E.play(h, legal[0]); continue
            t = time.time(); f = B.search(h.copy(), me, looks, rng, None, Judge(h) if me == new else None); spent[me == new] += time.time() - t; took[me == new] += 1
            E.play(h, max(legal, key=lambda m: f[m][0] if m in f else -1))
        ahead = E.score(h, new) - E.score(h, 1 - new)
        print(json.dumps({'deal': d, 'decks': [a, b], 'new': new, 'ahead': ahead, 's': [round(spent[x] / max(1, took[x]), 2) for x in (0, 1)]}), flush=True)
    d += n

"""Two judges against each other in Hard's search with a judge for its ending (what a guest's `think` uses), six dealt.
python duel.py OLD.json NEW.json <matches> <looks> <seed> ; '-' for a judge is the ending at random (Hard itself)"""
import json, random, sys
from src.ai.cat_house import bot as B
from src.ai.cat_house.judge import Judge
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
old, new = [None if p == '-' else json.load(open(p)) for p in sys.argv[1:3]]
n, looks, seed = map(int, sys.argv[3:6]); decks = [(d.head, d.cats) for d in DECKS.values()]; pairs = [(a, b) for a in decks for b in decks]
random.Random(seed).shuffle(pairs); won = []
for k in range(n):
    pair = pairs[(k // 2) % 36]; h = E.deal(pair, seed * 100003 + k // 2); rng = random.Random(f"{seed}:{k}"); mine = k % 2  # the same deal from both chairs
    judges = [None, None]
    for s, w in ((mine, new), (1 - mine, old)): judges[s] = Judge(h, w) if w is not None else None
    while h.phase != E.OVER:
        s, moves = E.to_move(h), E.legal(h)
        if len(moves) == 1: E.play(h, moves[0]); continue
        f = B.search(h, s, looks, rng, None, judges[s]); E.play(h, max(f, key=lambda m: f[m][0]))
    d = E.score(h, mine) - E.score(h, 1 - mine); won.append(1 if d > 0 else 0.5 if d == 0 else 0)
    if k % 20 == 19: print(len(won), 'matches: new wins %.1f' % (100 * sum(won) / len(won)), flush=True)

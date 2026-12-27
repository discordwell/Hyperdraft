import sys, random
sys.path.insert(0, sys.argv[1])
from src.ai.scp.bot import think, Budget
from src.ai.scp import quick
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES
def hold(s, side, want):
    for zone in (s.hand[side], s.deck[side]):
        for c in zone:
            if want(s.cards[c]):
                zone.remove(c); s.hand[side].append(c); return c
key = lambda k: lambda card: card.key == k
def build(seed, money, extra, gone):
    g, t = DECKS["corridor"], DECKS["graves"]
    s = C.deal((g.boss, list(g.cards)), (t.boss, list(t.cards)), seed, FRONT)
    s.turn, s.seat, s.acts, s.score, s.money = 16, THIEVES, 3, [4, 8], list(money)
    for k in ("sato", "cross"):
        c = hold(s, THIEVES, key(k)); s.hand[THIEVES].remove(c); s.table[THIEVES].append(c)
    cell = s.cells[2]
    cell.doors = [hold(s, GUARDS, key(k)) for k in ("choir", "theater", "team")]
    if extra: s.cells[1].doors = [hold(s, GUARDS, key(k)) for k in ("vault", "lastdoor")]
    cell.card, cell.laid, cell.heat = hold(s, GUARDS, key("hallway")), 15, 1
    out = cell.doors + s.cells[1].doors + [cell.card]
    s.hand[GUARDS] = [c for c in s.hand[GUARDS] if c not in out]
    s.gone[GUARDS] += s.hand[GUARDS] + [s.deck[GUARDS].pop() for _ in range(gone)]
    s.gone[THIEVES] += s.hand[THIEVES][3:] + [s.deck[THIEVES].pop() for _ in range(12)]
    s.hand[GUARDS], s.hand[THIEVES], s.seen = [], s.hand[THIEVES][:3], set(s.gone[GUARDS])
    s.shut.add(cell.doors[1])
    for m in (("run", 2), ("close",), ("take",)): s.do(m)
    return s
for seed in (1, 2, 3, 5):
  for money in ([5, 12], [7, 10]):
    for extra in (0, 1):
      for gone in (4, 8):
        s = build(seed, money, extra, gone)
        r = [think(s, THIEVES, random.Random(n), Budget(4000, (2, 2))) for n in range(2)]
        d = {m[0]: round(v, 2) for v, m in r[0][1]}
        print(seed, money, extra, gone, [m[0] for m, _ in r], d, 'share', round(quick.pool(s)[0], 2), 'belief', round(quick.belief(s, 2, quick.THIEF, quick.pool(s)), 2))

import random, sys
from collections import Counter
sys.path.insert(0, "~/wt/mend2-scp")
from src.ai.scp.port import HAND, SEATS, Game, redeal
from src.cards.scp import decks, guards, thieves
from src.cards.scp.site import DECKS, FRONT, SITES, CREWS
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES
from src.table.games.scp import GAME

def everything(side):
    return [c for c in C.BOOK.values() if c.side == side and c.kind != C.BOSS and c.key != "front"]

leaks, played, over = Counter(), Counter(), Counter()
bosses = [[c for c in C.BOOK.values() if c.side == side and c.kind == C.BOSS] for side in (0, 1)]
for seed in range(int(sys.argv[1])):
    rng = random.Random(seed)
    s = C.deal((rng.choice(bosses[0]), everything(0)), (rng.choice(bosses[1]), everything(1)), seed, FRONT)
    for _ in range(int(sys.argv[2])):
        turn = s.to_move()
        if turn is None: break
        s.money = [max(m, 12) for m in s.money]
        side = turn[0]; seat = SEATS[side]
        game = Game(s)
        worlds = []
        for n in range(4):
            w = game.copied()
            if n: redeal(w.site, side, random.Random(n))
            worlds.append(w)
        d = HAND.decision(game)
        moves = [a for a in HAND.legal(game, d) if not a.disabled_reason]
        for a in rng.sample(moves, min(6, len(moves))):
            boards = []
            for w in worlds:
                w = w.copied()
                b = next((x for x in HAND.legal(w, HAND.decision(w)) if x.id == a.id and not x.disabled_reason), None)
                if b is None: boards.append("no such move"); continue
                assert HAND.apply(w, b).ok
                boards.append(GAME.board(w, seat))
            key = s.cards[int(a.source[1:])].key if a.source and a.source.startswith("k") else ""
            what = (seat, a.kind, key)
            played[what] += 1
            shown = any(b != boards[0] for b in boards)
            if shown and not a.chance:
                leaks[what] += 1
                if a.kind == "pick":
                    x = boards[0]; y = next(b for b in boards if b != x)
                    print(a.label, s.asks[-1][1], s.cards[s.asks[-1][2]].key, "watch", s.watch, [(k, x[k], y[k]) for k in x if isinstance(x, dict) and isinstance(y, dict) and x[k] != y[k] and k != "cards"], y if isinstance(y, str) else "")
            if a.chance and not shown: over[what] += 1
        m = rng.choice(moves)
        assert HAND.apply(game, m).ok
        s = game.site
print("leaks", dict(leaks)); print("marked and nothing shown", {k: (n, played[k]) for k, n in over.items()}); print(len(played), "kinds")

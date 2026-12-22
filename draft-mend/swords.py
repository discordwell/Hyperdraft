"""A dozen matches as the stranger's: Counters v Blink with Swords to Plowshares in the first hand, kept until asked. The seat plays through
the person's port, so what is asked is what the table asks. HOLD=1: every time the core would (as it was)."""
import os, random, sys
from collections import Counter
from multiprocessing import Pool
from src.ai.draft import port as P, stops
from src.ai.draft.player import Player
from src.ai.draft.registry import deck_list
from src.engine import draft_core as D
if os.environ.get("HOLD"): stops.asks = lambda g, waved=(): True
def one(n):
    pair, held = [(("WG","WU"),"Swords to Plowshares"), (("UR","WU"),"Mana Leak"), (("WB","BR"),"Doom Blade"), (("WR","UG"),"Lightning Bolt")][n % 4]
    game = P.new_game(tuple(deck_list(d) for d in pair), 500 + n, (0,), (held, None)); g = game.g
    me, foe = Player(0, "regular", random.Random(n)), Player(1, "regular", random.Random(n + 99)); asked, turns, passed = Counter(), set(), 0
    while g.over is None and g.turn < 60:
        a = g.ask
        if g.active == 1: turns.add(g.turn)
        move = (me if a.seat == 0 else foe).move(g)
        if a.seat == 0 and a.kind == "main" and move[0] == "cast" and "Instant" in g.obj[move[1]].card.types and len(g.hand[0]) < 7: move, me.line = D.PASS, []
        if a.kind == "respond" and a.seat == 0 and g.active == 1:
            asked[g.turn, a.window] += 1; passed += move == D.PASS
            if os.environ.get("SAY") and a.window in ("stack", "blocks"):
                it = g.stack[-1] if g.stack else None
                nm = lambda r: r if D.is_player(r) else g.obj[r].card.name + "/" + "mh"[g.obj[r].ctl] if r in g.obj else r
                print(n, g.turn, a.window, it and (it.card.name, it.kind, [nm(t[0]) for t in it.tg if t]), "| offers", sorted({nm(m[1]) for m in D.priority_moves(g, 0, a.window)}), "->", "pass" if move == D.PASS else (nm(move[1]), [nm(r) for r in move[3] if r] if len(move) > 3 else ""), flush=True)
        P.HAND.do(game, move) if a.seat == 0 else P.PORT.do(game, move)
    return asked, len(turns), passed
if __name__ == "__main__":
    with Pool(6) as pool: out = pool.map(one, range(int(sys.argv[1])), 1)
    total, turns, per = Counter(), sum(t for _, t, _ in out), Counter()
    for m, (asked, _, _) in enumerate(out):
        for (turn, w), c in asked.items(): total[w] += c; per[m, turn] += c
    print(len(out), "matches,", turns, "of their turns, asked", sum(total.values()), dict(total), "let pass", sum(p for *_, p in out), "worst turn", max(per.values()), "turns by questions", sorted(Counter(per.values()).items()))
    if len(sys.argv) > 2:
        for asked, _, _ in out:
            pass

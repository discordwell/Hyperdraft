"""Matches of a person's seat (0) that is asked as before; at each question what the new sense says, and what Hard would answer."""
import random, sys, time, json
from collections import Counter
from multiprocessing import Pool
from src.ai.draft import stops, port as P
from src.ai.draft.bot import LEVELS, Mind, sensible
from src.ai.draft.player import Player
from src.ai.draft.registry import deck_list
from src.engine import draft_core as D

INSTANTS = "WU WB WR WG UR BR BG RG UB UG".split()

def show(g, it):
    aim = ",".join(t[0] if D.is_player(t[0]) else g.obj[t[0]].card.name + ("(mine)" if g.obj[t[0]].ctl == 0 else "") if t[0] in g.obj or D.is_player(t[0]) else "stack" for t in it.tg if t)
    return f"{it.card.name}/{it.kind}{'>' + aim if aim else ''}"

def match(job):
    n, a, b, level = job
    game = P.new_game((deck_list(a), deck_list(b)), 7000 + n, (0,))
    g = game.g
    me, foe = Player(0, "regular", random.Random(n)), Player(1, level, random.Random(n + 999))
    hard = LEVELS["hard"]
    rows, turns, t_ask, left_mana = [], set(), 0.0, 0
    waved = ()
    while g.over is None and g.turn < 60:
        a_ = g.ask
        if a_.kind == "respond" and a_.seat == 0:
            t = time.perf_counter(); yes = stops.asks(g, waved); dt = time.perf_counter() - t
            offers = sorted({g.obj[m[1]].card.name for m in D.priority_moves(g, 0, a_.window)})
            moves = sensible(g, 0, D.priority_moves(g, 0))
            would = D.PASS
            if moves:
                mind = Mind(g, 0, hard, random.Random(5))
                if a_.window == "stack": would = mind.answer(moves)
                else: would = mind.ranked([D.PASS] + moves, 0.35)[0][1]
            what = show(g, g.stack[-1]) if a_.window == "stack" else ""
            rows.append(dict(n=n, turn=g.turn, theirs=g.active != 0, window=a_.window, what=what, offers=offers, yes=yes,
                             would=None if would == D.PASS else [g.obj[would[1]].card.name, [g.obj[r].card.name if r in g.obj else r for r in (would[3] or ()) if r]],
                             ms=dt * 1000, blk=any(g.blk.values()), life=list(g.life)))
            move = me.move(g)
            if move == D.PASS and a_.window == "attack": waved = stops.scene(g)
        elif a_.seat == 0:
            move = me.move(g)
            if move[0] == "cast" and "Instant" in g.obj[move[1]].card.types and len(g.hand[0]) < 7: move, me.line = D.PASS, []     # it keeps its answers
        else: move = foe.move(g)
        if g.active == 1: turns.add(g.turn)
        D.apply(g, move)
    return dict(n=n, decks=[a, b], over=g.over, turns=len(turns), rows=rows)

if __name__ == "__main__":
    k = int(sys.argv[1]); level = sys.argv[2]
    jobs = [(i, INSTANTS[i % 10], INSTANTS[(i * 3 + 1 + i // 10) % 10], level) for i in range(k)]
    with Pool(int(sys.argv[3])) as pool: out = pool.map(match, jobs, 1)
    json.dump(out, open("/tmp/draft-mend/out.json", "w"))
    rows = [r for m in out for r in m["rows"]]
    foe = [r for r in rows if r["theirs"]]
    T = sum(m["turns"] for m in out)
    print(len(out), "matches,", T, "of their turns; asked in them before", len(foe), "after", sum(r["yes"] for r in foe))
    print("before by window", Counter(r["window"] for r in foe)); print("after by window ", Counter(r["window"] for r in foe if r["yes"]))
    per = Counter((r["n"], r["turn"]) for r in foe); per2 = Counter((r["n"], r["turn"]) for r in foe if r["yes"])
    print("turns by questions before", sorted(Counter(per.values()).items()), "after", sorted(Counter(per2.values()).items()))
    own = [r for r in rows if not r["theirs"]]; print("own turn before", len(own), "after", sum(r["yes"] for r in own))
    lost = [r for r in rows if not r["yes"] and r["would"]]
    print("Hard would answer:", sum(bool(r["would"]) for r in rows), "of them no longer asked:", len(lost))
    for r in lost: print("  LOST", r["n"], r["turn"], r["window"], r["what"], r["would"], "blk" if r["blk"] else "", r["life"])
    ms = sorted(r["ms"] for r in rows); print("ms median", ms[len(ms)//2], "worst", ms[-1])
    print("asked at the stack:"); 
    for w, c in Counter((r["what"], tuple(r["offers"])) for r in foe if r["yes"] and r["window"] == "stack").most_common(40): print("  ", c, w)
    print("waved at the stack:")
    for w, c in Counter((r["what"], tuple(r["offers"])) for r in foe if not r["yes"] and r["window"] == "stack").most_common(40): print("  ", c, w)

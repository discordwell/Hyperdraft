import sys, random
sys.path.insert(0, "/tmp/draft-mend")
import measure as M
from src.ai.draft import stops
from src.ai.draft.value import value
from src.engine import draft_core as D
want = {(84,16),(93,10),(36,8),(45,24)}
real = stops.better_now
def watched(g, seat, moves):
    r = real(g, seat, moves)
    if (M.NOW, g.turn) in want and g.ask.window == "blocks":
        vw = D.view(g)
        n = lambda i: f"{g.obj[i].card.name} {vw[i].p}/{vw[i].t}"
        print(M.NOW, g.turn, r, "life", g.life, "att", {n(a): [n(b) for b in bs] for a, bs in g.blk.items()}, "mine", [n(i) for i in g.bf if i in vw and g.obj[i].ctl == seat])
        mind = stops.Mind(g, seat, stops.LEVELS["regular"], random.Random(f"{g.turn}:{g.count}"))
        def rest(h):
            while (a := h.ask) is not None and a.kind not in ("main", "attack", "block"): D.apply(h, D.PASS if a.kind == "respond" else ("pick", mind.quick(h, a)))
            return h
        let = rest(mind.after(mind.root, D.PASS)); base = value(let, seat, mind.known)
        for m in moves:
            now = value(rest(mind.after(mind.root, m)), seat, mind.known)
            l2 = D.clone(let); l2.ask = D.Ask(seat, "respond", window="stack")
            later = value(rest(mind.after(l2, m)), seat, mind.known) if m in D.priority_moves(l2, seat) else None
            print("   ", g.obj[m[1]].card.name, [g.obj[t].card.name if t in g.obj else t for t in m[3]], "now", round(now-base,2), "later", later and round(later-base,2))
    return r
stops.better_now = watched
for n in sorted({w[0] for w in want}):
    M.NOW = n; i = n
    M.match((i, M.INSTANTS[i % 10], M.INSTANTS[(i * 3 + 1 + i // 10) % 10], "regular"))
print("----")
want = {(93,10)}
def deeper(g, seat, moves):
    r = real(g, seat, moves)
    if (M.NOW, g.turn) in want and g.ask.window == "blocks":
        mind = stops.Mind(g, seat, stops.LEVELS["regular"], random.Random(f"{g.turn}:{g.count}"))
        h = mind.after(mind.root, D.PASS)
        a = h.ask
        print(r, "after pass:", a.kind, a.window, a.seat, a.prompt, a.options, "step", h.step, h.passed)
        for o in a.options: print(o, h.obj[o].card.name if o in h.obj else "")
    return r
stops.better_now = deeper
M.NOW = i = 93
M.match((i, M.INSTANTS[i % 10], M.INSTANTS[(i * 3 + 1 + i // 10) % 10], "regular"))

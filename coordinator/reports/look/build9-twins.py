"""Magic: two true states that look the same to the guest's seat must give the same words for the same seed (a clock that counts its own calls).
build9-twins.py <tree> <seconds> <seed> [leak|deck,deck]"""
import sys, time as real, random, difflib
sys.path.insert(0, sys.argv[1]); SECS, SEED, HOW = float(sys.argv[2]), int(sys.argv[3]), (sys.argv[4:] or [""])[0]
from collections import Counter
from dataclasses import replace
from src.ai.core.fork import fork
from src.ai.mtg import port as P, advice
from src.engine.types import ZoneType
from src.engine.abilities import enter_hand
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table import thinking
from src.table.games import mtg as M
import src.table.games.mtg as mod
class Clock:
    t = 0.0; step = 2e-2
    def monotonic(self): Clock.t += Clock.step; return Clock.t
    def __getattr__(self, n): return getattr(real, n)
thinking.time = advice.time = Clock()
R = table_game("mtg"); rng = random.Random(SEED)
FOCUS = HOW == "focus"
if HOW == "leak":     # a line is played on in the true state instead of a deal
    import src.table.game as G
    def true_state(game, seat, port, r):
        w = fork(game); object.__setattr__(w, "_core_world_seat", seat); w.state._rng = r; return w
    M.fork_for_seat = G.fork_for_seat = true_state
SPECIAL = ("Harvester of Misery", "Marang River Regent")

def twin(game, me):
    """Another true state: their hand, library and face-down exile dealt otherwise, my library in another order, every hand card with what it
    can do from a hand and no library card with it."""
    g = fork(game); s = g.state; foe = P._other(g, me); r = random.Random(rng.getrandbits(40))
    P._forget_moved(g); pin = {e[0] for e in P.known(g, me)}
    lib = s.zones[f"library_{me}"].objects; free = [i for i, o in enumerate(lib) if o not in pin]; cs = [lib[i] for i in free]; r.shuffle(cs)
    for i, o in zip(free, cs): lib[i] = o
    down = {o for o in s.zones["exile"].objects if s.objects[o].owner == foe and s.objects[o].state.face_down}
    slots = [(z, i) for z in (f"hand_{foe}", f"library_{foe}", "exile") for i, o in enumerate(s.zones[z].objects)
             if o not in pin and (z != "exile" or o in down)]
    pool = [s.zones[z].objects[i] for z, i in slots]; held = {s.zones[z].objects[i] for z, i in slots if z.startswith("hand")}
    r.shuffle(pool)
    if FOCUS:          # their hand has one of these in exactly one of the two states
        n = sum(z.startswith("hand") for z, _ in slots); has = any(s.objects[o].name in SPECIAL for o in held)
        if n:
            sp = [i for i, o in enumerate(pool) if s.objects[o].name in SPECIAL]; no = [i for i, o in enumerate(pool) if s.objects[o].name not in SPECIAL and i >= n]
            hi = [i for i, (z, _) in enumerate(slots) if z.startswith("hand")]
            if has:
                for i in hi:
                    if pool[i] and s.objects[pool[i]].name in SPECIAL and no: j = no.pop(); pool[i], pool[j] = pool[j], pool[i]
            elif sp and not any(i in hi for i in sp): pool[hi[0]], pool[sp[0]] = pool[sp[0]], pool[hi[0]]
    moved = 0; swapped = set()
    for (z, i), o in zip(slots, pool):
        ob = s.objects[o]; s.zones[z].objects[i] = o; ob.zone = s.zones[z].type
        ob.state.face_down = z == "exile"
        if z.startswith("hand"):
            moved += o not in held
            if o not in held and ob.card_def.setup_in_hand: enter_hand(ob, s); swapped.add(ob.name)
        elif o in held and ob.card_def.setup_in_hand: ob.state.activated_abilities = []; swapped.add(ob.name)
    s._rng = random.Random(r.getrandbits(64))
    for bot_seat in s.players: pass
    return g, moved, swapped

ids = [d.id for d in R.decks()]; end = real.monotonic() + SECS
n = bad = hidden = lines = 0; kinds, special, errors = Counter(), Counter(), Counter()
def words(c, own, game):
    c.match.now = replace(c.match.now, game=game, moves=tuple(R.hand.legal(game, R.hand.decision(game)))); Clock.t = 0.0
    c.weighed = (-1, [])
    from src.table.ids import counted
    with counted(__import__("src.table.ids", fromlist=["Counter"]).Counter(1 << 20)):
        told = thinking.think(c, 1.6, own)
        out = [told, R.tell(c.match.board(seat=c.seat)), R.listed(c.match.legal(c.seat)), f"{R.glance(game, c.seat)} {R.trust(game, c.seat)}"]
        out += [str([(w.tries, round(w.won, 9), w.unsure, [m.id for m in w.line]) for w in c.weighed[1]])]
        for m in tries: out.append(c.attempt(m))
        for w in c.weighed[1][:3]: out.append(c.attempt([m.id for m in w.line])); out.append(str(thinking.doubt(c, w.line)))
    return "\n".join(out)
while real.monotonic() < end:
    a, b = (HOW.split(",") if "," in HOW else (rng.choice(ids), "sc64_2026_02_02_7th_ub_netdeck" if rng.random() < .5 else "azorius_simulacrum_netdeck") if FOCUS else (rng.choice(ids), rng.choice(ids)))
    me = 0 if FOCUS else rng.randint(0, 1); m = Match("0" * 16, Setup("mtg", (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345"))
    stop = rng.choice([0, 1, 2, 5]) if rng.random() < .15 else rng.randint(8, 110)
    while m.ended is None and (len(m.log) < stop or not c.mine or not c.worth_thinking()):
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in R.asides]
        if not ok: ok = [x for x in m.legal(m.mover) if not x.disabled_reason]
        good = [x for x in ok if x.kind == "land"] or [x for x in ok if x.kind == "cast"] if rng.random() < .75 else []
        m.act(rng.choice(good or ok).id, m.mover)
    if m.ended is not None: continue
    if FOCUS and not any(True for _ in m.game.state.zones[f"hand_{P._other(m.game, c.seat)}"].objects): continue
    A = m.game; B, k, sp = twin(A, c.seat)
    for r_ in m.seats:
        if r_ == c.seat: assert R.board(A, r_) == R.board(B, r_), "the twins do not look alike"
    here = [x for x in m.legal(c.seat) if not x.disabled_reason]
    tries = [[x.id] for x in rng.sample(here, min(4, len(here)))] + [["nonsense here"], ["End turn", "End turn"]]
    own = [tuple(m.ahead([rng.choice(here).id], c.seat)["moves"])]; own = [o for o in own if o]
    now = m.now; kinds[R.port.decision(A).kind] += 1
    x = words(c, own, A); y = words(c, own, B); m.now = now
    n += 1; hidden += k; special.update(sp); lines += x.count("as moves")
    if x != y:
        bad += 1
        if bad <= 2 or bad == 3: print("DIFFERENT", a, b, "seat", me, len(m.log), sp, "\n".join(list(difflib.unified_diff(x.split("\n"), y.split("\n"), lineterm="", n=0))[:12])[:1500])
print("mtg", HOW, n, "twins,", hidden, "hand cards changed,", lines, "lines,", dict(kinds), "with hand abilities:", dict(special), "; different words:", bad)

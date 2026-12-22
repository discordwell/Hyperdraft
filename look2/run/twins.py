"""Two true states that look the same to the guest's seat must give the same words for the same seed (a clock that counts its own calls)."""
import sys, time as real, random, difflib
sys.path.insert(0, sys.argv[1]); G, SECS, SEED = sys.argv[2], float(sys.argv[3]), int(sys.argv[4]); EDGE = len(sys.argv) > 5
from dataclasses import replace
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table import thinking
import importlib
mod = importlib.import_module(f"src.table.games.{G}")
STEP = 8e-3 if G == "clankers" else 4e-3
class Clock:
    t = 0.0
    def monotonic(self): Clock.t += STEP; return Clock.t
    def __getattr__(self, n): return getattr(real, n)
thinking.time = mod.time = Clock()
R = table_game(G); rng = random.Random(SEED)

def scp_twin(game, me):
    from src.engine.scp_core import MONSTER, TRAP
    g = game.copied(); s = g.site; o = 1 - me; hid = [c for c in range(len(s.cards)) if s.hidden_from(me, c)]
    s.rng = rng.getrandbits(64); g.plays[o] = {"?": 1}
    own = s.deck[me]; 
    if not (s.asks and s.asks[-1][0] == me): rng.shuffle(own)
    slots = [("h", i) for i, c in enumerate(s.hand[o]) if c in hid] + [("d", i) for i in range(len(s.deck[o]))]
    cells = [("c", p) for p, x in enumerate(s.cells) if x.card in hid]
    doors = [("o", p, i) for p, x in enumerate(s.cells) for i, d in enumerate(x.doors) if d in hid]
    get = lambda z: s.hand[o][z[1]] if z[0] == "h" else s.deck[o][z[1]] if z[0] == "d" else s.cells[z[1]].card if z[0] == "c" else s.cells[z[1]].doors[z[2]]
    pool = [get(z) for z in slots + cells + doors]; rng.shuffle(pool); was = {}
    def put(z, c):
        if z[0] == "h": s.hand[o][z[1]] = c
        elif z[0] == "d": s.deck[o][z[1]] = c
        elif z[0] == "c": s.cells[z[1]].card = c
        else: was[s.cells[z[1]].doors[z[2]]] = c; new_doors.append((z, c))
    new_doors = []
    take = lambda ok: pool.pop(next(i for i, c in enumerate(pool) if ok(s.cards[c])))
    for z in doors: put(z, take(lambda k: bool(k.door)))
    for z in cells: put(z, take(lambda k: k.kind in (MONSTER, TRAP)))
    for z in slots: put(z, pool.pop())
    for z, c in new_doors: s.cells[z[1]].doors[z[2]] = c
    if s.run is not None:
        s.run.path = [was.get(d, d) for d in s.run.path]; s.run.passed_by = [was.get(d, d) for d in s.run.passed_by]
    return g, len(cells) + len(doors)

def depths_twin(game, me):
    from src.ai.depths.win import may_be, is_now, shapes_of
    from src.engine.depths_core import Held
    g = game.copied(); s = g.sea; th = s.sides[1 - me]; shapes = shapes_of(s, 1 - me); g.plays[1 - me] = {"?": 1}
    for b in shapes:
        e = b.extra; is_now(b, b.card, s.turn); assert e == b.extra, ("extra", b.card.name, e, b.extra)
    pool = [h.card for h in th.library + th.hand] + [b.card for b in shapes]
    for _ in range(3000):
        rng.shuffle(pool); left, got = pool[:], []
        for b in shapes:
            i = next((i for i, c in enumerate(left) if may_be(c, b)), None)
            if i is None: break
            got.append(left.pop(i))
        if len(got) == len(shapes): break
    else: return None, 0
    for b, c in zip(shapes, got): is_now(b, c, s.turn)
    n = len(th.library); th.library = [Held(h.id, c) for h, c in zip(th.library, left)]; th.hand = [Held(h.id, c) for h, c in zip(th.hand, left[n:])]
    m = s.sides[me]; cs = [h.card for h in m.library]; rng.shuffle(cs); m.library = [Held(h.id, c) for h, c in zip(m.library, cs)]
    s._gather_auras(); return g, len(shapes)

def clankers_twin(game, me):
    from src.engine import clankers_core as C
    g = game.copied(); s = g.state; th, mi = s.seats[1 - me], s.seats[me]; g.plays[1 - me] = {"?": 1}; g.digest = "x"
    slots = [i for i, x in enumerate(th.hand) if x not in th.known]; pool = [th.hand[i] for i in slots] + th.lib; rng.shuffle(pool)
    for i in slots: th.hand[i] = pool.pop()
    th.lib = pool; rng.shuffle(mi.lib); return g, len(slots)

twin = {"clankers": clankers_twin, "scp": scp_twin, "depths": depths_twin}[G]; ids = [d.id for d in R.decks()]; end = real.monotonic() + SECS
n = bad = hidden = sure = over = 0
def words(c, own, game):
    c.match.now = replace(c.match.now, game=game); Clock.t = 0.0
    return "\n".join([thinking.think(c, 4.0, own), c.attempt([m.id for m in own[0]]) if own else "", *[c.attempt([m.id for m in own[0]] + [w]) if own else c.attempt([w]) for w in wrong], R.tell(c.match.board(seat=c.seat)), R.listed(c.match.legal(c.seat))])
while real.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids)
    if R.seat_for(a) is not None and (R.seat_for(a), R.seat_for(b)) != (0, 1): continue
    me = rng.randint(0, 1); m = Match("0"*16, Setup(G, (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345"))
    stop = rng.choice([0, 1, 2, 5]) if rng.random() < .3 else rng.randint(8, 70)
    quick = None
    if G == "clankers": from src.ai.clankers.bot import Bot, QUICKER; two = {x: Bot(x, QUICKER, random.Random(1)) for x in ("p1", "p2")}
    if G == "scp": from src.ai.scp import quick
    elif G == "depths": from src.ai.depths.think import quick_move; from src.ai.depths.port import move_id
    while m.ended is None and (len(m.log) < stop or not c.mine):
        ok = [x.id for x in m.legal(m.mover) if not x.disabled_reason]
        pick = rng.choice(ok)
        if rng.random() < .6:
            pick = " ".join(two[m.mover].move(m.game.state)) if G == "clankers" else m.rules.port.action(m.game.site, quick.pick(m.game.site, rng)).id if G == "scp" else move_id(quick_move(m.game.sea))
        m.act(pick if pick in ok else rng.choice(ok), m.mover)
    if m.ended is not None: continue
    if EDGE:
        g = m.game.copied()
        if G == "clankers":
            for i in (0, 1): g.state.seats[i].life = min(g.state.seats[i].life, rng.randint(3, 14)); g.state.seats[i].compute += 3
        elif G == "depths":
            for i in (0, 1):
                f = g.sea.flagship(i); f.damage = max(f.damage, f.card.hull - rng.randint(3, 15))
                g.sea.sides[i].torpedoes += 4; g.sea.sides[i].sonar += 3
        else:
            from src.engine.scp_core import TARGET
            for i in (0, 1): g.site.score[i] = max(g.site.score[i], TARGET[i] - rng.randint(1, 3)); g.site.money[i] += 8
        m.now = replace(m.now, game=g, moves=tuple(R.hand.legal(g, R.hand.decision(g))))
    here = [x for x in m.legal(c.seat) if not x.disabled_reason]; w = None; own_ = []
    for _ in range(rng.randint(0, 5)):
        if not here: break
        own_.append(rng.choice(here).id); here, w = m.next_moves(own_[-1], c.seat, w); here = [x for x in here if not x.disabled_reason]
    wrong = ["nonsense here"] + [x.id + " zz9" for x in rng.sample(m.legal(c.seat), min(3, len(m.legal(c.seat))))]
    own = [tuple(m.ahead(own_, c.seat)["moves"])] if own_ else []; own = [o for o in own if o]
    A = m.game; B, k = twin(A, me)
    if B is None: over += 1; continue
    assert R.board(A, c.seat) == R.board(B, c.seat), "the twins do not look alike"
    x = words(c, own, A); y = words(c, own, B); n += 1; hidden += k; sure += "WINS THIS TURN" in x
    if x != y:
        bad += 1
        if bad <= 3: print("DIFFERENT", a, b, "seat", me, len(m.log), "\n".join(list(difflib.unified_diff(x.split("\n"), y.split("\n"), lineterm="", n=0))[:12])[:1800])
print(G, "edge" if EDGE else "", n, "twins,", hidden, "hidden cards on the table,", sure, "sure wins; different words:", bad, "no twin:", over)

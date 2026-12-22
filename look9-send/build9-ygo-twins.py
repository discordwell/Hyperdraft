"""Yu-Gi-Oh!: two true duels that look the same to the guest's seat must give the same words for the same seed (a clock that counts its own calls).
build9-ygo-twins.py <tree> <seconds> <seed> [leak]"""
import sys, time as real, random, difflib
sys.path.insert(0, sys.argv[1]); SECS, SEED, HOW = float(sys.argv[2]), int(sys.argv[3]), (sys.argv[4:] or [""])[0]
from collections import Counter
from dataclasses import replace
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table import thinking
from src.ai.yugioh import guide, sense
from src.ai.yugioh.port import SEATS, move_id
from src.engine import yugioh_core as Y
import src.table.games.yugioh as mod
class Clock:
    t = 0.0
    def monotonic(self): Clock.t += 4e-3; return Clock.t
    def __getattr__(self, n): return getattr(real, n)
thinking.time = mod.time = Clock()
R = table_game("yugioh"); rng = random.Random(SEED); ids = [x.id for x in R.decks()]
if HOW == "leak":
    def true(d, seat, r): n = d.copy(); n.plain = True; return n
    guide.dealt = true
def twin(game, me):
    g = game.copied(); d = g.duel; foe = 1 - me; d.name = dict(d.name); d.seed = rng.getrandbits(64)
    rng.shuffle(d.deck[me])
    downs = [b for b in d.back[foe] if b is not None and not b.up and b.id not in d.known]
    mons = [m for m in d.field[foe] if m is not None and m.pos == Y.SET and m.id not in d.known and m.owner == foe]
    loose = [c for c in d.hand[foe] + d.deck[foe] if c not in d.known]
    ds = [i for i, c in enumerate(d.deck[foe]) if c not in d.known]
    pool = [d.name[c] for c in loose] + [d.name[x.id] for x in downs + mons]; rng.shuffle(pool); n = 0
    def take(x, ok):
        i = next((i for i, c in enumerate(pool) if ok(Y.CARDS[c])), None)
        if i is None: return False
        nonlocal n; c = pool.pop(i); n += c != d.name[x.id]; d.name[x.id], x.card = c, Y.CARDS[c]; return True
    for b in downs:
        if not take(b, lambda c: c.kind != Y.MONSTER and c.sub != "field" and Y.may_be(c, b)): return None, 0
    for m in mons:
        if not take(m, lambda c: c.kind == Y.MONSTER and Y.tributes(c) == 0): return None, 0
    for c, name in zip(loose, pool): n += d.name[c] != name and c in d.hand[foe]; d.name[c] = name
    g.plays[foe] = {"?": 1}
    return g, n
n = bad = hidden = lines = sure = none = downs = 0; kinds = Counter(); end = real.monotonic() + SECS
def words(c, own, game):
    c = Seat(c.match, Guest("BCDF-2345"))  # what it has been told already is part of a report
    c.match.now = replace(c.match.now, game=game, moves=tuple(R.hand.legal(game, R.hand.decision(game)))); Clock.t = 0.0; c.weighed = (-1, [])
    out = [thinking.think(c, 4.0, own), c.report(), R.hidden(game, c.seat, SEATS[1 - SEATS.index(c.seat)]), str(R.unseen(game, c.seat, SEATS[1 - SEATS.index(c.seat)])), R.listed(c.match.legal(c.seat))]
    out += [str([(w.tries, round(w.won, 9), w.unsure, w.sure, [m.id for m in w.line]) for w in c.weighed[1]])]
    for m in tries: out.append(c.attempt(m))
    for w in c.weighed[1][:4]: out.append(c.attempt([m.id for m in w.line])); out.append(str(thinking.doubt(c, w.line)))
    return "\n".join(out)
while real.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids); me = rng.randint(0, 1)
    m = Match("0" * 16, Setup("yugioh", (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345")); stop = rng.randint(0, 90)
    if rng.random() < .3: m.game.duel.lp[:] = [rng.randint(500, 3000), rng.randint(500, 3000)]
    while m.ended is None and (len(m.log) < stop or not c.mine or not c.worth_thinking()):
        ok = [x.id for x in m.legal(m.mover) if not x.disabled_reason]; pick = rng.choice(ok)
        if rng.random() < .75: pick = move_id(sense.quick(m.game.duel, rng))
        m.act(pick if pick in ok else rng.choice(ok), m.mover)
    if m.ended is not None: continue
    A = m.game; B, k = twin(A, SEATS.index(c.seat))
    if B is None: none += 1; continue
    assert R.board(A, c.seat) == R.board(B, c.seat), "the twins do not look alike"
    here = [x for x in m.legal(c.seat) if not x.disabled_reason]
    tries = [[x.id] for x in rng.sample(here, min(4, len(here)))] + [["nonsense here"], ["End turn", "End turn"]]
    own = [o for o in [tuple(m.ahead([rng.choice(here).id], c.seat)["moves"])] if o]; now = m.now; kinds[A.duel.ask.kind] += 1
    x = words(c, own, A); y = words(c, own, B); m.now = now
    n += 1; hidden += k; lines += x.count("as moves"); sure += "WINS THIS TURN" in x; downs += x.count("face-down monster, likeliest") + x.count("answers an attack")
    if x != y:
        bad += 1
        if bad <= 3: print("DIFFERENT", a, b, "seat", me, len(m.log), A.duel.ask.kind, "\n".join(list(difflib.unified_diff(x.split("\n"), y.split("\n"), lineterm="", n=0))[:14])[:1800])
print("yugioh", HOW, n, "twins,", hidden, "hidden cards changed,", downs, "face-down told,", lines, "lines,", sure, "sure wins,", dict(kinds), "no twin", none, "; different words:", bad)

"""read.py SNAP SEED A B [levelA levelB]: one match of cloud.py's (same seed, same play) in words: at each turn's start both boards and the hand, then the moves."""
import os, random, sys
snap, seed, a, b = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; lv = (sys.argv[5:7] + ["hard", "hard"])[:2]
os.environ["SNAP"] = "../../pk-even/snap/" + snap; sys.path.insert(0, os.path.expanduser("$LEAD/reports/even"))
import pokemon as G
C, K, P = G.C, G.K, G.P
from src.ai.pokemon.port import words
lists = ((a, G.DECKS[a]), (b, G.DECKS[b]))
cards, piles = K.dealt_cards(tuple([c for c, n in x.items() for _ in range(n)] for _, x in lists), seed)
g = C.new_game(cards, piles, seed); ms = [G.mind(lv[i], i, seed * 2 + 1 + i) for i in (0, 1)]
short = lambda n: n.replace(" Energy", "").replace("Professor's ", "").replace("Buddy-Buddy ", "").replace("Technical Machine: Evolution", "TM Evo")
def mon(m):
    return f"{g.face(m).name} {g.left(m)}/{g.left(m)+m.damage}" + ("[" + "".join(g.letters(m)) + "]" if m.energy else "") + (f"+{short(cards[m.tool].name)}" if m.tool else "")
def side(i):
    s = g.seats[i]; return f"P{len(s.prizes)} D{len(s.deck)}  {mon(s.active) if s.active else '-'} | " + ", ".join(mon(m) for m in s.bench)
t = -1; k = 0
print(f"{a} (0) v {b} (1), seed {seed}")
while (d := P.PORT.decision(g)) is not None and g.turn < 120 and k < 4000:
    i = P.SEATS.index(d.seat); k += 1
    if g.turn != t and g.phase == "main":
        t = g.turn; me = g.mover
        print(f"\n== turn {t}: {(a, b)[me]}" + (f"   [{g.stadium_name()}]" if g.stadium else "")); print("   own ", side(me)); print("   foe ", side(1 - me)); print("   hand", ", ".join(short(cards[c].name) for c in g.seats[me].hand))
    act = ms[i].decide(g, d, P.PORT); mv = next((m for m in C.moves(g) if "|".join(m) == act.id), None)
    tr = [x for x in getattr(ms[i], "tried", []) if x.won]
    more = f"   ({tr[0].mean:.2f}" + (f"; {words(g, i, tr[1].move)} {tr[1].mean:.2f}" if len(tr) > 1 else "") + ")" if tr else ""
    if len(C.moves(g)) > 1: print(("   " if i == g.mover else "   <answer> ") + (words(g, i, mv) if mv else act.id) + more)
    P.PORT.apply(g, act)
print("\nwon by", None if g.winner is None else (a, b)[g.winner], g.cause, "turn", g.turn, "prizes left", [len(s.prizes) for s in g.seats])

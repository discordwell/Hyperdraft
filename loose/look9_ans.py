import sys, random, time; sys.path.insert(0, sys.argv[1])
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
G = sys.argv[2]; R = table_game(G); rng = random.Random(int(sys.argv[3])); ids = [d.id for d in R.decks()]
from src.ai.yugioh import sense; from src.ai.yugioh.port import move_id
end = time.monotonic() + float(sys.argv[4]); waits = on = wrong = 0; ex = []
while time.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids); me = rng.randint(0, 1)
    m = Match("0" * 16, Setup(G, (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345"))
    while m.ended is None and len(m.log) < 200:
        if c.mine:
            if c.rest:
                since = [s for s in m.seen[c.seat] if s.n > left and s.by == "foe"]
                played, stop = c.answered(); waits += 1
                if played:
                    on += 1
                    if any(s.kind not in R.lets for s in since): wrong += 1; ex.append([(s.kind, s.label) for s in since] + played)
                if not c.mine or m.ended: 
                    left = m.seen[c.seat][-1].n; continue
            q = move_id(sense.quick(m.game.duel, rng)); ok = [x.id for x in m.legal(c.seat) if not x.disabled_reason]
            q = q if q in ok else rng.choice(ok)
            att = [i for i in ok if i.startswith(("attack", "set", "summon", "end")) and i != q]; rng.shuffle(att)
            left = m.seen[c.seat][-1].n; c.make([q, *sorted(att, key=lambda i: i.startswith("end"))][:4]); 
            if c.rest: left = m.seen[c.seat][-1].n
        else:
            ok = [x.id for x in m.legal(m.mover) if not x.disabled_reason]; q = move_id(sense.quick(m.game.duel, rng)); m.act(q if q in ok else rng.choice(ok), m.mover)
print("lines that waited", waits, "went on", on, "of them after a real answer", wrong, ex[:4])

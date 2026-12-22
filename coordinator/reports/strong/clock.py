"""How long think(4 s), lines(1.2 s) and one play_out take, by game, at positions of real matches. clock.py GAME... """
import sys, os, time, random, contextlib, io
sys.path.insert(0, os.getcwd())
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.match import Match
    from src.table.guest import Guest, Seat, new_code
    from src.table import thinking
from src.ai.core.fork import fork_for_seat
SECS = float(os.environ.get('SECS', 4))
for name in sys.argv[1:]:
    with contextlib.redirect_stdout(io.StringIO()): rules = table_game(name)
    rng, got = random.Random(5), {'think': [], 'lines': [], 'play': [], 'n': []}
    until = time.monotonic() + float(os.environ.get('FOR', 60))
    s = 0
    while time.monotonic() < until and len(got['think']) < 14:
        s += 1; decks = [d.id for d in rules.decks()]
        for _ in range(50):
            pair = (rng.choice(decks), rng.choice(decks))
            if rules.seat_for(pair[0]) is None or rules.seat_for(pair[0]) != rules.seat_for(pair[1]): break
        if rules.seat_for(pair[0]) == 1: pair = pair[::-1]
        m = Match(f's{s}', Setup(name, pair, None, 'regular', s, guest=0))
        chair = Seat(m, Guest(new_code())); seat = chair.seat
        bot = rules.bot(seat, pair[0], 'regular', s)
        stop = rng.randrange(4, 60)
        while m.ended is None and time.monotonic() < until:
            if m.mover == seat:
                stop -= 1
                if stop <= 0 and chair.worth_thinking(): break
                d = m.rules.port.decision(m.game); a = bot.decide(m.game, d, m.rules.port)
                try: bad = m.act(a.id, seat)
                except Exception: bad = True
                if bad:
                    a = rng.choice([x for x in m.legal(seat) if not x.disabled_reason]); m.act(a.id, seat)
            else:
                if not m.foe_step() and m.mover != seat: break
        if m.ended is not None or m.mover != seat: continue
        t = time.monotonic(); lines = rules.lines(m.game, seat, chair.deck, SECS * 0.3, 1); got['lines'].append(time.monotonic() - t); got['n'].append(len(lines))
        for k in range(2):
            w = fork_for_seat(m.game, seat, rules.port, random.Random(k)); t = time.monotonic(); rules.play_out(w, seat, k); got['play'].append(time.monotonic() - t)
        t = time.monotonic(); said = thinking.think(chair, SECS); got['think'].append(time.monotonic() - t)
    line = f"{name:12}"
    for k in ('think', 'lines', 'play'):
        x = got[k]; line += f" {k} mean {sum(x)/max(1,len(x)):.2f} worst {max(x, default=0):.2f};"
    print(line, 'lines', sum(got['n']) / max(1, len(got['n'])), 'positions', len(got['think']), flush=True)

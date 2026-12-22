"""Plays matches with our bot in the person's seat until a deck is nearly gone; keeps the first where a move takes the last card, and the first with none left."""
import sys, time, uuid, dataclasses
sys.path.insert(0, '.')
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
game, until, got = sys.argv[1], time.monotonic() + float(sys.argv[2]), {}
rules = table_game(game)
def left(b):
    y = b['you']
    for k in ('library', 'deck', 'draw'):
        v = y.get(k)
        if isinstance(v, int): return v
        if isinstance(v, list): return len(v)
    return None
seed, played, least = 0, 0, 999
while time.monotonic() < until and len(got) < 2:
    seed += 1
    a, b = rules.first_match()
    s = rules.seat_for(a); at = s if s is not None else 0
    decks = (a, b) if at == 0 else (b, a)
    m = Match(uuid.uuid4().hex[:16], Setup(game, decks, at, 'regular', seed, {}, None))
    bot = rules.bot(m.you, a, 'regular', seed)
    for _ in range(1500):
        if m.ended is not None or time.monotonic() > until: break
        if m.turn_of == 'foe':
            m.foe_step(); continue
        n = left(m.board())
        if n is None: print(game, 'no count', list(m.board()['you'])); sys.exit()
        least = min(least, n)
        if n == 0 and 'empty' not in got:
            got['empty'] = m.id; store.save(m); m0 = m.id; print(game, 'empty', m0, 'seed', seed, 'turn', m.board()['turn'], flush=True)
        if 0 < n <= 3 and 'last' not in got:
            for mv in m.legal():
                if mv.disabled_reason: continue
                p = m.preview(mv.id)
                if p.get('ok') and left(p['board']) == 0:
                    got['last'] = m.id; store.save(m); print(game, 'last', m.id, 'move', mv.id, mv.label, 'left', n, 'turn', m.board()['turn'], flush=True)
                    break
            if 'last' in got: 
                break
        d = rules.port.decision(m.game)
        try: mv = bot.decide(m.game, d, rules.port).id
        except Exception as e: mv = None
        ok = [x.id for x in m.legal() if not x.disabled_reason]
        if mv not in ok:
            named = m._named(mv) if mv else None
            mv = named.id if named and named.id in ok else ok[-1]
        if m.act(mv) is not None: m.act(ok[-1])
    played += 1
print(game, 'played', played, 'fewest left', least, got, flush=True)

"""lay.py <game> won|lost|gave-up <port> : lays a match that is over where the server of that port finds it, and prints its id. A match is
played by two bots once a game and kept; both seats of it can be looked from, so it is won and lost."""
import dataclasses, glob, json, random, sys, time, uuid
from pathlib import Path
from src.table.game import Setup
from src.table.match import Match
from src.table import store
from src.server.routes.table import table_game
game, how, port = sys.argv[1:4]
KEPT, FOLDER = Path.home() / 'lab/ends/matches', Path(f'/tmp/hd-table-{port}')
FOLDER.mkdir(exist_ok=True)

def setup_of(r, you): s = dict(r['setup']); s['decks'] = tuple(s['decks']); s['you'] = you; return Setup(**s)
def play(seed):
    rules = table_game(game); y, f = rules.first_match()
    m = Match(uuid.uuid4().hex[:16], Setup(game, (y, f) if rules.seat_for(y) in (None, 0) else (f, y), None, 'regular', seed, {}, None)); t0 = time.time()
    while m.ended is None and time.time() - t0 < 200: m.foe_step()
    if m.ended is None: return None
    r = {'game': game, 'seed': seed, 'out': dataclasses.asdict(m.ended), 'log': m.log, 'setup': {**dataclasses.asdict(m.setup), 'you': 0}}
    (KEPT / f'{game}-{seed}.json').write_text(json.dumps(r)); return r

def lay(r, seated=True):
    """Its id where the server finds it, or None. Magic counts its cards by who sits there: such a match is made again with two bots, and one looks over seat 0."""
    id = uuid.uuid4().hex[:16]; out = r['log']; log = out if how != 'gave-up' else out[:max(4, len(out) * 2 // 3)]
    try:
        if seated:
            whole = Match.replay(id, setup_of(r, 0), out); won = whole.seats.index(whole.ended.winner); you = won if how == 'won' else 1 - won
            log = log + ([f'concede:{you}'] if how == 'gave-up' else []); s = dataclasses.asdict(setup_of(r, you))
            (FOLDER / f'{id}.json').write_text(json.dumps({'id': id, 'setup': s, 'guest': None, 'log': log, 'moves': log, 'over': False})); return id
        m = Match.replay(id, setup_of(r, None), log)
        if how == 'gave-up': m.concede(m.seats[0])
        elif (m.ended.winner == m.seats[0]) != (how == 'won'): return None
        m.setup = dataclasses.replace(m.setup, you=0); store.save(m, FOLDER); return id
    except Exception as e: print(type(e).__name__, str(e)[:120], file=sys.stderr); return None

kept = [json.loads(f.read_text()) for f in sorted(KEPT.glob(f'{game}-*.json'), key=lambda p: random.random())]; kept = [r for r in kept if r['out']['winner']]
id = next((i for seated in (True, False) for r in kept if (i := lay(r, seated))), None)
for seed in range(40, 50):
    if id: break
    r = play(seed); id = r and r['out']['winner'] and (lay(r) or lay(r, False))
if not id: sys.exit(f'no match of {game} came to an end')
print(id)

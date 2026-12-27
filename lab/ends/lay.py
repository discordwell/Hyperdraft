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

def lay(r):
    """Its id where the server finds it, or None. The same moves are made again with the person in either seat, or in none: in some games who sits there changes what the cards are called."""
    log = r['log'] if how != 'gave-up' else r['log'][:max(4, len(r['log']) * 2 // 3)]
    for seat in (0, 1, None):
        id = uuid.uuid4().hex[:16]
        try: m = Match.replay(id, setup_of(r, seat), log)
        except Exception as e: print(game, seat, type(e).__name__, str(e)[:120], file=sys.stderr); continue
        if how == 'gave-up' and not m.ended: m.concede(m.you)
        if not m.ended or m.ended.winner is None or (m.ended.winner == m.you) != (how == 'won'): continue
        m.setup = dataclasses.replace(m.setup, you=m.seats.index(m.you)); store.save(m, FOLDER); return id

kept = [json.loads(f.read_text()) for f in sorted(KEPT.glob(f'{game}-*.json'), key=lambda p: random.random())]
id = next((i for r in kept if (i := lay(r))), None)
for seed in range(40, 50):
    if id: break
    r = play(seed); id = r and lay(r)
if not id: sys.exit(f'no match of {game} came to an end')
print(id)

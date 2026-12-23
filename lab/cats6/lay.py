"""lay.py <port> <file>|<seed> <you> <moves>: lays a match of Cats after so many moves where the server of that port finds it, and prints its id. A seed: two bots play it, as in find.py."""
import dataclasses, json, random, sys, uuid
from pathlib import Path
from src.table.game import Setup
from src.table.match import Match
from src.table import store
from src.cards.cats.house import DECKS
port, what, you, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
FOLDER = Path(f'/tmp/hd-table-{port}'); FOLDER.mkdir(exist_ok=True)
if what.isdigit():
    rng = random.Random(int(what)); decks = tuple(rng.sample([d.name for d in DECKS.values()], 2))
    m = Match(uuid.uuid4().hex[:16], Setup('cats', decks, None, 'regular', int(what), {}, None))
    while m.ended is None: m.foe_step()
    setup, log = dataclasses.replace(m.setup, you=you), m.log
else:
    r = json.loads(Path(what).read_text()); s = {**r['setup'], 'you': you}; s['decks'] = tuple(s['decks']); setup, log = Setup(**s), r['log']
m = Match.replay(uuid.uuid4().hex[:16], setup, log[:n] if n else log); store.save(m, FOLDER); print(m.id)

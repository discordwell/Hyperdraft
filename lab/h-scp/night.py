import sys, time, json
sys.path.insert(0, '~/wt/h-scp')
from pathlib import Path
from src.table import store
from src.table.match import Match
from src.table.games.scp import night, left
MATCH = Path('/tmp/hd-table-8414')
for mid in sys.argv[1:]:
    setup, record = store.setup_of(mid, MATCH), json.loads((MATCH / f'{mid}.json').read_text())
    m = Match.replay(mid, setup, record['log'])
    s = m.game.site
    t = time.perf_counter(); n = night(s); d = time.perf_counter() - t
    print(mid, 'hand', len(s.hand[1]), len(s.hand[0]), n, f'{d*1000:.2f} ms', s.to_move())

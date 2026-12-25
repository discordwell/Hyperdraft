import sys, random; sys.path.insert(0, '.')
from src.engine import finance_core as C, kindling_core as K
from src.ai.finance import search as S
from tests.table.finance_floor import table
print(C.__file__[-6:], S.__file__[-6:], K.__file__[-6:])
f = table(["Fox", "Stag", "Hare", "Lone Wolf", "Unicorn", "Pilot Fish", "Cash Cow"], ["Fox", "Hare"], cash=10)
try: print('attack_sets', len(S.attack_sets(f, 0)), max(map(len, S.attack_sets(f, 0))))
except Exception as e: print('attack_sets BROKE', type(e), e)
from src.table.game import table_game, Setup
G = table_game("kindling"); P = G.port
from collections import Counter
seen, broke = Counter(), Counter()
import inspect
names = [n for n, _ in inspect.getmembers(K) if 'eat' in n.lower()]; print(names)
decks = [d["id"] if isinstance(d, dict) else getattr(d, "id", d) for d in getattr(G, "decks", lambda: [])()] if callable(getattr(G, "decks", None)) else None
from tests.table.matches import setup
for seed in range(60):
    d = G.deal(setup("kindling", seed)); g = d.game; r = random.Random(seed)
    for _ in range(140):
        q = P.decision(g)
        if q is None: break
        a = [x for x in P.legal(g, q) if not x.disabled_reason]
        ghosts = [x for x in a if 'ghost' in (x.label or '').lower() or 'Wake' in (x.label or '')]
        m = r.choice(ghosts or a)
        try: P.apply(g, m); seen[m.kind] += 1; seen['ghostly'] += bool(ghosts)
        except Exception as e: broke[(type(e).__name__, str(e)[:120], m.label)] += 1; break
print(dict(seen)); print('broke', dict(broke))

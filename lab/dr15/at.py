import os, sys, json
sys.path.insert(0, '~/lab/dr15/old')
from src.table.store import _setup
from src.table.match import Match
d = json.load(open(f'~/lab/dr15/kept/{sys.argv[1]}.json')); S = _setup(d); log = d['log']; want = int(sys.argv[2])
lo = None
for k in range(1, len(log) + 1):
    m = Match.replay('x', S, log[:k]); n = m.steps_of(m.you)[-1].n if hasattr(m, 'steps_of') else m._seen[m.you][-1].n if hasattr(m, '_seen') else None
    if n is None: print([a for a in dir(m) if 'step' in a or 'seen' in a]); break
    if n >= want - 4 and n <= want + 2: print(k - 1, n, json.dumps(log[k - 1])[:120])
    if n > want + 2: break

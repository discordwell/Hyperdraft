import sys, traceback
sys.path.insert(0, '~/wt/evening-frame'); sys.path.insert(0, '~/wt/evening-frame/scripts/table')
import src.engine.faults as F
from ends import played
import src.cards.scp.thieves as T, src.cards.scp.guards as G
import src.table.match as M
real = {'n': 0}
o = M.Match._take
def take(self, move):
    real['on'] = move.id
    try: return o(self, move)
    finally: real['on'] = None
M.Match._take = take
old = traceback.format_exc
p = played(sys.argv[1], int(sys.argv[2]))
for s in p['steps']:
    if s['kind'] in ('fault', 'broke') or 'broke' in str(s['label']).lower() or 'skipped' in str(s['label']).lower(): print('STEP', s['n'] if 'n' in s else '', s['kind'], s['label'])

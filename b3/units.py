import os, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
from combat_probe import snap
from src.ai.mtg import combat as C
from src.ai.mtg.worth import SCORE as S
real = C._crack_back
log=[]
def crack(sn, score, prune, ceiling, work=None):
    w = work or C._Work(None); a=w.spent; t=time.process_time()
    r = real(sn, score, prune, ceiling, w); log.append((w.spent-a, round(time.process_time()-t,2), prune is None, work is None)); return r
C._crack_back = crack
for c in ((10,10,1,2),(8,8,1,2),(8,12,2,0),(8,8,0,2)):
    log.clear(); t=time.process_time(); p=C.plan_attack(snap(c[3],*c[:3]), S); print(c, round(time.process_time()-t,2), 'work', p.work, 'tried', p.tried, 'solved', p.solved, 'out', p.budget_out)
    print('   cracks', len(log), 'worst', sorted(log, reverse=True)[:6], 'margin total', sum(l[0] for l in log if l[3]), round(sum(l[1] for l in log if l[3]),2))

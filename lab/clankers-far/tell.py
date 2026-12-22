import json,sys
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
W=[r for r in R if r['win'] is not None]; m={(r['k']) for r in R}
print(len(m),'matches',len(R),'turns; sure wins',len(W),'taken',sum(r['won'] for r in W),'| won without one',sum(r['won'] and r['win'] is None for r in R),'| search ran out',sum(r['short'] and r['win'] is None for r in R))
D=[r for r in R if r.get('dead')]
A=[r for r in D if r['stop']]
I=[r for r in R if r.get('idle') and not r.get('dead')]
print('ended the turn dead',len(D),'of which could be stopped',len(A),'not',len(D)-len(A),'(ran out',sum(r['stop_short'] and not r['stop'] for r in D),') | threatened when idle and stopped it',len(I),'| dead but not when idle',sum(not r['idle'] for r in A))
print('time',max(r['t'] for r in R),max(r.get('t2',0) for r in R), sum(r['t']+r.get('t2',0) for r in R))

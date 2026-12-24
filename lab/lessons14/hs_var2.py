import sys,json,copy; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
full=L.lesson_of('hearthstone'); foe=sys.argv[1]; seeds=range(1,int(sys.argv[2])+1)
def var(stones,rest):
    d=copy.deepcopy(full); d['steps'][4]['if']={'you.stones':stones}
    if not rest:
        for s in d['steps']: s['else']=[e for e in s.get('else',[]) if e['do'].get('kind') not in ('play','power','attack','end') or e['do'].get('card')=='it']
    return d
for stones in (3,4,5):
  for rest in (0,):
    L.lesson_of=lambda g,d=var(stones,rest):d
    r=[]
    for s in seeds:
        good,turn,why=L.after_lesson('hearthstone',s,s,('Paladin',foe))
        if why is None: r.append(good)
    print(f"{foe} stones {stones} rest {rest}: {sum(r)} of {len(r)}",flush=True)

"""Which part of the lesson loses the match: variants over the first deals in which it can be followed."""
import sys,json; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
full=L.lesson_of('hearthstone'); foe=sys.argv[1]; seeds=range(1,int(sys.argv[2])+1)
import copy
def var(f):
    d=copy.deepcopy(full); f(d); return d
def norest(d):
    for s in d['steps']: s['else']=[e for e in s.get('else',[]) if e['do'].get('kind') not in ('play','power','attack','end') or e['do'].get('card')=='it']
def noattack(d):
    for s in d['steps']: s['else']=[e for e in s.get('else',[]) if e['do'].get('kind') not in ('attack',)]
def cutto(k):
    def f(d): norest(d); d['steps']=d['steps'][:k]
    return f
V={'as it is':lambda d:None,'no rest':norest,'no attack line':noattack,'no rest, 4':cutto(4),'no rest, 3':cutto(3),'no rest, 1':cutto(1)}
for name,f in V.items():
    L.lesson_of=lambda g,d=var(f):d
    r=[]
    for s in seeds:
        good,turn,why=L.after_lesson('hearthstone',s,s,('Paladin',foe))
        if why is None: r.append(good)
    print(f"{name}: {sum(r)} of {len(r)}",flush=True)
r=[]
for s in seeds:
    r.append(L.played_on(L.sit('hearthstone','regular',s,('Paladin',foe)),s)[0])
print('from the start',sum(r),'of',len(r))

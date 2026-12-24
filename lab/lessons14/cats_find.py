"""cats_find.py <from> <to> <you> <foe>...: deals whose first two rounds are plain: they lead, both cats come home, you lead, both go to one house."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from collections import Counter
from tests.table import lesson_play as L
a,b,me,*foes=sys.argv[1:]
class No(Exception): pass
why=Counter()
def one(seed,d):
    n=[0]; said=[]
    def total(b): return [sum(b[w]['counts'].values()) for w in ('you','foe')]
    def sense(m,moves,told):
        b=m.board(); k=n[0]; n[0]+=1; t=b['trick']; T=total(b)
        if k==0:
            if b['leader']!='foe' or 'takes both' not in told or (b['cards'][t['lead']]['breed']=='sneaky'): raise No('first '+b['leader']+' '+(b['cards'][t['lead']]['breed'] if t and t['lead'] else 'x')+' '+told[:20])
        elif k==1:
            if b['phase']!='lead' or b['leader']!='you' or T!=[2,0]: raise No(f'second {T} {b["phase"]} {b["leader"]} '+'')
        elif k==2:
            if b['phase'] not in ('lead','answer') or T not in ([4,0],[2,2]): raise No('third')
    try:
        if L.play('cats','regular',seed,said.append,sense=sense,decks=d) is not None: raise No('not to the end')
    except No as e: why[str(e)]+=1; return None
    w,s=(sum(L.after_lesson('cats',i,seed,d,x)[0] for i in range(12)) for x in (0,1/6))
    if w<9: why['lost']+=1; return None
    first='4' if False else ''
    return f'{seed} {d[1]} PLAIN, won {w} and {s} of 12 | '+' / '.join(x.strip() for x in said)
for f in foes:
    for s in range(int(a),int(b)+1):
        if r:=one(s,(me,f)): print(r,flush=True)
    print(f,why,flush=True); why.clear()

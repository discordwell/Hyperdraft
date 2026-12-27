import json, random, sys, time
sys.path.insert(0,'~/wt/cats')
from src.ai.cat_house import bot as B; from src.ai.cat_house.judge import Judge
from src.table import store; from src.table.match import Match
d=json.load(open('~/lab/cats15/2fafdea2d6c94922.json'))
for k in (1,6,11,16):
    h=Match.replay('x'*16,store._setup(d),d['log'][:k]).now.game; me=B.E.to_move(h)
    out=[]
    for j in (None,1):
        t=time.process_time(); B.search(h.copy(),me,2000,random.Random(1),None,Judge(h) if j else None); out.append(round((time.process_time()-t)*5,2))
    print(k,'round',h.round,'cpu s for 10000 looks: without',out[0],'with judge',out[1])

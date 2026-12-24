"""dump.py game seed moves -> board json of a random match (bots of the test), for looking at shapes"""
import sys, json, random
sys.path.insert(0,'~/wt/wiki-frame')
from tests.table.test_match import begin, walk
g,seed,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
m=begin(g,seed); walk(m, random.Random(seed), n)
while m.foe_step(): pass
b=m.board()
json.dump({"board":b,"moves":[{k:getattr(a,k,None) for k in ("id","label","kind","source","targets","disabled_reason")} for a in m.legal()], "over":m.ended is not None}, open(f'~/lab/under16/{g}.json','w'),indent=1,default=str)
def shape(x,d=0):
    if isinstance(x,dict):
        return {k:shape(v,d+1) for k,v in x.items()} if d<3 else '{..}'
    if isinstance(x,list): return [len(x)]+[shape(x[0],d+1)] if x else []
    return x if not isinstance(x,str) or len(x)<40 else x[:40]
s={k:v for k,v in b.items() if k!='cards'}
print(g, json.dumps(shape(s),default=str)[:3500])
c=next(iter(b['cards'].values())); print('   card:', json.dumps(shape(c),default=str)[:900])

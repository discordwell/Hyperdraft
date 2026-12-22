import base,sys,json,time
from base import *
from src.ai.clankers import win as W
R=[json.loads(l) for l in open(sys.argv[1])]; U={(u['k'],u['turn']):u for l in open('gen1.jsonl') for u in json.loads(l)['turns']}
for r in R:
    if r['kind']!='death' or not r['out'][0]['dead']: continue
    u=U[r['k'],r['turn']]; me=u['seat']; s=up(u['start']); b=B.Bot(C.SEATS[me],B.HARD,random.Random(1)); w=b._dealt(s); found=b._plans(w); best=b._unlike(s,found)
    d=W.Danger(1-me,3000,lambda:False); t=time.time(); res=[b._loses(s,x.moves,d) for x in best]; t1=time.time(); res2=[b._loses(s,m,d) for _,m in found]
    print(r['k'],r['turn'],r['deck'],'best',res,round(t1-t,2),'found',len(found),'safe',res2.count(False),round(time.time()-t1,2))

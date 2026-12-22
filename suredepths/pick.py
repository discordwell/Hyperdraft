import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
xs={g['seed']:g for f in ('g0','g1') for l in open(f'/tmp/suredepths/out/{f}.jsonl') for g in [json.loads(l)]}
for sd,tn in ((139255487,13),(28776144,14),(746816203,20),(974357998,12),(1040035204,12),(497201270,15),(775220168,15),(804473397,15)):
    for start,log,end,after in turns(xs[sd]):
        if start.turn!=tn: continue
        me=start.active; res={}
        for k in ('old:hard','new:hard'):
            res[k]=[]
            for i in range(4):
                s=start.copy(); b=new_bot(k,me,i,False); n=0
                while s.winner is None and s.turn==tn:
                    if C.to_move(s)==me: C.do(s,ask(b,s)); n+=1
                    else: C.do(s,T.quick_move(s))
                res[k].append((s.winner==me,n))
        print(sd,tn,xs[sd]['d'],len(start.boats),len(start.sides[me].hand),res)

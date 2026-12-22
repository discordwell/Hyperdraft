import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
xs={g['seed']:g for l in open('/tmp/suredepths/out/g1.jsonl') for g in [json.loads(l)]}
for sd,tn in ((42782791,11),(15061276,17),(243149669,12),(732036016,12),(404546736,20),(838159830,10),(497201270,14)):
    for start,log,end,after in turns(xs[sd]):
        if start.turn!=tn: continue
        me=start.active; res={}
        for k in ('old:hard','new:hard'):
            res[k]=[]; t=time.time()
            for i in range(5):
                s=start.copy(); b=new_bot(k,me,i,False); last=s
                while s.winner is None and s.turn==tn:
                    if C.to_move(s)==me: last=s.copy(); C.do(s,ask(b,s))
                    else: s=T.answered(s)
                res[k].append('win' if s.winner==me else 'DEAD' if dead(last,5000)[1] else 'ok')
            res[k].append(round((time.time()-t)/5,2))
        print(sd,tn,xs[sd]['d'],'me',me,len(start.boats),'boats',len(start.sides[me].hand),res,flush=True)

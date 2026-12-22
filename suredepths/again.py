"""again.py GAMES COUNTED KINDS K PROCS OUT [all]   each bot plays the same turns again: the ones with a sure win or a death in sight that can be stopped (all: every turn)"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
rows={(r['seed'],r['turn'],r['kind']):r for f in a[1].split(',') for l in open(f) for r in [json.loads(l)]}
kinds=a[2].split(','); K=int(a[3]); every=len(a)>6
def turn(kind,start,seed):
    s=start.copy(); me=s.active; b=new_bot(kind,me,seed); b.clock.begin(); t=time.time(); last=s
    while s.winner is None and s.turn==start.turn:
        if C.to_move(s)==me: last=s.copy(); C.do(s,ask(b,s))
        else: C.do(s,T.quick_move(s))
    t=time.time()-t; won=s.winner==me and s.turn==start.turn
    if won: return True,False,t
    if s.winner is not None: return False,True,t
    return False,dead(last,5000)[1],t
def one(x):
    out=[]
    for start,log,end,after in turns(x):
        r=rows.get((x['seed'],start.turn,x['kinds'][start.active]),{})
        if not every and not r.get('sure') and not r.get('save'): continue
        q=dict(seed=x['seed'],d=x['d'],turn=start.turn,sure=bool(r.get('sure')),threat=bool(r.get('threat')),save=bool(r.get('save')))
        for k in kinds: q[k]=[turn(k,start,100+i) for i in range(K)]
        if not q['save'] and not q['threat'] and any(z[1] for k in kinds for z in q[k]):
            s=Saver(start,1500,2000); q['save']=s.line(s.j.root) is not None
        out.append(q)
    return out
if __name__=='__main__':
    xs=[json.loads(l) for f in a[0].split(',') for l in open(f)]; t0=time.time()
    with get_context('fork').Pool(int(a[4])) as p: r=[q for o in p.imap_unordered(one,xs) for q in o]
    with open(a[5],'w') as f:
        for q in r: f.write(json.dumps(q)+'\n')
    print(len(r),'turns',f'{time.time()-t0:.0f} s')
    for k in kinds:
        w=[z for q in r if q['sure'] for z in q[k]]; d=[z for q in r if q['save'] and q['threat'] for z in q[k]]; m=[z for q in r if q['save'] and not q['threat'] for z in q[k]]; t=sorted(z[2] for q in r for z in q[k])
        print(f"{k:12} sure wins taken {sum(z[0] for z in w)} of {len(w)} | deaths in sight stopped {sum(not z[1] for z in d)} of {len(d)} | brought on itself {sum(bool(z[1]) for z in m)} (of {len(m)}) | seconds a turn: mean {sum(t)/len(t):.2f} median {t[len(t)//2]:.2f} 99th {t[int(.99*len(t))]:.2f} slowest {t[-1]:.2f}")

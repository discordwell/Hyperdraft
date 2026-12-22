"""finds.py GAMES COUNTED BUDGETS PROCS   how many of the judged sure wins win.py finds, and what it costs over all turns; its line is played in 5 deals"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.ai.depths.win import Win, BLANK as WB
import src.ai.depths.win as W
sures={(r['seed'],r['turn']) for f in a[1].split(',') for l in open(f) for r in [json.loads(l)] if r['sure']}
bud=[int(b) for b in a[2].split(',')]
def holds(start,w,rng,i):
    s=start.copy(); me=start.active
    if i: T.redeal(s,me,rng)
    while s.winner is None and s.turn==start.turn:
        m=w.move(s)
        if m is None or m not in C.moves(s): return f'no move {m}'
        C.do(s,m)
        while s.shot is not None and s.winner is None: C.do(s,rng.choice(C.moves(s)))
    return s.winner==me
def one(x):
    out=[]
    for start,log,end,after in turns(x):
        for b in bud:
            w=Win(start); t=time.time(); f=w.found(start,b,lambda: False); t=time.time()-t
            bad=[c for i in range(5) for c in [holds(start,w,random.Random(i),i)] if c is not True] if f else []
            out.append((b,(x['seed'],start.turn),f,t,bad,x['d']))
    return out
if __name__=='__main__':
    xs=[json.loads(l) for f in a[0].split(',') for l in open(f)]
    with get_context('fork').Pool(int(a[3])) as p: r=[q for o in p.imap_unordered(one,xs) for q in o]
    for b in bud:
        q=[z for z in r if z[0]==b]; t=sorted(z[3] for z in q); hit={z[1] for z in q if z[2]}
        print(b,'nodes: finds',len(hit&sures),'of',len(sures),'and',len(hit-sures),'more; a turn: mean %.3f, 99th %.2f, slowest %.2f s; does not hold: %d'%(sum(t)/len(t),t[int(.99*len(t))],t[-1],sum(bool(z[4]) for z in q)))
        if b==bud[-1]: print('not found',[(z[1],z[5]) for z in q if z[1] in sures and not z[2]],'\nbroken',[(z[1],z[4][:2],z[5]) for z in q if z[4]])

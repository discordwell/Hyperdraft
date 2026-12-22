"""miss2.py COUNTED GAMES..   the sure wins that the new bot missed in play: found? with how many positions? and what does today's bot do there, 4 times on the clock, once without"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.ai.depths.win import Win
rows=[json.loads(l) for l in open(a[0])]; rows={(r['seed'],r['turn'],r['me'],tuple(r['d'])):r for r in rows if r['sure'] and not r['won'] and r['kind']=='new:hard'}
def play(start,seed,clocked):
    s=start.copy(); me=s.active; b=new_bot('new:hard',me,seed,clocked); 
    if clocked: b.clock.begin()
    out=[]
    while s.winner is None and s.turn==start.turn:
        if C.to_move(s)==me: m=ask(b,s); out.append(m.kind+('*' if b.thinker.win is not None and b.thinker.win.move(s) is not None else '')); C.do(s,m)
        else: C.do(s,T.quick_move(s))
    return s.winner==me,out
def one(x):
    out=[]
    for start,log,end,after in turns(x):
        r=rows.get((x['seed'],start.turn,start.active,tuple(x['d'])))
        if not r or x['kinds'][start.active]!='new:hard': continue
        res=[]
        for n in (1500,6000):
            t=time.time(); w=Win(start); f=w.found(start,n,lambda:False); res.append((n,f,n-w.left,round(time.time()-t,2)))
        still=[]; s=start.copy()
        for m in log:
            if C.to_move(s)==start.active and s.shot is None: still.append(Win(s).found(s,1500,lambda:False))
            if m.kind=='end': break
            C.do(s,m)
            if s.winner is not None: break
        out.append((x['seed'],start.turn,'judge',r['nodes'],len(r['line']),res,'win still there',still,[str(m.kind) for m in log],'again',[play(start,i,True)[0] for i in range(4)],play(start,9,False)))
    return out
if __name__=='__main__':
    xs=[json.loads(l) for f in a[1:] for l in open(f)]; xs=[x for x in xs if any(k[0]==x['seed'] for k in rows)]; print(len(rows))
    with get_context('fork').Pool(3) as p:
        for o in p.imap_unordered(one,xs):
            for q in o: print(*q)

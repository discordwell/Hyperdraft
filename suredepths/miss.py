"""miss.py COUNTED GAMES..   for each sure win the new bot missed: does win.py find it, with how many positions and in what time?"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.ai.depths.win import Win
rows=[json.loads(l) for l in open(a[0])]; rows={(r['seed'],r['turn']):r for r in rows if r['sure'] and not r['won'] and r['kind']=='new:hard'}
def one(x):
    out=[]
    for start,log,end,after in turns(x):
        r=rows.get((x['seed'],start.turn))
        if not r: continue
        res=[]
        for n in (1500,6000,30000):
            t=time.time(); w=Win(start); f=w.found(start,n,lambda:False); res.append((n,f,n-w.left,round(time.time()-t,2)))
        # after each own move of the log: was the win still there?
        still=[]; s=start.copy()
        for m in log:
            if C.to_move(s)==start.active and s.shot is None: still.append(Win(s).found(s,1500,lambda:False))
            C.do(s,m) if m.kind!='end' else None
            if s.winner is not None: break
        out.append((x['seed'],start.turn,r['nodes'],len(r['line']),res,still,[str(m.kind) for m in log],r['line']))
    return out
if __name__=='__main__':
    xs=[json.loads(l) for f in a[1:] for l in open(f)]; xs=[x for x in xs if any(s==x['seed'] for s,_ in rows)]
    with get_context('fork').Pool(3) as p:
        for o in p.imap_unordered(one,xs):
            for q in o: print(*q,sep='\n   ')

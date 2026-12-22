import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
import src.ai.depths.win as W
sures={(r['seed'],r['turn']) for l in open('/tmp/suredepths/out/c1.jsonl') for r in [json.loads(l)] if r['sure']}
P=[(start,x['seed']) for l in open('/tmp/suredepths/out/g1.jsonl') for x in [json.loads(l)] for start,_,_,_ in turns(x) if (x['seed'],start.turn) in sures]
W.STEP,W.MISSING=2,1
for start,sd in P:
    w=W.Win(start)
    if not w.found(start,1500,lambda:False): continue
    s=start.copy(); me=s.active; tr=[]
    while s.winner is None and s.turn==start.turn:
        m=w.move(s)
        if m is None:
            print(sd,start.turn,tr); r=w._as_seen(s); print(w.missing.get(W.place(r)), {k:v for k,v in w.shapes.items()}.keys())
            mine=W.place(r)
            for q in outs: print('DIFF',[(x,y) for x,y in zip(q[0],mine[0]) if x!=y],[(x,y) for x,y in zip(q[1:],mine[1:]) if x!=y])
            print([(b.id,b.card.name,b.depth,b.damage,b.known,b.kind if hasattr(b,'kind') else '') for b in s.boats.values()],[c.name for c in [h.card for h in s.sides[1-me].hand+s.sides[1-me].library]])
            for mv in W.different(r,C.moves(r)):
                if mv.kind=='end': continue
                print('  ',mv,[(w.missing.get(W.place(q)),q.winner) for q in w._outcomes(r,mv)])
            sys.exit()
        tr.append(m); prev=w._as_seen(s); outs=[W.place(q) for q in w._outcomes(prev,m)]; C.do(s,m)
        while s.shot is not None and s.winner is None: a=T.quick_move(s); tr.append(('answer',a)); C.do(s,a)

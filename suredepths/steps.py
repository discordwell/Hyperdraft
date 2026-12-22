"""steps.py   nodes and length of the lines found, for weights of a move made and of a point missing"""
import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
import src.ai.depths.win as W
sures={(r['seed'],r['turn']) for l in open('/tmp/suredepths/out/c1.jsonl') for r in [json.loads(l)] if r['sure']}
P=[(start,x['seed']) for l in open('/tmp/suredepths/out/g1.jsonl') for x in [json.loads(l)] for start,_,_,_ in turns(x) if (x['seed'],start.turn) in sures]
for step,miss in ((0,1),(0,3),(1,6),(1,10),(1,20),(2,20),(1,3)):
    W.STEP,W.MISSING=step,miss; hit={100:0,400:0,1500:0}; ln=0; n=0; t=time.time()
    for start,sd in P:
        w=W.Win(start); f=w.found(start,1500,lambda:False); used=1500-w.left
        if not f: continue
        for b in hit: hit[b]+=used<=b
        s=start.copy(); me=s.active; k=0
        while s.winner is None and s.turn==start.turn:
            C.do(s,w.move(s)); k+=1
            while s.shot is not None and s.winner is None: C.do(s,T.quick_move(s))
        ln+=k; n+=1
    print('step',step,'missing',miss,'found within',hit,'moves a line %.2f'%(ln/n),'%.1f s'%(time.time()-t),flush=True)

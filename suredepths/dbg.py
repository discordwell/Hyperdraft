import sys; a=sys.argv[1:]; sys.argv=['x','none','none','100','1']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.ai.depths.win import Win, _place, most as M
import src.ai.depths.win as W
xs={json.loads(l)['seed']:json.loads(l) for l in open('/tmp/suredepths/out/g1.jsonl')}
sures={(r['seed'],r['turn']) for l in open('/tmp/suredepths/out/c1.jsonl') for r in [json.loads(l)] if r['sure']}
from src.table.games.depths import board, tell
if a[0]=='more':
    for sd,x in xs.items():
        for start,log,end,after in turns(x):
            w=Win(start)
            if (sd,start.turn) not in sures and w.found(start,1500,lambda:False): print(sd,start.turn,'judge',sure(start,100000)[1],'M',M(w._as_seen(start)),'lab',most(w._as_seen(start),start.active),'need',start.boats[C.FLAG_IDS[1-start.active]].left)
else:
    x=xs[int(a[0])]
    for start,log,end,after in turns(x):
        if start.turn!=int(a[1]): continue
        w=Win(start); print(w.found(start,1500,lambda:False)); s=start.copy(); print(tell(board(DepthsGame(start),SEATS[start.active])))
        while s.winner is None and s.turn==start.turn:
            m=w.move(s); print(m)
            if m is None:
                r=w._as_seen(s); print('place known',w.missing.get(_place(r)),'root',w.missing.get(_place(w._as_seen(start))))
                for mv in C.moves(r):
                    if mv.kind=='end': print('end',W._after(r,mv).winner); continue
                    print(mv,[(w.missing.get(_place(q)),q.winner) for q in w._outcomes(r,mv)])
                break
            C.do(s,m)
            while s.shot is not None and s.winner is None: q=C.moves(s); print('   answers',q); C.do(s,q[0])

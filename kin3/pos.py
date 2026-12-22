"""positions with a win in the hand. pos.py scan IN.jsonl OUT.jsonl NODES...   at each position where a side plans anew in its own turn, the search with each budget"""
import sys,json,time,collections; sys.argv0=sys.argv; a=sys.argv[1:]; sys.argv=['x','none']
import os; sys.path.insert(0,'/tmp/kin3'); from lab import *
from src.ai.kindling.win import winning
NODES=[int(x) for x in a[3:]] if a[0]=='scan' else []
def scan(r):
    out=[]; last=None; i=-1
    for st,m in replay(r):
        i+=1; who,kind=C.to_move(st)
        if kind!='main' or who!=st.active or last==st.turn: continue   # the first position of each turn
        last=st.turn; row=dict(at=i,turn=st.turn,who=who,found=[],t=[])
        for n in NODES:
            t=time.perf_counter(); l=winning(st,n); row['t'].append(round(time.perf_counter()-t,4)); row['found'].append(None if l is None else [P.move_id(x) for x in l])
        out.append(row)
    # who won the turn: the match ended in this turn by the side to move
    for row in out: row['won']=(row['turn']==out[-1]['turn'] and r['won']==row['who'])
    return dict(d=r['d'],seed=r['seed'],log=r['log'],won=r['won'],rows=out)
if a[0]=='scan':
    rs=[json.loads(l) for l in open(a[1])]; t=time.time()
    with Pool(PROCS) as p, open(a[2],'w') as f:
        got=[]
        for x in p.imap_unordered(scan,rs): got.append(x); f.write(json.dumps(x)+'\n')
    rows=[w for x in got for w in x['rows']]; print('turns',len(rows),'matches',len(rs),round(time.time()-t),'s')
    for k,n in enumerate(NODES):
        ts=sorted(w['t'][k] for w in rows); f=[w for w in rows if w['found'][k] is not None]
        print(n,'found',len(f),'of them played',sum(w['won'] for w in f),'| won by Hard but not found',sum(w['won'] and w['found'][k] is None for w in rows),'| s median %.4f p90 %.3f p99 %.3f max %.3f'%(ts[len(ts)//2],ts[int(len(ts)*.9)],ts[int(len(ts)*.99)],ts[-1]),'| lengths',sorted(collections.Counter(len(w['found'][k]) for w in f).items()))

"""wins.py GAMES.jsonl K   from every position at the start of a turn in which a win was sure: how often each bot takes it, K tries each"""
import sys,json,time,collections,random; sys.path.insert(0,'/tmp/kin3'); a=sys.argv[1:]; sys.argv=['x','none']
from lab import *
from src.ai.kindling import win as W
from src.ai.kindling.quick import pick
K=int(a[1]); OLD='/tmp/kin3/old_bot.py@'
def turn(spec,st,seed):
    me=st.active; s=st.copy(); b=mk(spec,me,seed); rng=random.Random(seed)
    while s.winner is None and s.turn==st.turn: C.do(s,b.move(s) if C.to_move(s)[0]==me else pick(s,rng))
    return s.winner==me
def look(x):
    out=[]; last=None; n=0; end=[st.copy() for st,m in replay(x)][-1].turn if False else None
    for st,m in replay(x):
        if C.to_move(st)!=(st.active,'main') or last==st.turn: continue
        last=st.turn; n+=1
        if W._far(st,st.active)>17: continue
        line=W.winning(st,12000)
        if line is None: continue
        out.append(dict(d=x['d'],seed=x['seed'],turn=st.turn,n=len(line),line=[P.move_id(m) for m in line],**{k:sum(turn(s,st,900+i) for i in range(K)) for k,s in (('old hard',OLD+'hard'),('new hard','hard'),('old regular',OLD+'regular'),('new regular','regular'))}))
    return n,out
if __name__=='__main__':
    seen=set(); xs=[]
    for l in open(a[0]):
        x=json.loads(l); k=' '.join(x['log'])
        if k not in seen: seen.add(k); xs.append(x)
    with Pool(PROCS) as p: r=p.map(look,xs,chunksize=2)
    rows=[w for _,q in r for w in q]; print('matches',len(xs),'turns',sum(n for n,_ in r),'with a sure win at their start',len(rows),'by length',sorted(collections.Counter(w['n'] for w in rows).items()))
    for k in ('old hard','new hard','old regular','new regular'):
        t=lambda q:'%d of %d (%.0f%%)'%(sum(w[k] for w in q),K*len(q),100*sum(w[k] for w in q)/max(1,K*len(q)))
        print(f'{k:12} takes it',t(rows),'| of a single move',t([w for w in rows if w['n']==1]),'| of two or three',t([w for w in rows if w['n'] in(2,3)]),'| longer',t([w for w in rows if w['n']>3]))
    for w in rows:
        if w['new hard']<K: print('new misses',w)

import sys,json,time,collections,random; sys.path.insert(0,'/tmp/kin3'); a=sys.argv[1:]; sys.argv=['x','none']
from lab import *
from src.ai.kindling.quick import pick
OLD='/tmp/kin3/old_bot.py@'; K=int(a[1])
def turn(j):
    spec,x,at,seed=j
    for i,(st,m) in enumerate(replay(x)):
        if i==at: break
    me=st.active; s=st.copy(); b=mk(spec,me,seed); rng=random.Random(seed); l=[]
    while s.winner is None and s.turn==st.turn:
        m=b.move(s) if C.to_move(s)[0]==me else pick(s,rng); l.append(P.move_id(m)); C.do(s,m)
    return s.winner==me,l
if __name__=='__main__':
    seen=set(); js=[]; ws=[]
    for l in open(a[0]):
        x=json.loads(l); k=' '.join(x['log'])
        if k in seen: continue
        seen.add(k)
        ws+=[(x,w) for w in x['rows'] if w['found'][-1]]
    print('positions with a sure win',len(ws),'by length',sorted(collections.Counter(len(w['found'][-1]) for _,w in ws).items()),'played by Hard in its match',sum(w['won'] for _,w in ws),flush=True)
    with Pool(PROCS) as p:
        for k,s in (('new hard','hard'),('new regular','regular'),('old regular',OLD+'regular'),('old hard',OLD+'hard')):
            r=p.map(turn,[(s,x,w['at'],700+i) for x,w in ws for i in range(K)]); t=[r[i*K:i*K+K] for i in range(len(ws))]
            f=lambda q:'%d of %d'%(sum(g[0] for z in q for g in z),K*len(q)); n=lambda i:len(ws[i][1]['found'][-1])
            print(f'{k:12} takes it',f(t),'| single move',f([z for i,z in enumerate(t) if n(i)==1]),'| two or three',f([z for i,z in enumerate(t) if n(i) in(2,3)]),'| longer',f([z for i,z in enumerate(t) if n(i)>3]),flush=True)
            if k=='new hard':
                for i,z in enumerate(t):
                    if not all(g[0] for g in z): print('   missed',sum(not g[0] for g in z),ws[i][1]['found'],ws[i][0]['d'],ws[i][0]['seed'],ws[i][1]['at'],'played',z[0][1])

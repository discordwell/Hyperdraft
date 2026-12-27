import sys, time, random; sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry as R, quick
from src.ai.scp.win import winning, staying
from src.ai.scp.bot import choices
for nodes in (1500,3000):
    a=[];b=[];w=0;st=0;n=0
    for k in range(12):
        s=R.build_match(k,*R.pairings()[k*5%16],lambda s:None,lambda s:None).game.site; r=random.Random(k)
        while s.over is None:
            m=choices(s)
            if len(m)>1 and r.random()<.3:
                me=s.to_move()[0]; n+=1
                t=time.time(); x=winning(s,me,nodes); a.append(time.time()-t); w+=x is not None
                t=time.time(); y=staying(s,me,m,nodes); b.append(time.time()-t); st+=len(y)<len(m)
            s.do(quick.pick(s,r))
    print(nodes,n,'winning mean %.3f max %.3f'%(sum(a)/n,max(a)),'staying %.3f max %.3f'%(sum(b)/n,max(b)),'won',w,'left out',st)

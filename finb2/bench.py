import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/finb2')
import lab,time
from lab import C,F,S,M
J=lab.JD('j1'); D=list(F.DECKS); fs=[]
for s in range(12):
    f=C.new_floor(s,(F.deck(D[s%6]),F.deck(D[(s*5+1)%6])))
    k=0
    while f.winner is None and k<9:
        if f.phase=='deal': C.apply(f,('keep',)); continue
        f=S.quick_turn(f,J) if hasattr(S,'quick_turn') else S.plan(f,f.active,S.QUICK,J)[0].floor
        if f.winner is None: C.apply(f,('end',)); k+=1
    if f.winner is None: fs.append(f)
def tm(name,fn,n=3000):
    t=time.process_time()
    for i in range(n): fn(fs[i%len(fs)])
    print(name,round((time.process_time()-t)/n*1e6,1),'us',end='; ')
tm('copy',lambda f:f.copy()); tm('value',lambda f:J.value(f,0)); tm('ended',lambda f:S.ended(f,f.active,J)); tm('key',lambda f:f.key()); tm('steps',lambda f:S.steps(f,f.active)); tm('legal',lambda f:C.legal(f)); print(sum(len(S.steps(f,f.active)) for f in fs)/len(fs),'steps')

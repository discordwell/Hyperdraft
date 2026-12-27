"""proof.py matches out : matches of the game's own Regular bots; at some decisions what Hard's and Regular's play-outs say of up to 5
choices (W lines), and what each strength chooses there with two different lucks (C lines). `diff` of the twin answers both."""
import sys,random; sys.path.insert(0,"~/wt/scp-balance")
from multiprocessing import Pool
from src.ai.scp import registry as R, bot as B, quick as Q
from src.ai.scp.port import redeal
from src.engine.scp_core import GUARDS,THIEVES
def flat(m):
    out=[]
    for x in m[1:]:
        for y in (x if isinstance(x,tuple) else (x,)): out.append(-2 if y=='stop' else y)
    return m[0]+''.join(f',{x}' for x in out)
def worth(s,seat,kind,level,ms,N,r):
    b=B.LEVELS[level][seat]; thief={**Q.THIEF,"store":b.store,"b0":Q.THIEF["b0"]+b.trust}; known=None
    if seat==THIEVES and b.trust:
        po=Q.pool(s); known={p:Q.belief(s,p,thief,po) for p in s.laid()}
    care=b.care if seat==GUARDS and kind=='main' else 0.0; out=[]
    whole=int(seat==THIEVES and b.whole>0 and r.random()<.5); until=s.turn+1+(0 if whole else b.ahead[seat])
    for m in ms:
        v=0
        for _ in range(N):
            w=s.clone(); redeal(w,seat,r,known); w.do(m); x=B.play_on(w,r,until,care,s.turn,thief)
            if seat==THIEVES and b.spend and w.over is None: x+=b.spend*max(0,len(w.hand[THIEVES])-B.ROOM)*(1-x)
            v+=x
        out.append(f'{flat(m)}={v/N:.3f}')
    return f"W {level[0]} {whole} "+' '.join(out)
def one(i):
    ps=R.pairings(); g,t=ps[i%16]; seed=i*7+5; r=random.Random(4400+i)
    m=R.build_match(seed,g,t,R.BOTS['regular'](900+i,g),R.BOTS['regular'](7900+i,t)); s=m.game.site; bots=[m.bots['guards'],m.bots['thieves']]
    L=[f'M {g} {t} {seed}']; k=0; stops=set(r.sample(range(2,110),9))
    while s.over is None:
        seat,kind=s.to_move()
        if k in stops:
            ch=B.choices(s)
            if len(ch)>1:
                some=r.sample(ch,min(4,len(ch)))
                for lv,N in (('hard',500),('regular',500)): L.append(worth(s,seat,kind,lv,some,N,r))
                for lv in ('hard','regular'):
                    a=[]
                    for q in range(2):
                        b=B.Bot(['guards','thieves'][seat],lv,random.Random(r.random()),sure=0,**({'tries':1500} if lv=='hard' else {})); a.append(flat(b.move(s)))
                    L.append(f'C {lv[0]} '+' '.join(a))
        a=bots[seat].move(s); L.append('A '+flat(a)); s.do(a); k+=1
    return '\n'.join(L)
if __name__=='__main__':
    with Pool(3) as p, open(sys.argv[2],'w') as f:
        for x in p.imap_unordered(one,range(int(sys.argv[1]))): print(x,file=f,flush=True)

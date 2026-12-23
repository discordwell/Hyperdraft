"""worth.py matches tries : positions of quick matches with what Hard's play-outs (4 turns ahead, dealt again each time) say of up to 6 of its choices"""
import sys,random; sys.path.insert(0,"~/wt/scp-balance"); sys.path.insert(0,"~/lab/scp-regular/cc")
sys.argv,av=[sys.argv[0],'0'],sys.argv
from rec import *
from src.ai.scp import bot as B
from src.ai.scp.port import redeal
n,N=int(av[1]),int(av[2])
for i in range(n):
    r=random.Random(900+i); g=SITES[i%4]; t=CREWS[(i//4+i)%4]; s=C.deal((g.boss,list(g.cards)),(t.boss,list(t.cards)),i*7+5,FRONT)
    stops={r.randrange(6,70) for _ in range(3)}; k=0
    print('M',g.key,t.key,i*7+5)
    while s.over is None:
        if k in stops:
            ch=B.choices(s)
            if len(ch)>1:
                ch=r.sample(ch,min(5,len(ch))); seat=s.to_move()[0]; out=[]
                for m in ch:
                    v=0
                    for _ in range(N):
                        w=s.clone(); redeal(w,seat,r); w.do(m); v+=B.play_on(w,r,s.turn+5)
                    out.append(f'{flat(m)}={v/N:.3f}')
                print('T',' '.join(out),flush=True)
        m=Q.pick(s,r); print('A',flat(m)); s.do(m); k+=1

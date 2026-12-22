"""duel.py A B n : one line a match, both seats"""
import sys, arena as a, random
A,B,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); s0=int(sys.argv[4]) if len(sys.argv)>4 else 0
D=list(a.F.DECKS); won=tot=0
for g in range(n):
    da,db=D[(g+s0)%6],D[((g+s0)*5+1+(g+s0)//6)%6]
    if da==db: db=D[(D.index(db)+1)%6]
    for sw in (0,1):
        w,first,st,f=a.play(7000+s0*100+g,da,db,*((A,B) if not sw else (B,A)))
        tot+=1; won+= (w==0)==(not sw); print(da,'/',db,sw,'won' if (w==0)==(not sw) else 'lost',f.turn,f'{won}/{tot}',flush=True)

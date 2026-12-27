"""python noweld.py N [level] [kinds]  each deck in a mirror and against all others: a bot that never does KINDS v the same bot whole"""
import lite,sys,random
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
N=int(sys.argv[1]); L=getattr(B,(sys.argv[2] if len(sys.argv)>2 else 'quickest').upper()); K=(sys.argv[3] if len(sys.argv)>3 else 'weld,yard,climb').split(',')
true=C.moves
class No(B.Bot):
    def _beam(self,*a):
        C.moves=lambda s:[m for m in true(s) if m[0] not in K]
        try: return super()._beam(*a)
        finally: C.moves=true
import os
for d in (os.environ.get("D","").split(",") if os.environ.get("D") else C.decks()):
    for what,foes in (('mirror',[d]),('others',[x for x in C.decks() if x!=d])):
        w=n=0; T=[]
        for k in range(N if what=='mirror' else N//2):
            for o in foes:
                for seat in (0,1):
                    s=C.new_game(500+k,*((d,o) if seat==0 else (o,d))); s.log=None
                    b=[None,None]; b[seat]=No(C.SEATS[seat],L,random.Random(k)); b[1-seat]=B.Bot(C.SEATS[1-seat],L,random.Random(k+1))
                    while (q:=C.to_move(s)) is not None: C.do(s,b[q[0]].move(s))
                    w+= .5 if s.winner is None else s.winner==seat; n+=1; T.append(s.turn)
        print(d,what,'never',K,'wins',round(w/n,2),'of',n,'turns',sorted(T)[len(T)//2],flush=True)

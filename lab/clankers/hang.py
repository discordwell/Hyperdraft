import lite,sys,random,time,signal,traceback
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from dataclasses import replace
import sim
def bad(*a): raise TimeoutError
signal.signal(signal.SIGALRM,bad)
L=replace(B.QUICK,tries=12); D=list(C.decks())
for k in range(int(sys.argv[1]),int(sys.argv[2])):
    a,b=D[k%4],D[(k//4)%4]; t=time.time(); signal.alarm(40)
    try: r=sim.game(9000+k,a,b,L,B.QUICK); print(k,a,b,r[1],round(time.time()-t,1),flush=True)
    except TimeoutError: print('HANG',k,a,b); traceback.print_exc(limit=12); break
signal.alarm(0)

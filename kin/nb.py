"""duels of Effort settings: nb.py N a:b ... ; a = turns/deals/ahead[/odd]"""
import sys; sys.path.insert(0,'/tmp/kin')
from qk import *
import importlib.util
sp=importlib.util.spec_from_file_location('nbm',os.environ.get('NB','/tmp/kin/newbot.py')); NB=importlib.util.module_from_spec(sp); sys.modules['nbm']=NB; sp.loader.exec_module(NB)
def mk(name,seat,seed):
    if name=='quick': return None
    p=name.split('/'); e=NB.Effort(int(p[0]),int(p[1]),int(p[2]) if len(p)>2 else 2,float(p[3]) if len(p)>3 else .12)
    b=NB.Bot(P.SEATS[seat],e,random.Random(seed)); return lambda st,rng:b.move(st)
def duel(a,b,n,off=0):
    ds=list(DECKS); w=0; t=time.process_time()
    for i in range(off,off+n):
        x,y=ds[i//2%6],ds[i//12%6]; p=(a,b) if i%2==0 else (b,a); st,_=match(x,y,i//2,mk(p[0],0,i*2),mk(p[1],1,i*2+1)); w+=st.winner==i%2
    print(a,'beats',b,round(w/n,3),'of',n,'+-%.2f'%(1/n**.5),round((time.process_time()-t)/n,2),'s',flush=True)
if __name__=='__main__':
    for p in sys.argv[2:]: duel(*p.split(':'),int(sys.argv[1]))

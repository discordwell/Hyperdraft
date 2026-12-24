import pickle,time,sys,collections
from truth import *
from src.table.games.hearthstone import GAME
kept=pickle.load(open("/tmp/n15-kept.pkl","rb"))
H.ENOUGH=80
calls=collections.Counter(); T=collections.Counter()
if hasattr(H,'_played_out'):
    o=H._played_out
    def w(*a,**k):
        t0=time.perf_counter(); r=o(*a,**k); kind='fire' if sys._getframe(4).f_code.co_name=='<lambda>' else 'base'; T[kind]+=time.perf_counter()-t0; calls[kind]+=1; return r
    H._played_out=w
t=[]
for g in kept:
    t0=time.perf_counter(); GAME.board(g,"p1"); t.append((time.perf_counter()-t0,len(t)))
t.sort(); n=len(t); print(n,"half",round(1000*t[n//2][0],2),"9/10",round(1000*t[n*9//10][0],2),"most",round(1000*t[-1][0],1),"all",round(1000*sum(x for x,_ in t)/n,2)); print({k:round(1000*v/n,2) for k,v in T.items()},dict(calls)); print([i for _,i in t[-5:]])

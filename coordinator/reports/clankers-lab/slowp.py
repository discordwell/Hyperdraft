import lite,sys,random,time
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
D=list(C.decks())
for d in D:
    T=[];N=[]
    for k in range(20):
        s=C.new_game(k,d,D[k%4]); t=time.process_time(); B.play_on(s,random.Random(k)); T.append(time.process_time()-t); N.append((round(T[-1],3),s.turn,len(s.seats[0].floor),len(s.seats[1].floor)))
    print(d,'mean ms',round(1000*sum(T)/20),'max',sorted(N)[-3:])

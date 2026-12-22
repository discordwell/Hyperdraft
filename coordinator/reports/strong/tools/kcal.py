"""Kindling: what the play-outs say after each turn of Hard against how Hard v Hard ended; the worst misjudgements with the answer that was missed.   kcal.py MATCHES PROCS"""
import sys,os,random,collections; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
D=sorted(DECKS)
def est(st,me,rng,n=40):
    t=0.0
    for _ in range(n):
        w=st.copy(); P.redeal(w,me,rng); t+=Q.play_on(w,me,rng,6)
    return t/n
def one(s):
    d=D[s%len(D)]; st=C.new_state(BOOK,(DECKS[d].cards,DECKS[d].cards),s); bots=[B.Bot(P.SEATS[i],B.HARD,random.Random(s*2+i)) for i in (0,1)]; rng=random.Random(s); rows=[]; log=[]
    while st.winner is None and st.turn<140:
        who=C.to_move(st)[0]; turn=st.turn; m=bots[who].move(st); log.append((turn,who,P.move_id(m),[x.candles for x in st.sides])); C.do(st,m)
        if st.winner is None and st.turn!=turn: rows.append((turn,turn%2 and 0 or 1,who,est(st,who,rng),len(log)))
    return s,d,st.winner,rows,log
if __name__=='__main__':
    acc=collections.defaultdict(lambda:[0,0.0,0]); worst=[]
    with Pool(int(sys.argv[2])) as pool:
        for s,d,won,rows,log in pool.imap_unordered(one,range(5000,5000+int(sys.argv[1]))):
            for turn,_,who,p,at in rows:
                for q,w in ((p,won==who),): a=acc[min(int(q*10),9)]; a[0]+=1; a[1]+=q; a[2]+=w
                if abs(p-(won==who))>.93: worst.append((round(p,2),s,d,turn,who,[x[2] for x in log[at-3:at]],'NEXT',[x[2]+str(x[3]) for x in log[at:at+14]]))
    for k in sorted(acc): a=acc[k]; print(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})',end=' | ')
    print(); [print(*w) for w in sorted(worst,key=lambda w:-abs(w[0]-.5))[:14]]

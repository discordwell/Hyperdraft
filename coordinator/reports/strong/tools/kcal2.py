"""Kindling: what play-outs of several lengths say after each turn of Hard against how Hard v Hard ended.   mcal.py MATCHES PROCS [PLAYS]"""
import sys,os,random,collections,math; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from dataclasses import replace
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
D=sorted(DECKS); T=(0,1,2,3,4,6)
def ests(st,me,rng,n=16):
    out=[0.0]*len(T)
    for _ in range(n):
        s=rng.getrandbits(32)
        for i,t in enumerate(T): w=st.copy(); r=random.Random(s); P.redeal(w,me,r); out[i]+=Q.play_on(w,me,r,t)
    return [x/n for x in out]
def one(s):
    d=D[s%len(D)]; st=C.new_state(BOOK,(DECKS[d].cards,DECKS[d].cards),s); bots=[B.Bot(P.SEATS[i],B.HARD,random.Random(s*2+i)) for i in (0,1)]; rng=random.Random(s); rows=[]; log=[]
    while st.winner is None and st.turn<140:
        who=C.to_move(st)[0]; turn=st.turn; m=bots[who].move(st); log.append((turn,who,P.move_id(m))); C.do(st,m)
        if st.winner is None and st.turn!=turn and C.to_move(st)[1]=='main': rows.append((turn,who,ests(st,who,rng),len(log)))
    return s,d,st.winner,rows,log
def say(ends,n,acc,sq):
    print(ends,n,'positions')
    for i,t in enumerate(T): print(f'{t:3} turns: square {sq[i]/n:.4f}  ',' | '.join(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})' for k,a in sorted(acc[i].items())))
    sys.stdout.flush()
if __name__=='__main__':
    acc=[collections.defaultdict(lambda:[0,0.0,0]) for _ in T]; sq=[0.0]*len(T); n=0; worst=[]; ends=collections.Counter()
    with Pool(int(sys.argv[2])) as pool:
        for s,d,won,rows,log in pool.imap_unordered(one,range(5000,5000+int(sys.argv[1]))):
            ends[won]+=1
            if sum(ends.values())%20==0: say(ends,n,acc,sq)
            for turn,who,ps,at in rows:
                y=.5 if won in (2,None) else float(won==who); n+=1
                for i,p in enumerate(ps): a=acc[i][min(int(p*5),4)]; a[0]+=1; a[1]+=p; a[2]+=y; sq[i]+=(p-y)**2
                if abs(ps[-1]-y)>.9 and abs(ps[1]-y)<.6: worst.append((s,d,turn,who,[round(p,2) for p in ps],'WON',won,[x[2] for x in log[max(0,at-5):at]],'NEXT',[x[2] for x in log[at:at+16]]))
    say(ends,n,acc,sq)

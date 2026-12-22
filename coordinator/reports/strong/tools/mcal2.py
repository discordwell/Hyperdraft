"""Minecraft: what play-outs of several lengths say after each turn of Hard against how Hard v Hard ended.   mcal.py MATCHES PROCS [PLAYS]"""
import sys,os,random,collections,math; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from dataclasses import replace
from src.ai.minecraft import bot as B, registry as R
from src.engine import minecraft_core as C
D=sorted({p[0] for p in R.pairings()}); T=(4,6,60,'a1','a3','a5'); LV=replace(B.LEVELS['hard'],plays=int(sys.argv[3]) if len(sys.argv)>3 else 60)
def on(c,me,t):
    if isinstance(t,int): return B.play_on(c,me,t)
    k=int(t[1:])
    while c.over is None and c.me==me: B.quick(c)
    if c.over is None: B.answer(c)
    return B.play_on(c,me,k)
def ests(w,me,rng,n=8):
    out=[0.0]*len(T)
    for _ in range(n):
        s=rng.getrandbits(32)
        for i,t in enumerate(T): c=w.copy(); C.deal_hidden(c,me,random.Random(s)); out[i]+=on(c,me,t)
    return [x/n for x in out]
def one(s):
    d=D[s%len(D)]; w=C.new_world((R.deck_list(d),R.deck_list(d)),s); dice=[random.Random(s*2+i) for i in (0,1)]; rng=random.Random(s); rows=[]; log=[]
    while w.over is None and w.turn<90:
        me=w.ask.seat if w.ask else w.me; turn=w.turn; mover=w.me
        act=B.plan(w,me,LV,dice[me])[0]; log.append((turn,me,act)); C.apply(w,act)
        if w.over is None and w.me!=mover and not w.ask: rows.append((turn,mover,ests(w,mover,rng),len(log)))
    return s,d,w.over,rows,log
def say(ends,n,acc,sq):
    print(ends,n,'positions')
    for i,t in enumerate(T): print(f'{t!s:3} turns: square {sq[i]/n:.4f}  ',' | '.join(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})' for k,a in sorted(acc[i].items())))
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

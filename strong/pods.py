import sys,random,statistics as S,time; sys.path.insert(0,'.')
from src.ai.draft.drafter import *
from src.ai.draft.drafter import EYES,HARD
from src.cards.cube import CUBE,colour_of
from src.engine import draft_run as R
def pod(seed,mine):
    p=R.Pod(R.deal_packs(seed,CUBE,colour_of),[Drafter(f'{seed} {n}',eye=HARD) for n in ('Ada','Bruno','Cleo')]); me=mine(seed)
    while not p.done:
        names=me.choose(p.pack,min(p.take,len(p.pack)),p.part,p.number); p.pick(names); [me.take(n) for n in names]
    return best_deck(p.pool)[2],[best_deck(o.pool)[2] for o in p.others]
N=int(sys.argv[1])
for name,mk in (('hard',lambda s:Drafter(f'{s} me',eye=HARD)),('hard no taste',lambda s:Drafter(f'{s} me',taste=0.0,eye=HARD)),('regular',lambda s:Drafter(f'{s} me',eye=EYES['regular']))):
    t=time.time(); r=[pod(s,mk) for s in range(N)]; me=[a for a,_ in r]; o=[S.mean(b) for _,b in r]; d=[a-b for a,b in zip(me,o)]
    print(f'{name:14} deck {S.mean(me):.2f} others {S.mean(o):.2f} difference {S.mean(d):+.2f} (+-{2*S.stdev(d)/N**.5:.2f}), sd of a deck {S.stdev(me):.2f}, {(time.time()-t)/N:.2f} s a pod')

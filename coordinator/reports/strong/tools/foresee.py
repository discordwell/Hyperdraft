"""A pick looked at by playing the rest of the draft out: what seat 0 may know, the rest dealt anew."""
import sys,random,statistics as S,time; sys.path.insert(0,'.')
from itertools import combinations
from src.ai.draft.drafter import Drafter,best_deck,EYES,HARD,COLOURS,RATINGS,PAIRS
from src.cards.cube import CUBE,colour_of
from src.engine import draft_run as R
ALL=sorted(CUBE)
def world(p,seen,picks,rng):
    """seen: the packs seat 0 has held (every pick so far), picks: what it took from each"""
    n=p.number; step=1 if p.round%2 else -1; per=-(-p.size//p.take); start=p.round*per
    known=set(p.pack)
    for k in seen: known.update(k)
    fresh=[c for c in ALL if c not in known]; rng.shuffle(fresh)
    others=[Drafter(0,taste=0.0,eye=HARD) for _ in range(3)]
    def takes(seat,pack,k):
        for _ in range(k):
            if not pack: return
            c=max(pack,key=lambda x:RATINGS[x]+rng.gauss(0,.7)); pack.remove(c); others[seat-1].take(c)
    # the rounds that are over: all but mine lies with the others
    if p.round:
        mine={c for t in picks for c in t}; gone=[]
        for k in seen[:start]: gone+=[c for c in k if c not in mine]
        gone=list(dict.fromkeys(gone)); due=(p.size*3)*p.round
        gone+=[fresh.pop() for _ in range(max(0,due-len(gone)))]; rng.shuffle(gone)
        pairs=[tuple(rng.sample('WUBRG',2)) for _ in range(3)]
        for c in gone[:due]:
            open_=[k for k in range(3) if len(others[k].pool)<p.size*p.round]
            k=max(open_,key=lambda k:sum(x in pairs[k] for x in COLOURS[c])+rng.random()*.9); others[k].take(c)
    front=[list(p.pack),None,None,None]
    for j in range(min(4,n+1)):  # what went out of a pack before it first came here
        for t in range(j):
            for _ in range(p.take): c=max((fresh.pop() for _ in range(4)),key=lambda x:RATINGS[x]+rng.gauss(0,.7)) if len(fresh)>150 else fresh.pop(); others[((j-t)*step)%4-1].take(c)
    for j in range(n-3):  # and between two sights of it: who of the three is not known
        now=seen[start+j+4] if j+4<n else p.pack; out=[c for c in seen[start+j] if c not in now and c not in picks[start+j]]; rng.shuffle(out)
        for i,c in enumerate(out): others[i%3].take(c)
    for j in range(max(0,n-3),n):
        k=n-j; pack=[c for c in seen[start+j] if c not in picks[start+j]]
        for t in range(1,k): takes((-t*step)%4,pack,p.take)
        front[(-k*step)%4]=pack
    for q in range(1,4-n):
        pack=[fresh.pop() for _ in range(p.size)]
        for t in range(n): takes(((q+n-t)*step)%4,pack,p.take)
        front[(q*step)%4]=pack
    later=[[] for _ in range((p.round+1)*4)]+[[fresh.pop() for _ in range(p.size)] for _ in range((R.PACKS-p.round-1)*4)]
    return front,others,later
def clone(d): return d.copied()
def lead(p,me,w,pair,foes=1.0):
    front,others,later=w; q=R.Pod.__new__(R.Pod); q.packs=[list(f) for f in later]; q.others=[clone(o) for o in others]; q.take=p.take; q.size=p.size; q.pool=list(p.pool); q.round=p.round; q.number=p.number; q.front=[list(f) for f in front]
    m=clone(me); names=list(pair)
    while True:
        q.pick(names)
        for c in names: m.take(c)
        if q.done: break
        names=m.choose(q.pack,min(q.take,len(q.pack)),q.part,q.number)
    mine=best_deck(q.pool)[2]
    return mine-(foes*sum(best_deck(o.pool)[2] for o in q.others)/3 if foes else 0)
class Fore:
    def __init__(s,seed,wide=7,plan=((6,8),(12,3),(16,1)),foes=1.0,trust=20.0):
        s.trust=trust; s.d=Drafter(f'{seed} me',taste=0.0,eye=HARD); s.rng=random.Random(seed); s.seen=[]; s.picks=[]; s.wide,s.plan,s.foes=wide,plan,foes; s.changed=0
    def choose(s,p):
        t=min(p.take,len(p.pack)); first=s.d.choose(p.pack,t,p.part,p.number)
        if len(p.pack)<=p.take: got=first
        else:
            top=s.top(p); alive=[tuple(c) for c in combinations(top,t)]; sums={c:0.0 for c in alive}; n=0
            depth=s.d.depth(); from_=max(PAIRS,key=lambda q:(depth[q[0]]+depth[q[1]],q)); from_=tuple(sorted(from_,key=lambda c:-depth[c])); like={c:sum(s.d.worth(x,depth,from_,p.part) for x in c) for c in alive}; mid=S.mean(like.values()); like={c:v-mid for c,v in like.items()}
            for tries,keep in s.plan:
                for _ in range(tries):
                    w=world(p,s.seen,s.picks,s.rng)
                    for c in alive: sums[c]+=lead(p,s.d,w,c,s.foes)
                n+=tries; m=S.mean(sums[c]/n for c in alive); alive=sorted(alive,key=lambda c:-(s.trust*like[c]+n*(sums[c]/n-m)))[:keep]
                if len(alive)==1: break
            got=list(alive[0]); s.changed+=set(got)!=set(first)
        s.seen.append(list(p.pack)); s.picks.append(list(got)); return got
    def top(s,p):
        d=s.d; left=list(p.pack); out=[]
        c=clone(d); return c.choose(left,min(s.wide,len(left)),p.part,0)
    def take(s,n): s.d.take(n)
def pod(seed,mk):
    p=R.Pod(R.deal_packs(seed,CUBE,colour_of),[Drafter(f'{seed} {n}',eye=HARD) for n in ('Ada','Bruno','Cleo')]); me=mk(seed)
    while not p.done:
        names=me.choose(p) if isinstance(me,Fore) else me.choose(p.pack,min(p.take,len(p.pack)),p.part,p.number); p.pick(names); [me.take(n) for n in names]
    return best_deck(p.pool)[2],S.mean(best_deck(o.pool)[2] for o in p.others),getattr(me,'changed',0),p.pool,[o.pool for o in p.others]
KINDS={'own':lambda s:Fore(s,foes=0.0,trust=20,plan=((12,6),(24,2),(24,1))),'hard':lambda s:Drafter(f'{s} me',taste=0.0,eye=HARD),'fore':lambda s:Fore(s),'fore_own':lambda s:Fore(s,foes=0.0),'quick':lambda s:Fore(s,wide=5,plan=((4,3),(8,1))),'t5':lambda s:Fore(s,trust=5),'t60':lambda s:Fore(s,trust=60),'t20':lambda s:Fore(s,trust=20),'t0':lambda s:Fore(s,trust=0,plan=((12,8),(24,3),(24,1))),'t10b':lambda s:Fore(s,trust=10,plan=((12,8),(24,3),(24,1))),'t20b':lambda s:Fore(s,trust=20,plan=((12,8),(24,4),(48,1)))}
def job(x): t=time.process_time(); r=pod(x[1],KINDS[x[0]]); return x,r,time.process_time()-t
if __name__=='__main__':
    from multiprocessing import Pool
    kinds,n,k=sys.argv[1].split(','),int(sys.argv[2]),int(sys.argv[3]); got={a:{} for a in kinds}; cpu={a:0 for a in kinds}
    with Pool(k) as pool:
        for (a,s),r,t in pool.imap_unordered(job,[(a,s) for s in range(n) for a in kinds]): got[a][s]=r; cpu[a]+=t
    for a in kinds:
        d=[r[0]-r[1] for r in got[a].values()]; b=[got[a][s][0]-got[a][s][1]-(got[kinds[0]][s][0]-got[kinds[0]][s][1]) for s in got[a]]
        print(f'{a:9} mine {S.mean(r[0] for r in got[a].values()):.2f} others {S.mean(r[1] for r in got[a].values()):.2f} lead {S.mean(d):+.2f}; over {kinds[0]} {S.mean(b):+.2f} (+-{2*S.stdev(b)/len(b)**.5:.2f}); other picks than the first {S.mean(r[2] for r in got[a].values()):.1f} of 21; {cpu[a]/n:.0f} s a pod')

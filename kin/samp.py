"""S: samples whole turns of the quick player in deals of the hidden, answers each with a quick turn, keeps the best first moves"""
import sys; sys.path.insert(0,'/tmp/kin')
from qk import *
from src.ai.kindling.judge import judge
from src.ai.kindling.port import redeal
from src.engine.kindling_core import Move
def noisy(st,rng):
    "quick, with now and then any legal move in place of its own"
    if rng.random()<.12:
        ms=C.moves(st)
        ms=[m for m in ms if m.kind not in('end','attack')] or ms
        return rng.choice(ms)
    return Q.pick(st,rng)
class S:
    def __init__(s,k,reply=1): s.k,s.reply=k,reply; s.line=[]; s.t=-1
    def pick(s,st,rng):
        who,kind=C.to_move(st)
        if s.t==st.turn and s.line:
            m=s.line.pop(0)
            if m in C.moves(st): return m
        s.line=[]
        lines={}
        ms=C.moves(st)
        if len(ms)==1: return ms[0]
        if kind!='main':
            cand=[(m,) for m in ms]
        else:
            cand=[]; seen=set()
            for i in range(s.k):
                w=st.copy(); redeal(w,who,rng); t=w.turn; line=[]; hand=len(w.sides[who].hand); deck=len(w.sides[who].deck)
                while w.winner is None and w.turn==t and C.to_move(w)[0]==who and len(line)<25:
                    m=(Q.pick if i==0 else noisy)(w,rng); C.do(w,m); line.append(m)
                    if len(w.sides[who].deck)!=deck: break   # it drew: plan again from here
                k=tuple((m.kind,m.source,m.targets,m.form,m.n) for m in line)
                if k not in seen: seen.add(k); cand.append(tuple(line))
        if len(cand)==1: best=cand[0]
        else:
            tot=[0.0]*len(cand)
            for r in range(s.reply):
                sd=rng.getrandbits(32)
                for i,line in enumerate(cand):
                    w=st.copy(); rr=random.Random(sd); redeal(w,who,rr); ok=True
                    for m in line:
                        if w.winner is not None or C.to_move(w)[0]!=who or m not in C.moves(w): ok=False; break
                        C.do(w,m)
                    tot[i]+=Q.play_on(w,who,rr,2) if ok else 0
            best=cand[max(range(len(cand)),key=lambda i:tot[i])]
        s.t=st.turn; s.line=list(best[1:]); return best[0]
def mk(name):
    if name=='quick': return None
    k,_,r=name[1:].partition('/'); o=S(int(k),int(r or 1)); return o.pick
def spairs(n,name,out=True,ds=None):
    ds=ds or list(DECKS); w=collections.defaultdict(lambda:[0,0]); T=[];b=0;ff=[0,0]
    for i in range(n):
        x,y=ds[i%len(ds)],ds[i//len(ds)%len(ds)]; st,f=match(x,y,i,mk(name),mk(name)); T.append(st.turn); b+=st.winner==0
        if f is not None: ff[0]+=st.winner!=f; ff[1]+=1
        if x!=y:
            for a,c,z in((x,y,0),(y,x,1)): w[a,c][0]+=st.winner==z; w[a,c][1]+=1
    T.sort(); print(name,'n',n,'turns',T[n//10],T[n//2],T[9*n//10],'begins',round(b/n,2),'first loses',round(ff[0]/ff[1],2))
    for x in ds: print(f'{x:9}'+' '.join(f"{100*w[x,y][0]/max(1,w[x,y][1]):5.0f}" if x!=y else '    -' for y in ds)+f"  {100*sum(w[x,y][0] for y in ds if y!=x)/sum(w[x,y][1] for y in ds if y!=x):5.0f}")
def sduel(a,b,n):
    ds=list(DECKS); w=0; t=time.process_time()
    for i in range(n):
        x,y=ds[i//2%6],ds[i//12%6]; p=(a,b) if i%2==0 else (b,a); st,_=match(x,y,i//2,mk(p[0]),mk(p[1])); w+=st.winner==i%2
    print(a,'beats',b,round(w/n,3),'of',n,round((time.process_time()-t)/n,2),'s',flush=True)
if __name__=='__main__':
    if sys.argv[1]=='duel': [sduel(*p.split(':'),int(sys.argv[2])) for p in sys.argv[3:]]
    else: spairs(int(sys.argv[2]),sys.argv[1])

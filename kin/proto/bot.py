import core as C
from core import CARDS
def best_hit(st,p):
    """most damage p's front can do next turn, one more light of any colour"""
    s=st.s[p]; f=s.front
    if not f: return 0
    best=0; L=len(f.lights)+1
    forms=[f.form]
    for g in C.grown_from(f.form):
        miss=sum(max(0,n-f.lights.count(c)) for c,n in CARDS[g].needs)
        if miss<=1: forms.append(g)
    old=f.form
    for fm in forms:
        f.form=fm
        for a in CARDS[fm].atks:
            if a.cost<=L: best=max(best,C.atk_dmg(st,p,f,a))
    f.form=old
    return best
def bval(st,p,b):
    cd=CARDS[b.form]; h=C.hp(st,b); left=max(h-b.dmg,0)
    L=len(b.lights)
    v=1.5+2.2*min(L,4)+0.5*max(L-4,0)+(cd.size-1)*2.0+1.2*len(b.gifts)
    # closeness to a form
    fr=C.grown_from(b.form)
    if fr:
        miss=min(sum(max(0,n-b.lights.count(c)) for c,n in CARDS[g].needs) for g in fr); v+=max(0,2-miss)*0.8
    return v*(0.35+0.65*left/h)
def value(st,p):
    if st.phase=='over': return 0 if st.winner is None else (1e6 if st.winner==p else -1e6)
    v=0
    for q,sg in ((p,1),(1-p,-1)):
        s=st.s[q]
        v+=sg*(-9*(6-0) + 0)
        v-=sg*9*st.s[1-q].prizes  # few left for the other is bad... prizes = what I still must take
        for b in s.beings(): v+=sg*bval(st,q,b)
        v+=sg*(0.9*min(len(s.hand),8)+ (1.6*len(s.ghosts) if st.r.ghosts!='off' else 0))
        if len(s.beings())<2: v-=sg*6
    # next hits: whoever moves next
    n=C.who(st)
    if n is not None and st.phase=='main':
        o=1-n; hit=best_hit(st,n); t=st.s[o].front
        sg=1 if n==p else -1
        if not t: v+=sg*9
        if t and st.s[n].front:
            left=C.hp(st,t)-t.dmg
            if hit>=left: v+=sg*(9*CARDS[t.form].size+bval(st,o,t))*0.75 + (sg*1e4 if CARDS[t.form].size>=st.s[n].prizes else 0)
            else: v+=sg*hit*0.6
            back=best_hit(st,o); f=st.s[n].front; left=C.hp(st,f)-f.dmg
            if back>=left: v-=sg*(9*CARDS[f.form].size+bval(st,n,f))*(0.35)
            else: v-=sg*back*0.4
    return v
class Bot:
    def __init__(s,width=6,nodes=150,ban=None): s.w=width;s.n=nodes;s.ban=ban
    def moves(s,st):
        m=C.legal(st)
        if s.ban and len(m)>1:
            k=s.ban(st,m)
            if k: m=k
        return m
    def decide(s,st):
        p=C.who(st); m=s.moves(st)
        if len(m)==1: return m[0]
        if st.phase!='main':
            best=None
            for a in m:
                c=st.copy(); c.stat=None; C.apply(c,a); v=value(c,p)
                if best is None or v>best[0]: best=(v,a)
            return best[1]
        # beam over own turn; the random draw is hidden: reseed + shuffle deck so no peeking
        root=st.copy(); root.stat=None; root.rng=(root.rng*7919+st.turn)&0x7fffffff
        import random; r=random.Random(root.rng); r.shuffle(root.s[p].deck)
        front=[(0,(),root)]; seen=set(); done=[]; n=0
        while front:
            nxt=[]
            for _,line,node in front:
                for a in s.moves(node):
                    c=node.copy(); C.apply(c,a); n+=1
                    own=C.who(c)==p and c.turn==st.turn
                    v=value(c,p)
                    if own:
                        k=C.key(c)
                        if k in seen: continue
                        seen.add(k); nxt.append((v,line+(a,),c))
                    else: done.append((v,line+(a,)))
                if n>s.n: break
            if n>s.n: break
            nxt.sort(key=lambda t:-t[0]); front=nxt[:s.w]
        return max(done,key=lambda t:t[0])[1][0] if done else m[0]

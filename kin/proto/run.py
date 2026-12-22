import sys,time,random,collections,itertools
import core as C, cards
from core import *
from bot import Bot
from multiprocessing import Pool
def play(args):
    rules,d0,d1,seed,b0,b1,stat=args
    st=C.new(rules,(cards.DECKS[d0],cards.DECKS[d1]),seed); st.stat=[] if stat else None
    bots=(mk(b0),mk(b1)); n=0; acts=collections.Counter()
    while st.phase!='over' and n<900:
        p=C.who(st); m=bots[p].moves(st)
        a=bots[p].decide(st); acts[a[0]]+=1
        if a[0]=='work': acts['w:'+cards.CARDS[st.s[p].names[a[1]]].op]+=1
        C.apply(st,a); n+=1
    return (d0,d1,b0,b1,st.winner,st.turn,st.cause,st.stat,acts)
# bans = decisions fixed to a rule of thumb
def ban_feedfront(st,m):
    "feed always goes to the front, any card"
    if st.phase!='main': return m
    f=st.s[st.me].front.id
    return [a for a in m if a[0] not in('feed','gfeed','light') or a[2]==f]
def default_path(st,b):
    fr=C.grown_from(b.form); return fr[0] if fr else None
def ban_path(st,m):
    "always grows along the first path and feeds for it"
    out=[]
    s=st.s[st.me] if st.phase=='main' else None
    if s is None: return m
    for a in m:
        if a[0]=='grow':
            b=C.find(s,a[1])
            if a[2]!=default_path(st,b): continue
        out.append(a)
    return out
def ban_rise(st,m): return [a for a in m if not(a[0]=='work' and cards.CARDS[st.s[st.me].names[a[1]]].op in('rise','shrink'))]
def ban_ghost(st,m): return [a for a in m if a[0]!='gfeed']
def ban_dev(st,m): return [a for a in m if a[0]!='devour']
def ban_alldev(st,m): return [a for a in m if a[0]!='prize']
def ban_swap(st,m): return [a for a in m if a[0]!='swap']
BANS={'full':None,'front':ban_feedfront,'path':ban_path,'norise':ban_rise,'noghost':ban_ghost,'nodev':ban_dev,'alldev':ban_alldev,'noswap':ban_swap}
def mk(name):
    if name=='rand':
        class R:
            def moves(s,st): return C.legal(st)
            def decide(s,st): return random.choice(C.legal(st))
        return R()
    if name.startswith('n'): return Bot(nodes=int(name[1:]))
    return Bot(ban=BANS[name])
def match(pool,rules,a,b,games,stat=False):
    ds=list(cards.DECKS); jobs=[]
    ps=[(x,y) for x in ds for y in ds]
    for i in range(games//2):
        x,y=ps[i%len(ps)]
        jobs+=[(rules,x,y,1000+i,a,b,stat),(rules,x,y,1000+i,b,a,stat)]
    return pool.map(play,jobs,chunksize=4)
def share(res,a):
    w=sum(1 if (r[4]==0)==(i%2==0) else 0 for i,r in enumerate(res) if r[4] is not None); n=sum(r[4] is not None for r in res)
    return w/n if n else 0
def describe(res):
    t=[r[5] for r in res]; t.sort(); f0=sum(r[4]==0 for r in res)/len(res)
    acts=collections.Counter()
    for r in res: acts.update(r[8])
    g=collections.Counter(); first=[0,0]; falls=0
    for r in res:
        ff=None
        for e in r[7] or ():
            if e[0]=='grow': g[e[3][3:]]+=1
            elif e[0]=='fall':
                falls+=1
                if ff is None: ff=e[2]
        if ff is not None and r[4] is not None: first[1]+=1; first[0]+=(r[4]!=ff)
    n=len(res)
    print(f"  turns med {t[len(t)//2]} [{t[len(t)//10]}-{t[9*len(t)//10]}] seat0 {f0:.2f} causes {dict(collections.Counter(r[6] for r in res))} first-fall-wins {first[0]/max(first[1],1):.2f} falls {falls/n:.1f}")
    print("  forms",{k:round(v/n,2) for k,v in sorted(g.items())}); print("  acts",{k:round(v/n,1) for k,v in sorted(acts.items())})
def table(res):
    w=collections.defaultdict(lambda:[0,0])
    for r in res:
        if r[4] is None or r[0]==r[1]: continue
        a,b=(r[0],r[1]); x=w[a,b]; x[1]+=1; x[0]+=r[4]==0; y=w[b,a]; y[1]+=1; y[0]+=r[4]==1
    for a in cards.DECKS: print('  ',a,' '.join(f"{w[a,b][0]/w[a,b][1]:.2f}" if w[a,b][1] else ' -  ' for b in cards.DECKS))

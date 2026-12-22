"""Fast sims on the real core. sim.py N P spec... ; spec = a[:b] where a,b are bot names; plus flags"""
import sys,re,random,time,collections,itertools
import os; ROOT=os.environ.get('KROOT','~/wt/kin'); sys.path.insert(0,ROOT)
import types
for _p in ('src','src.engine','src.cards','src.ai'):  # the packages without their heavy front doors
    _m=types.ModuleType(_p); _m.__path__=[ROOT+'/'+_p.replace('.','/')]; sys.modules[_p]=_m
try: import cloudpickle
except ImportError:
    import pickle; _c=types.ModuleType('cloudpickle'); _c.Pickler=pickle._Pickler; _c.CloudPickler=pickle._Pickler; _c.loads=pickle.loads; _c.dumps=pickle.dumps; sys.modules['cloudpickle']=_c
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B
from src.ai.core.budget import Budget
import dataclasses
def ban_none(st,m): return True
def ban_feedfront(st,m): return m.kind!='feed' or m.targets[0]==st.sides[st.active].front.id if st.sides[st.active].front else True
def first(st,m):
    if m.kind!='grow': return True
    b=st.find(m.source)[1]; return C.forms(st,b)[0].id==m.form
def ban_path(st,m): return first(st,m)
def ban_ghost(st,m): return not(m.kind=='feed' and any(g[0]==m.source for s in st.sides for g in s.ghosts))
def ban_theirs(st,m): return not(m.kind=='feed' and any(g[0]==m.source for g in st.sides[1-st.active].ghosts))
def ban_ghostfirst(st,m):
    'a rule of thumb: a ghost is fed whenever there is one'
    return not(m.kind=='feed' and st.sides[st.active].ghosts and not any(g[0]==m.source for s in st.sides for g in s.ghosts))
def ban_step(st,m): return m.kind!='step'
def ban_vast(st,m): return m.kind!='grow' or BOOK.cards[m.form].size<3
def ban_grow(st,m): return m.kind!='grow'
def ban_place(st,m): return True
def ban_devour(st,m): return m.kind!='attack' or m.light!='devour'
def ban_alldevour(st,m): return m.kind!='attack' or m.light=='devour' or C.force(st,st.active,st.sides[st.active].front,st.sides[st.active].front.form.attacks[m.n])*st.sides[st.active].front.form.attacks[m.n].times<C.left(st,st.sides[1-st.active].front) if st.sides[1-st.active].front else True
BANS={'nodevour':ban_devour,'alldevour':ban_alldevour,'front':ban_feedfront,'path':ban_path,'noghost':ban_ghost,'notheirs':ban_theirs,'ghostfirst':ban_ghostfirst,'nostep':ban_step,'novast':ban_vast,'nogrow':ban_grow}
class Think(P.ThinkingPort):
    def __init__(s,ban): s.ban=ban
    def legal(s,g,d):
        l=P.ThinkingPort.legal(s,g,d)
        if d.kind!='main': return l
        k=[]
        for a in l:
            parts=a.id.split(':')
            m=C.Move(parts[0],a.source or '',tuple(a.targets),form=parts[2] if parts[0]=='grow' else '',n=int(parts[-1]) if parts[0]=='attack' else 0,light='devour' if 'devour' in parts else '')
            if s.ban(g.st,m): k.append(a)
        return k or l
    # greedy: feeds only along
def anyfeed(st,m): return True
class RandFeed(Think):
    """the search chooses everything but which card is fed: the first feedable card goes to the chosen creature"""
    def __init__(s): pass
    def legal(s,g,d):
        l=P.ThinkingPort.legal(s,g,d)
        seen=set(); k=[]
        for a in l:
            if a.kind=='feed':
                if a.targets in seen: continue
                seen.add(a.targets)
            k.append(a)
        return k
def make(name,seat,seed):
    rng=random.Random(seed)
    if name=='random':
        class R:
            def decide(s,g,d,p): return rng.choice(P.THINKING.legal(g,d))
        return R()
    if name=='quick':
        from src.ai.kindling import quick as Q
        class K:
            def decide(s,g,d,p):
                m=Q.pick(g.st,rng); i=P.move_id(m); l=p.legal(g,d)
                f=[a for a in l if a.id==i]
                if f: return f[0]
                t=g.st; al={}
                # the same move under another copy's name
                return next((a for a in l if a.kind==('end_turn' if m.kind=='end' else m.kind)),l[-1])
        return K()
    b=B.BUDGETS['hard']; reply=0; port=P.THINKING; ln=pl=0; tu=6
    for part in name.split('+'):
        if part in ('hard','full'): pass
        elif part=='q': b=dataclasses.replace(b,search_nodes=80,worlds=2)
        elif part=='regular': b=B.BUDGETS['regular']
        elif part in BANS: port=Think(BANS[part])
        elif part=='anyfeed': port=RandFeed()
        elif part[0]=='l': ln=int(part[1:]); pl=pl or 24
        elif part[0]=='p': pl=int(part[1:])
        elif part[0]=='t': tu=int(part[1:])
        elif part=='HARD': return B.Bot(seat,B.LEVELS['hard'],rng)
        elif part[0]=='n': b=dataclasses.replace(b,search_nodes=int(part[1:]))
        elif part[0]=='w': b=dataclasses.replace(b,worlds=int(part[1:]))
        elif part[0]=='r': reply=int(part[1:])
        elif part[0]=='b': b=dataclasses.replace(b,beam=int(part[1:]))
    bot=B.Bot(seat,B.Effort(b,ln,pl,tu),rng); bot.planner.reply=reply
    bot.planner.guard=lambda _:port
    return bot
def play(job):
    d0,d1,seed,b0,b1=job
    g=P.new_game((d0,d1),seed); bots={s:make(n,s,seed*2+i) for i,(s,n) in enumerate(zip(P.SEATS,(b0,b1)))}
    st=g.st; rec=[]; kinds=collections.Counter(); cards=collections.Counter(); n=0; last=0; dt=0
    first=None
    while C.to_move(st) is not None and st.turn<120:
        d=P.THINKING.decision(g); t=time.time(); a=bots[d.seat].decide(g,d,P.THINKING); dt+=time.time()-t
        who=P.SIDE[d.seat]; kinds[a.kind]+=1; n+=1
        nm=None
        for i,c in st.sides[who].hand:
            if i==a.source: nm=c.id
        if a.kind in('lay','play','open') and nm: cards[(st_deck(d0,d1,who),nm)]+=1
        if a.kind=='feed': 
            kinds['feed card' if nm else 'feed own ghost' if any(g[0]==a.source for g in st.sides[who].ghosts) else 'feed their ghost']+=1
        if a.kind=='attack' and 'devour' in a.id: kinds['devour']+=1
        if a.kind=='grow': cards[(st_deck(d0,d1,who),a.id.split(':')[2])]+=1
        st.events=[]; ev=st.events; P.THINKING.apply(g,a); 
        for e in ev:
            if e['kind']=='fall':
                kinds['fall%d'%e['size']]+=1
                if first is None: first=e['side']
        st.events=None
    return (d0,d1,st.winner,st.turn,'fell' if 'fell' in st.cause else st.cause,kinds,cards,first,n,dt)
def st_deck(a,b,w): return (a,b)[w]
def jobs(n,a,b,decks):
    ps=[(x,y) for x in decks for y in decks]; out=[]
    for i in range(n//2):
        x,y=ps[i%len(ps)]; s=100+i
        out+=[(x,y,s,a,b),(x,y,s,b,a)]
    return out
def report(res,full=True):
    t=sorted(r[3] for r in res); n=len(res); k=collections.Counter()
    for r in res: k.update(r[5])
    w0=sum(r[2]==0 for r in res)/n
    ff=[r for r in res if r[7] is not None and r[2] is not None]
    print(f"  n {n} turns {t[n//10]}-{t[n//2]}-{t[9*n//10]}; begins wins {w0:.2f}; first fall loses {sum(r[2]!=r[7] for r in ff)/max(1,len(ff)):.2f}; ends {dict(collections.Counter(r[4] for r in res))}; ms/decision {sum(r[9] for r in res)/sum(r[8] for r in res)*1000:.0f}")
    print("  per game",{a:round(v/n,1) for a,v in sorted(k.items())})
def table(res):
    w=collections.defaultdict(lambda:[0,0])
    for r in res:
        if r[2] is None or r[0]==r[1]: continue
        for x,y,win in ((r[0],r[1],r[2]==0),(r[1],r[0],r[2]==1)): w[x,y][0]+=win; w[x,y][1]+=1; w[x,'all'][0]+=win; w[x,'all'][1]+=1
    ds=[d for d in DECKS if w[d,'all'][1]]
    print('  '+' '*9+' '.join(f'{d[:7]:>7}' for d in ds)+'     all')
    for x in ds: print(f'  {x:9}'+' '.join(f"{100*w[x,y][0]/w[x,y][1]:7.0f}" if w[x,y][1] else '      -' for y in ds+['all']))
def cardrep(res):
    c=collections.Counter(); g=collections.Counter()
    for r in res:
        c.update(r[6]); g[r[0]]+=1; g[r[1]]+=1
    for d in DECKS:
        if not g[d]: continue
        l=[(v/g[d],k) for (dd,k),v in c.items() if dd==d]
        cnt=DECKS[d].counts
        print(' ',d,' '.join(f"{k}{'*%d'%cnt[k] if k in cnt else ''} {v:.2f}" for v,k in sorted(l,reverse=True)))
def run(pool,n,spec,decks=None):
    a,_,b=spec.partition(':'); b=b or a
    res=pool.map(play,jobs(n,a,b,decks or list(DECKS)),chunksize=2)
    if a!=b:
        s=[(r[2]==0)==(i%2==0) for i,r in enumerate(res) if r[2] is not None]; m=sum(s)/len(s)
        print(f"{a} beats {b}: {m:.3f} +-{1.96*(m*(1-m)/len(s))**.5:.3f}")
    else: print(a)
    return res
import pickle
TAG=os.environ.get('TAG') or os.path.basename(ROOT)
def stored(tag,spec):
    f=f'/tmp/kin/res/{tag}/{spec}.pkl'; out=[]
    if os.path.exists(f):
        with open(f,'rb') as h:
            while True:
                try: out+=pickle.load(h)
                except EOFError: break
    return out
def score(spec,res):
    a,_,b=spec.partition(':')
    if not b or a==b: return
    s=[(r[2]==0)==r[10] for r in res if r[2] is not None]; m=sum(s)/len(s)
    return m,1.96*(m*(1-m)/len(s))**.5,len(s)
if __name__=='__main__':
    # sim.py N spec... : N more matches of each, kept in res/<tag>/
    n=int(sys.argv[1]); decks=os.environ.get('DECKS'); decks=decks.split(',') if decks else list(DECKS)
    os.makedirs(f'/tmp/kin/res/{TAG}',exist_ok=True)
    for spec in sys.argv[2:]:
        a,_,b=spec.partition(':'); b=b or a; had=len(stored(TAG,spec)); pend=[]
        ps=[(x,y) for x in decks for y in decks]; random.Random(1).shuffle(ps)
        for k in range(had//2,had//2+(n+1)//2):
            x,y=ps[k%len(ps)]
            for first in (True,False):
                pend.append(play((x,y,100+k,*((a,b) if first else (b,a))))+(first,))
            if len(pend)>=20:
                with open(f'/tmp/kin/res/{TAG}/{spec}.pkl','ab') as h: pickle.dump(pend,h)
                pend=[]
        if pend:
            with open(f'/tmp/kin/res/{TAG}/{spec}.pkl','ab') as h: pickle.dump(pend,h)

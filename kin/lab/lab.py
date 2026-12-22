"""lab.py pairs EFFORT N | duel N a:b ... ; EFFORT = turns/deals[/ahead[/odd]] or quick/hard/regular. Runs from the worktree (cwd)."""
import sys,os,types,random,time,collections
ROOT=os.environ.get('KROOT') or os.getcwd(); sys.path.insert(0,ROOT)
for _p in ('src','src.engine','src.cards','src.ai'):
    _m=types.ModuleType(_p); _m.__path__=[ROOT+'/'+_p.replace('.','/')]; sys.modules[_p]=_m
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
PROCS=int(os.environ.get('PROCS','6'))
def mk(name,seat,seed):
    rng=random.Random(seed)
    if name=='quick': return lambda st:Q.pick(st,rng)
    if name in('hard','regular'): e=getattr(B,name.upper())
    else:
        p=name.split('/'); e=B.Effort(int(p[0]),int(p[1]),int(p[2]) if len(p)>2 else 2,float(p[3]) if len(p)>3 else .12,3.0,int(p[4]) if len(p)>4 else 0)
    return B.Bot(P.SEATS[seat],e,rng).move
def play(job):
    d0,d1,seed,a,b=job
    st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1)); first=None
    got=(collections.Counter(),collections.Counter()); fed=(collections.Counter(),collections.Counter()); k=collections.Counter(); hands=[]
    turn=0
    while st.winner is None and st.turn<120:
        w=C.to_move(st)[0]; m=bots[w](st); k[m.kind]+=1
        if st.turn!=turn: turn=st.turn; hands.append(len(st.sides[st.active].hand))
        c=next((c for j,c in st.sides[w].hand if j==m.source),None)
        if m.kind=='feed':
            if c: fed[w][c.id]+=1
            else: k['own ghost' if any(g[0]==m.source for g in st.sides[w].ghosts) else 'their ghost']+=1
        elif c: got[w][c.id]+=1
        if m.form: got[w][m.form]+=1
        cs=[s.candles for s in st.sides]; C.do(st,m)
        if first is None: first=next((i for i in (0,1) if st.sides[i].candles<cs[i]),None)
    return d0,d1,st.winner,st.turn,first,got,fed,k,st.cause,hands,[s.candles for s in st.sides]
def table(rs):
    ds=[d for d in DECKS if any(d in r[:2] for r in rs)]; w=collections.defaultdict(lambda:[0,0]); n=len(rs); T=sorted(r[3] for r in rs)
    for r in rs:
        if r[0]!=r[1]:
            for a,c,z in((r[0],r[1],0),(r[1],r[0],1)): w[a,c][0]+=r[2]==z; w[a,c][1]+=1
    ff=[r for r in rs if r[4] is not None and r[2] is not None]; H=sorted(h for r in rs for h in r[9])
    print('n',n,'half turns',T[n//10],T[n//2],T[9*n//10],'begins',round(sum(r[2]==0 for r in rs)/n,2),'first to lose a candle loses',round(sum(r[2]!=r[4] for r in ff)/len(ff),2),
      'hand at turn start',H[len(H)//10],H[len(H)//2],H[9*len(H)//10],'winner candles left',round(sum(r[10][r[2]] for r in rs if r[2] is not None)/n,1),
      'empty deck',round(sum(r[8]=='the deck was empty' for r in rs)/n,2))
    k=collections.Counter()
    for r in rs: k.update(r[7])
    print('a match:',{a:round(b/n,1) for a,b in k.most_common()})
    print(' '*9+' '.join(f'{y[:5]:>5}' for y in ds)+'    all')
    for x in ds: print(f'{x:9}'+' '.join(f"{100*w[x,y][0]/max(1,w[x,y][1]):5.0f}" if x!=y else '    -' for y in ds)+f"  {100*sum(w[x,y][0] for y in ds if y!=x)/max(1,sum(w[x,y][1] for y in ds if y!=x)):5.0f}")
def cards(rs):
    use=collections.defaultdict(collections.Counter); won=collections.defaultdict(collections.Counter); fed=collections.defaultdict(collections.Counter); dn=collections.Counter(); dw=collections.Counter()
    for r in rs:
        for i in (0,1):
            d=r[i]; dn[d]+=1; dw[d]+=r[2]==i; use[d].update(r[5][i]); fed[d].update(r[6][i])
            for c in r[5][i]: won[d][c]+=1; won[d][c,'w']+=r[2]==i
    for d in dn:
        print(f"\n{d} {100*dw[d]/dn[d]:.0f}%")
        for name,ids in (('forms',[c for c in use[d] if c not in DECKS[d].counts]),('cards',DECKS[d].counts)):
            print('  '+name+':',' '.join(f"{c}{'*%d'%DECKS[d].counts[c] if c in DECKS[d].counts else ''} {use[d][c]/dn[d]:.2f}"+(f"/fed {fed[d][c]/dn[d]:.2f}" if name=='cards' else '')+f"/{100*won[d][c,'w']/max(1,won[d][c]):.0f}%" for c in sorted(ids,key=lambda c:-use[d][c])))
def pairs(name,n,pool):
    ds=os.environ.get('DECKS','').split(',') if os.environ.get('DECKS') else list(DECKS); g=[(x,y) for x in ds for y in ds]
    return pool.map(play,[(*g[i%len(g)],1000+i,name,name) for i in range(n)],chunksize=4)
def duel(a,b,n,pool):
    ds=list(DECKS); js=[]
    for i in range(n):
        x,y=ds[i//2%6],ds[i//12%6]; js.append((x,y,500+i//2,a,b) if i%2==0 else (x,y,500+i//2,b,a))
    t=time.time(); rs=pool.map(play,js,chunksize=4); w=sum(r[2]==i%2 for i,r in enumerate(rs))/n
    print(f"{a} beats {b}: {w:.3f} +-{1.96*(w*(1-w)/n)**.5:.3f} of {n}, {time.time()-t:.0f} s",flush=True)
if __name__=='__main__':
    with Pool(PROCS) as pool:
        if sys.argv[1]=='pairs':
            t=time.time(); rs=pairs(sys.argv[2],int(sys.argv[3]),pool); table(rs)
            if len(sys.argv)>4: cards(rs)
            print(round(time.time()-t),'s')
        else:
            for p in sys.argv[3:]: duel(*p.split(':'),int(sys.argv[2]),pool)

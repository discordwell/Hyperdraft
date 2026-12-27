"""LAB=x python tune.py LEVEL BASE.json VECTORS MATCHES [-p 4] [-w width] [-o out.json] [-only a,b]
Random changes of all the numbers at once, each vector MATCHES matches against BASE; a regression says which way each number should go."""
import lab,sys,json,random,math,multiprocessing as mp,time
from lab import C,B
from src.ai.clankers import judge as J
def play_all(a):
    """The deck the numbers belong to, against all four, the same deals for every vector's pair."""
    k,change,base,n,lv,d=a[:6]; D=list(C.decks()); L=getattr(B,lv.upper()); jb=J.Judge(base); jn=J.Judge({**base,**change}); w=0
    for m in range(n):
        seed=k*1000+m; r=random.Random(seed); y=D[m//2%4]; seat=m%2; dd=(d,y) if seat==0 else (y,d)
        s=C.new_game(seed,*dd); s.log=None; b=[None,None]; b[seat]=B.Bot(C.SEATS[seat],L,random.Random(seed),jn); b[1-seat]=B.Bot(C.SEATS[1-seat],L,random.Random(seed+1),jb)
        while (q:=C.to_move(s)) is not None: C.do(s,b[q[0]].move(s))
        w+=.5 if s.winner is None else s.winner==seat
    return k,w
def play(a):
    if ALL and a[5]: return play_all(a)
    return play_one(a)
ALL=False
def play_one(a):
    k,change,base,n,lv=a[:5]; D=[a[5]] if len(a)>5 and a[5] else list(C.decks()); L=getattr(B,lv.upper()); jb=J.Judge(base); jn=J.Judge({**base,**change}); w=0
    for m in range(n//2):
        seed=k*1000+m; r=random.Random(seed); x,y=r.choice(D),r.choice(D)
        for seat in (0,1):   # the same deal from both seats: decks cancel
            s=C.new_game(seed,x,y); s.log=None; b=[None,None]; b[seat]=B.Bot(C.SEATS[seat],L,random.Random(seed),jn); b[1-seat]=B.Bot(C.SEATS[1-seat],L,random.Random(seed+1),jb)
            while (q:=C.to_move(s)) is not None: C.do(s,b[q[0]].move(s))
            w+=.5 if s.winner is None else s.winner==seat
    return k,w
def solve(A,b):
    n=len(b); M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i])); M[i],M[p]=M[p],M[i]
        for r in range(n):
            if r!=i:
                f=M[r][i]/M[i][i]; M[r]=[u-f*v for u,v in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
FLOOR={'guards':3.0,'cap':1.5,'dire':3.0,'doomed':6.0,'near':3.0,'lethal':6.0,'guard':.1,'guards':1.0,'tall':.3,'move':0}   # how far a number that is 0 is pushed
def tune(lv,base,V,N,pool,width,only,seed,deck=''):
    names=[k for k in only if FLOOR.get(k)!=0]; size={k:max(abs(base.get(k,0))*width,FLOOR.get(k,10*width if k[:3] in ('on.','yar') else .02)*(1 if '.' in k else width)) for k in names}; rng=random.Random(seed); Z=[]; jobs=[]
    for k in range(V):
        z={n:rng.choice((-1,1)) for n in names} if k%2==0 else {n:-v for n,v in Z[-1].items()}; Z.append(z); jobs.append((seed*100000+k,{n:base.get(n,0)+z[n]*size[n] for n in names},base,N,lv,deck))
    won={}
    for k,w in pool.imap_unordered(play,jobs): won[k-seed*100000]=w
    y=[won[k]/N-.5 for k in range(V)]; print('mean of changed',round(sum(y)/V+.5,4))
    eff={n:sum(z[n]*v for z,v in zip(Z,y))/V for n in names}; se=.5/math.sqrt(V*N)
    return eff,se,size
if __name__=='__main__':
    p=int(lab.opt('-p','4')); width=float(lab.opt('-w','.3')); out=lab.opt('-o'); only=lab.opt('-only'); steps=int(lab.opt('-r','1')); sd=int(lab.opt('-s','1')); gain=float(lab.opt('-g','1')); deck=lab.opt('-deck',''); ALL='-all' in sys.argv; ALL and sys.argv.remove('-all')
    lv,base,V,N=sys.argv[1],json.load(open(sys.argv[2])),int(sys.argv[3]),int(sys.argv[4]); base={**J.SEARCH,**base}
    only=['on.'+c for c in sorted(set(C.decks()[deck].cards)|({'Tinkerling'} if deck=='mirth' else set())) if C.card(c).kind!='program'] if deck and not only else only.split(',') if only else [n for n in J.NAMES]+list(J.SEARCH)
    with mp.Pool(p) as pool:
        for r in range(steps):
            t0=time.time(); eff,se,size=tune(lv,base,V,N,pool,width,only,sd+r,deck)
            print('se',round(se,4),' '.join(f'{n} {base.get(n,0):.2f}:{100*e:+.1f}' for n,e in sorted(eff.items(),key=lambda x:-abs(x[1]))))
            new=dict(base)
            for n,e in eff.items():
                z=e/se
                if abs(z)>1: new[n]=round(base.get(n,0)+gain*size[n]*max(-1.5,min(1.5,z/3)),4)
            k=[(sd+r)*100000+77000+i for i in range(40)]; w=sum(x for _,x in pool.imap_unordered(play,[(q,new,base,50,lv,deck) for q in k])); w0=1000 if not ALL else sum(x for _,x in pool.imap_unordered(play,[(q,base,base,50,lv,deck) for q in k])); print(f'round {r}: new {w/2000:.3f}, before {w0/2000:.3f} +-.022 of 2000, {time.time()-t0:.0f}s',flush=True); w=1000+w-w0
            if w/2000>.495: base=new
            if out: json.dump(base,open(out,'w'),indent=0,sort_keys=True)

"""Toy: vanilla robots, to compare base rules fast. python toy.py"""
import random, sys, itertools, collections, multiprocessing as mp
class R: # rules
    cold=True; layers=True; salvage=0; bays=6; hand=7; hp=25; c0=3; cap=10; refit=False; loose_keep=False; weldcost=0; through=False; crackw=.5; bodyfirst=False; yard=0; yardcost=1; yardone=False
def rob(c): return dict(p=c[2],h=c[3],d=0,m=c[4],parts=[],ready=True,cold=True)
def P(r): return r['p']+sum(x[0] for x in r['parts'])
def H(r): return r['h']-r['d']+sum(x[1]-x[2] for x in r['parts'])
def free(r): return r['m']-sum(x[3] for x in r['parts'])
WP,WH,WB=1.0,.62,.7
def val(p,h): return WP*p+WH*h+WB+.03*p*h if h>0 else 0
def V(r): return val(P(r),H(r))
def hit(p,h,d,parts,n,S):
    """returns (d, parts, taken list)"""
    off=[]
    if S.layers:
        parts=list(parts)
        while parts and n>0:
            x=parts[-1]; k=min(n,x[1]-x[2]); n-=k
            if x[2]+k>=x[1]: parts.pop(); off.append((x[0],x[1],0,x[3]))
            else: parts[-1]=(x[0],x[1],x[2]+k,x[3])
        return d+n,parts,off
    d+=n
    if d>=h+sum(x[1] for x in parts): return d,[], [(x[0],x[1],0,x[3]) for x in parts]
    return d,parts,off
def alive(r,S): return (r['d']<r['h']) if S.layers else (r['d']<r['h']+sum(x[1] for x in r['parts']))
def pv(r,n,S):
    """value after taking n, and value of the best part that came off"""
    d,parts,off=hit(r['p'],r['h'],r['d'],r['parts'],n,S)
    base=r['h'] if S.layers else r['h']+sum(x[1] for x in parts)
    if not S.layers and off: v=0
    elif d>=base: v=0
    else: v=val(r['p']+sum(x[0] for x in parts), r['h']-d+sum(x[1]-x[2] for x in parts))
    return v, max((WP*x[0]+WH*x[1] for x in off),default=0)
def lifew(h): return .55 if h>16 else .8 if h>10 else 1.3 if h>5 else 2.2
def left(r,n,S):
    tot=r['h']-r['d']+sum(x[1]-x[2] for x in r['parts']); return max(0,n-tot)
def blocks(att,dfn,life,S,agg=1.0):
    """best assignment for the defender: list attacker idx->blocker idx or None; value to defender"""
    A=len(att); B=[i for i,b in enumerate(dfn) if b['ready']]
    PA=[P(a) for a in att]; w=lifew(life)
    gain=[]
    for i,a in enumerate(att):
        va=V(a); row={}
        for j in B:
            b=dfn[j]; av,ao=pv(a,P(b),S); bv,bo=pv(b,PA[i],S)
            row[j]=(va-av)-(V(b)-bv)+(ao-bo)*.7*S.salvage + ((PA[i]-(left(b,PA[i],S) if S.through else 0))*w)
        gain.append(row)
    best=None
    for boost in (0,1.0,3.0,100.):
        used=set(); asg=[None]*A
        order=sorted(((g+boost*PA[i],i,j) for i,row in enumerate(gain) for j,g in row.items()),reverse=True)
        for g,i,j in order:
            if g<=0: break
            if asg[i] is None and j not in used: asg[i]=j; used.add(j)
        # one improvement: swap pairs
        for i in range(A):
            for k in range(i):
                if asg[i] is not None and asg[k] is not None and gain[i][asg[k]]+gain[k][asg[i]]>gain[i][asg[i]]+gain[k][asg[k]]: asg[i],asg[k]=asg[k],asg[i]
        dmg=sum(PA[i] if asg[i] is None else (left(dfn[asg[i]],PA[i],S) if S.through else 0) for i in range(A))
        v=sum(gain[i][asg[i]] for i in range(A) if asg[i] is not None)-sum(PA)*w-(1000 if dmg>=life else 0)
        if best is None or v>best[0]: best=(v,asg,dmg)
        if dmg<life: break
    return best
def crack(me,opp,melife,S):
    """what the opponent's untapped side threatens next turn, roughly"""
    pw=sum(P(o) for o in opp); bl=sorted((P(o) for o in opp),reverse=True)
    n=sum(1 for r in me if r['ready'])
    un=sum(bl[n:])
    return un*lifew(melife)*S.crackw+(60 if un>=melife else 0)
def attack(me,opp,mylife,oplife,S):
    can=[r for r in me if r['ready'] and not(S.cold and r['cold'])]
    can=[r for r in can if P(r)>0]
    def score(sub):
        v,asg,d=blocks(sub,opp,oplife,S) if sub else (0,[],0)
        ids={id(r) for r in sub}
        for r in me:
            r['_r']=r['ready']
            if id(r) in ids: r['ready']=False
        c=crack(me,opp,mylife,S)
        for r in me: r['ready']=r.pop('_r')
        return -v-c
    cur=[]; best=score([])
    al=score(can)
    if al>best: cur=list(can); best=al
    imp=True
    while imp:
        imp=False
        for r in can:
            t=[x for x in cur if x is not r] if any(x is r for x in cur) else cur+[r]
            s=score(t)
            if s>best+1e-9: cur,best,imp=t,s,True
    return cur
class Side:
    def __init__(s,deck,rng,style): s.lib=deck[:]; rng.shuffle(s.lib); s.hand=[]; s.f=[]; s.loose=[]; s.life=0; s.style=style
def fits(r,c): return free(r)>=c[4]
def build(s,opp,comp,S,after,M):
    """greedy by value per compute; guns before the fight on robots that can attack"""
    while True:
        opts=[]
        for x in list(s.loose):
            if s.style=='never': break
            for r in s.f:
                if free(r)>=x[3] and comp>=S.weldcost: opts.append((50+V_weld(r,x,S,after,s,opp),'loose',x,r,S.weldcost))
        if S.yard and s.style!='never' and comp>=S.yardcost and not (S.yardone and s.tookone):
            for x in YARD:
                for r in s.f:
                    if free(r)>=x[3]: opts.append((V_weld(r,x,S,after,s,opp)/max(.7,S.yardcost),'yard',x,r,S.yardcost))
        for c in s.hand:
            if c[1]>comp: continue
            if c[0]=='C':
                if len(s.f)<S.bays: opts.append(((val(c[2],c[3])+.25*c[4])/c[1],'C',c,None,c[1]))
                if S.refit:
                    for r in s.f:
                        if c[4]>=r['m']-free(r) and c[2]+c[3]>r['p']+r['h']-r['d']+1:
                            g=val(c[2]+P(r)-r['p'],c[3]+H(r)-(r['h']-r['d']))-V(r)-(0 if not r['ready'] or r['cold'] else P(r)*.5)
                            opts.append((g/c[1],'F',c,r,c[1]))
            elif s.style!='never':
                x=(c[2],c[3],0,c[4])
                for r in s.f:
                    if fits(r,c): opts.append((V_weld(r,x,S,after,s,opp)/c[1],'P',c,r,c[1]))
        if not opts: return comp
        o=max(opts,key=lambda t:t[0])
        if o[0]<=0.2: return comp
        _,k,c,r,cost=o; comp-=cost; M[k]+=1
        if k=='loose': s.loose.remove(c); r['parts'].append(c)
        elif k=='yard': YARD.remove(c); r['parts'].append(c); s.tookone=True
        else:
            s.hand.remove(c)
            if k=='C': s.f.append(rob(c))
            elif k=='F':
                n=rob(c); n['parts']=r['parts']; s.f[[i for i,q in enumerate(s.f) if q is r][0]]=n
            else: r['parts'].append((c[2],c[3],0,c[4]))
def V_weld(r,x,S,after,s,opp):
    v=val(P(r)+x[0],H(r)+x[1])-V(r)
    if not after and r['ready'] and not r['cold']: v+=x[0]*.5
    tall=getattr(s,'tall',0)
    if s.style=='tall': v+=.15*len(r['parts'])
    if s.style=='wide': v-=.8*len(r['parts'])
    return v
YARD=[]
def play(seed,da,db,S,sa='build',sb='build',cap=60):
    YARD.clear(); rng=random.Random(seed); s=[Side(da,rng,sa),Side(db,rng,sb)]; M=collections.Counter()
    for x in s: x.life=S.hp; x.hand=[x.lib.pop() for _ in range(S.hand)]
    t=0; lead=None
    while t<cap:
        t+=1; me,op=s[(t-1)%2],s[t%2]; me.tookone=False
        for r in me.f: r['ready']=True; r['cold']=False
        while len(me.hand)<S.hand and me.lib: me.hand.append(me.lib.pop())
        comp=min(S.cap,S.c0+t)
        # guns first, then fight, then bodies
        if S.bodyfirst or not S.cold: comp=build(me,op,comp,S,False,M)
        hold=[c for c in me.hand if c[0]=='C']
        me.hand=[c for c in me.hand if c[0]=='P']; comp=build(me,op,comp,S,False,M); me.hand+=hold
        if t>2:
            at=attack(me.f,op.f,me.life,op.life,S)
            if at:
                v,asg,_=blocks(at,op.f,op.life,S)
                M['att']+=len(at); M['attp']+=sum(1 for r in at if r['parts']); M['att2']+=sum(1 for r in at if len(r['parts'])>1); M['blk']+=sum(1 for j in asg if j is not None)
                take=[[],[]]
                for a,j in zip(at,asg):
                    a['ready']=False
                    if j is None: op.life-=P(a); continue
                    b=op.f[j]; pa,pb=P(a),P(b)
                    if S.through: op.life-=left(b,pa,S)
                    b['d'],b['parts'],o1=hit(b['p'],b['h'],b['d'],b['parts'],pa,S); a['d'],a['parts'],o2=hit(a['p'],a['h'],a['d'],a['parts'],pb,S)
                    M['off']+=len(o1)+len(o2)
                    if not S.layers:
                        if o1: b['d']=99
                        if o2: a['d']=99
                    if S.salvage:
                        if o1: x=max(o1,key=lambda x:x[0]+x[1]*.6); me.loose.append(x); M['taken']+=1; o1.remove(x)
                        if o2: x=max(o2,key=lambda x:x[0]+x[1]*.6); op.loose.append(x); M['taken']+=1; o2.remove(x)
                    if S.yard: YARD.extend(o1+o2)
                    if S.loose_keep: op.loose+=o1; me.loose+=o2
                for x in s:
                    n=len(x.f); YARD.extend((p[0],p[1],0,p[3]) for r in x.f if not alive(r,S) for p in r['parts'] if S.yard); x.f=[r for r in x.f if alive(r,S)]; M['dead']+=n-len(x.f)
                if op.life<=0: return (t-1)%2,t,M,lead
        comp=build(me,op,comp,S,True,M)
        M['idle']+=comp; M['turns']+=1; M['floor']+=len(me.f)
        if t==6: lead=sum(V(r) for r in s[0].f)+s[0].life*.6-sum(V(r) for r in s[1].f)-s[1].life*.6
    return None,t,M,lead
def deck(nc,eff,curve=(1,2,2,3,3,4,5),weap=.5,rngseed=5,chass=2.6,mounts=2):
    """nc of 60 are chassis at `chass` value a compute; parts at eff times that"""
    D=[]; r=random.Random(rngseed)
    for i in range(60):
        c=curve[i%len(curve)]
        if i<nc:
            tot=chass*c+1.2; p=max(1,round(tot*.42)); D.append(('C',c,p,max(1,round(tot-p)),mounts+(c>=4)))
        else:
            tot=chass*c*eff; w=(i%2==0) 
            if w: h=1 if c<4 else 2; p=max(1,round(tot-h)); D.append(('P',c,p,h,1))
            else: h=max(1,round(tot*1.15)); D.append(('P',c,0,h,1))
    return D
def job(a):
    S=R(); 
    for k,v in a['r'].items(): setattr(S,k,v)
    return play(a['seed'],a['da'],a['db'],S,a.get('sa','build'),a.get('sb','build'))
class Ser:
    def map(s,f,j,chunksize=1): return [f(x) for x in j]
def match(pool,rules,da,db,n,sa='build',sb='build'):
    jobs=[dict(seed=i,r=rules,da=da if i%2==0 else db,db=db if i%2==0 else da,sa=sa if i%2==0 else sb,sb=sb if i%2==0 else sa) for i in range(n)]
    W=0; T=[]; M=collections.Counter(); first=0; L=[0,0]
    for i,(w,t,m,lead) in enumerate(pool.map(job,jobs,chunksize=10)):
        W+=.5 if w is None else (w==i%2); T.append(t); M+=m; first+=w==0
        if lead and w is not None: L[1]+=1; L[0]+=(lead>0)==(w==0)
    T.sort(); G=n
    return dict(win=round(W/n,2),med=T[n//2],p10=T[n//10],p90=T[9*n//10],first=round(first/n,2),lead=round(L[0]/max(1,L[1]),2),attp=round(M['attp']/max(1,M['att']),2),att2=round(M['att2']/max(1,M['att']),2),blk=round(M['blk']/G,1),off=round(M['off']/G,1),taken=round(M['taken']/G,1),dead=round(M['dead']/G,1),floor=round(M['floor']/max(1,M['turns']),1),yard=round(M['yard']/G,1),idle=round(M['idle']/max(1,M['turns']),1))
if __name__=='__main__':
    pool=mp.Pool(3); N=int(sys.argv[1]); eff=float(sys.argv[2])
    b=deck(28,eff); sw=deck(60,eff)
    CF={'today':dict(cold=False,layers=False,bays=99),'cold':dict(layers=False,bays=99),'layers':dict(bays=99),'layers+through':dict(through=True,bays=99),
        'thr no layers':dict(layers=False,through=True,bays=99),'lay+thr+salv':dict(through=True,salvage=1,bays=99),'lay+thr+refit5':dict(through=True,refit=True,bays=5)}
    for name in (sys.argv[3].split(',') if len(sys.argv)>3 else CF):
        r=CF[name]; x=match(pool,r,b,sw,N); y=match(pool,r,b,b,N)
        print(f'eff {eff} {name:14} builder v swarm {x["win"]:.2f} | mirror',{k:v for k,v in y.items() if k!='win'},flush=True)

import os
"""lab.py [SNAP=name] duel A B [n=..] [secs=..] [procs=..] [same] | table A [secs=..] [cards] | one line per result kept in OUT if out=
A pilot: level[:k=v,...] where k is a field of Level, or a Weights field (w.k=v)"""
import sys,os,random,time,json
from collections import defaultdict
SN=os.environ.get('SNAP','p0'); sys.path.insert(0,'/tmp/finb2/snap/'+SN)
os.environ.setdefault('PYTHONHASHSEED','0')
from dataclasses import replace
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import search as S, mind as M, worth as W
JS={}
def JD(name):
    from src.ai.finance import judge as J
    if name is None: return J.JUDGE
    if name not in JS: JS[name]=J.Judge(json.load(open('/tmp/finb2/j/'+name+'.json')) if name!='old' else {})
    return JS[name]
class Q:
    '''the quick player itself: whole turns, seeing what lies there'''
    def __init__(s,seat,j,kw): s.seat,s.j,s.b,s.kw=seat,j,kw.pop('b',0),kw; s.m=M.Mind(seat,S.Level(width=1,nodes=90),random.Random(1),j)
    def turn(s,f): return S.quick_turn(f,s.j,**{k:(bool(v) if k=='few' else v) for k,v in s.kw.items()})
def pilot(spec,seat,seed):
    lev,_,rest=spec.partition(':'); lv=(S.Level(width=1,nodes=90) if lev in('q','quick') else M.LEVELS[lev]); w=W.WEIGHTS; kw={}; jf=None
    for x in filter(None,rest.split(',')):
        k,v=x.split('=')
        if k=='j': jf=v
        elif k.startswith('w.'): w=replace(w,**{k[2:]:float(v)})
        elif hasattr(lv,k): lv=replace(lv,**{k:type(getattr(lv,k))(float(v))})
        else: kw[k]=int(v)
    if lev=='q': q=Q(seat,JD(jf),kw); q.w=w; return q
    m=M.Mind(seat,lv,random.Random(seed),JD(jf),**kw); return m
def play(seed,da,db,A,B,first=None,trace=None):
    f=C.new_floor(seed,(F.deck(da),F.deck(db)),first); f.log=[]
    minds=[pilot(A,0,seed*2+1),pilot(B,1,seed*2+2)]
    st=defaultdict(float); played=[set(),set()]; seen=[set(),set()]; mt=[0.0,0.0]; mx=[0.0,0.0]; n=[0,0]
    opened=None; early=[set(),set()]; tl=[]; ls=[defaultdict(int),defaultdict(int)]
    while f.winner is None and f.turn<100:
        m=C.to_move(f)
        if f.phase=='main' and (not tl or tl[-1][0]!=f.turn): tl.append([f.turn,f.active]+[x for i in (0,1) for x in (f.seats[i].capital,sum(f.attack(p) for p in f.seats[i].floor),f.seats[i].debt,len(f.seats[i].hand))])
        if opened is None and f.phase!='deal': opened=[sorted(c.name for _,c in f.seats[i].hand) for i in (0,1)]
        if isinstance(minds[m],Q):
            t=time.process_time()
            if f.phase=='main' and f.ask is None:
                f=minds[m].turn(f)
                if f.winner is None: C.apply(f,('end',))
            elif f.phase=='block':
                if minds[m].b:
                    for mv in minds[m].m._blocks(f,None): C.apply(f,mv)
                else: S.answer_block(f,minds[m].w)
            elif f.phase=='deal': C.apply(f,('keep',))
            mt[m]+=time.process_time()-t; f.log=[]; continue
        t=time.process_time(); mv=minds[m].move(f); t=time.process_time()-t
        mt[m]+=t; mx[m]=max(mx[m],t); n[m]+=1
        s=f.seats[m]
        if mv[0]=='play':
            c=next(c for i,c in s.hand if i==mv[1]); played[m].add(c.name)
            if f.turn<=6: early[m].add(c.name)
        if mv[0]=='end':
            for _,c in s.hand: st[f'held{m}:'+c.name]+=1
            st['turns']+=1; st['debt']+=s.debt; st['indebt']+=s.debt>0
        if trace: trace(f,m,mv)
        for i in (0,1): seen[i].update(c.name for _,c in f.seats[i].hand)
        why=C.apply(f,mv); assert why is None,(mv,why)
        for e in f.log:
            if e['what']=='capital' and e['n']<0: st['L:'+e['why']]-=e['n']; ls[e['seat']][e['why']]-=e['n']
    for i in (0,1): seen[i].update(played[i]); seen[i].update(c.name for _,c in f.seats[i].hand)
    return dict(da=da,db=db,A=A,B=B,w=f.winner,first=f.first,turn=f.turn,cause=f.cause,t=mt,mx=mx,n=n,played=[sorted(x) for x in played],seen=[sorted(x) for x in seen],open=opened,early=[sorted(x) for x in early],tl=tl,loss=ls,st=dict(st))
def job(a):
    try: return a,play(*a)
    except Exception as e:
        import traceback; return a,dict(err=' / '.join(traceback.format_exc().splitlines()[-7:]))
def jobs_duel(A,B,same,s0):
    D=list(F.DECKS); g=0
    while True:
        i=g%6; da=D[i]; db=da if same else D[(i+1+(g//6)%5)%6]
        for sw in (0,1): yield (7000+s0+g,da,db,*((A,B) if not sw else (B,A)))
        g+=1
def jobs_table(A,s0,only):
    D=list(F.DECKS); P=[(a,b) for a in D for b in D if a!=b]
    if only: P=[p for p in P if set(p)&set(only)] if len(only)==1 else [p for p in P if set(p)<=set(only)]
    no=[set(x.replace('_',' ').split('+')) for x in os.environ.get('SKIP','').split(',') if x]; P=[p for p in P if set(p) not in no]
    g=0
    while True:
        a,b=P[g%len(P)]; r=g//len(P); yield (100000+s0+g,a,b,A,A); g+=1
errs=[0]
def runit(gen,procs,secs,n,out):
    import multiprocessing as mp, itertools
    end=time.time()+secs; res=[]
    def feed():
        for k,j in enumerate(gen):
            if n and k>=n or time.time()>end: return
            yield j
    fo=open(out,'a') if out else None
    with mp.Pool(procs) as p:
        sem=__import__('threading').Semaphore(procs*2)
        def slow():
            for j in feed(): sem.acquire(); yield j
        for a,r in p.imap_unordered(job,slow()):
            sem.release()
            if 'err' in r:
                if not res: print('ERR',a,r['err'][-400:],flush=True); p.terminate(); os._exit(1)
                errs[0]+=1; errs[0]<4 and print('ERR',a,r['err'][:200]); continue
            res.append(r)
            if fo: fo.write(json.dumps(r)+'\n'); fo.flush()
    return res
def pm(p,n): return f"{p:.3f}+-{1.96*(p*(1-p)/max(n,1))**.5:.3f}"
def duel_report(res,A,B):
    w=n=0; per=defaultdict(lambda:[0,0]); ta=[];tb=[];ma=[]
    for r in res:
        sw=r['A']!=A; won=(r['w']==0)!=sw; w+=won; n+=1; d=r['db'] if sw else r['da']; per[d][0]+=won; per[d][1]+=1
        i=1 if sw else 0; ta.append(r['t'][i]/(r['turn']/2)); tb.append(r['t'][1-i]/(r['turn']/2)); ma.append(r['mx'][i])
    print(f"{A}  v  {B}: {pm(w/max(n,1),n)} of {n}; ms a turn {1000*sum(ta)/n:.1f} v {1000*sum(tb)/n:.1f}, longest {max(ma):.1f}")
    print('  with',{k:f"{a/b:.2f} ({b})" for k,(a,b) in sorted(per.items())},flush=True)
def table_report(res,cards=False):
    D=list(F.DECKS); both=defaultdict(lambda:[0,0]); fst=0; n=len(res); L=defaultdict(float); turns=sorted(r['turn'] for r in res); T=I=0; cause=defaultdict(int)
    seen=defaultdict(lambda:[0,0,0,0]); 
    for r in res:
        a,b,w=r['da'],r['db'],r['w']; both[a,b][0]+=w==0; both[a,b][1]+=1; both[b,a][0]+=w==1; both[b,a][1]+=1; fst+=w==r['first']; cause[r['cause']]+=1
        for k,v in r['st'].items():
            if k.startswith('L:'): L[k[2:]]+=v
        T+=r['st'].get('turns',0); I+=r['st'].get('indebt',0)
        for i,d in ((0,a),(1,b)):
            for c in r['seen'][i]:
                x=seen[d,c]; p=c in r['played'][i]; x[0]+=1; x[1]+=p; x[2]+=p and w==i; x[3]+=(not p) and w==i
    print(f"{n} matches; first seat {pm(fst/n,n)}; half-turns p10/50/90 {turns[n//10]}/{turns[n//2]}/{turns[n*9//10]}; in debt {I/max(T,1):.0%}; ends {dict(cause)}")
    s=sum(L.values()); print("  lost to",{k:f"{v/s:.0%}" for k,v in sorted(L.items(),key=lambda x:-x[1])})
    print("  "+" "*13+" ".join(f"{b[:9]:>9}" for b in D)+"      all")
    for a in D:
        x=sum(both[a,b][0] for b in D if b!=a); y=sum(both[a,b][1] for b in D if b!=a)
        print(f"  {a:13}"+" ".join(f"{both[a,b][0]/both[a,b][1]:5.2f}/{both[a,b][1]:<3}" if both[a,b][1] else '        -' for b in D)+f"  {x/max(y,1):.2f} ({y})")
    if cards:
        for d in D:
            base=[sum(both[d,b][j] for b in D if b!=d) for j in (0,1)]; bw=base[0]/max(1,base[1])
            print("  ",d,f"{bw:.2f}: card played% / win when played - win when seen and not")
            print("     "+"; ".join(f"{c} {x[1]/x[0]:.0%} {x[2]/max(1,x[1]):.2f}|{x[3]/max(1,x[0]-x[1]):.2f}" for c in F.DECKS[d] for x in [seen[d,c]] if x[0]))
def open_report(res):
    D=list(F.DECKS)
    for d in D:
        n=w=0; o=defaultdict(lambda:[0,0]); e=defaultdict(lambda:[0,0])
        for r in res:
            for i,x in ((0,r['da']),(1,r['db'])):
                if x!=d: continue
                n+=1; w+=r['w']==i
                for c in set(r['open'][i]): o[c][0]+=1; o[c][1]+=r['w']==i
                for c in r['early'][i]: e[c][0]+=1; e[c][1]+=r['w']==i
        print(f"{d} {w/max(n,1):.2f} of {n}\n   in the opening hand: "+"; ".join(f"{c} {b/a:.2f} ({a})" for c,(a,b) in sorted(o.items(),key=lambda x:-x[1][1]/x[1][0]) if a>=n*.08)+"\n   played by turn 3: "+"; ".join(f"{c} {b/a:.2f} ({a})" for c,(a,b) in sorted(e.items(),key=lambda x:-x[1][1]/x[1][0]) if a>=n*.08))
if __name__=='__main__':
    kw=dict(x.split('=',1) for x in sys.argv[2:] if '=' in x and ':' not in x and x.split('=')[0] in('n','secs','procs','seed','out','only')); pos=[x for x in sys.argv[2:] if x.split('=')[0] not in kw]
    procs=int(kw.get('procs',3)); secs=float(kw.get('secs',60)); n=int(kw.get('n',0)); s0=int(kw.get('seed',0)); out=kw.get('out')
    if sys.argv[1]=='duel': A,B=pos[:2]; duel_report(runit(jobs_duel(A,B,'same' in pos,s0),procs,secs,n,out),A,B)
    elif sys.argv[1]=='table':
        table_report(runit(jobs_table(pos[0],s0,[x.replace('_',' ') for x in kw['only'].split(',')] if 'only' in kw else None),procs,secs,n,out),'cards' in pos)
    elif sys.argv[1]=='show':
        res=[json.loads(l) for p in pos if p not in('cards','hands') for l in open(p)]; table_report(res,'cards' in pos)
        if 'hands' in pos: open_report(res)

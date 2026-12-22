"""LAB=name python lab.py CMD ...     (cc/NAME holds the compiled tree)
  duel A B N [mirror|mixed] [-p 4]    N deals, each from both seats, A against B
  pairs L N [-p 4] [-cards] [-o out.jsonl] [-d deckA,deckB]   all pairings but mirrors, N deals each, both seats
A level: hard | hard:ends=8,seconds=2 | file.py:make   (weights by w.life=12)"""
import sys,os,types,random,time,json,collections,math,multiprocessing as mp,importlib,importlib.util
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.environ.get('ROOT') or os.path.join(HERE,'cc',os.environ.get('LAB','base')); sys.path.insert(0,ROOT); sys.path.insert(1,HERE)
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from dataclasses import replace, fields
_J={}
def judge(f):
    from src.ai.clankers import judge as J
    if f not in _J: _J[f]=J.Judge(json.load(open(os.path.join(HERE,f))))
    return _J[f]
def level(spec):
    if '.py' in spec:
        f,_,rest=spec.partition('@'); m=importlib.import_module(os.path.basename(f)[:-3]); return m.make(rest)
    name,_,ch=spec.partition(':'); lv=getattr(B,name.upper()); w=None; e=None
    for kv in filter(None,ch.split(',')):
        k,v=kv.split('=')
        if k=='judge': w=judge(v)
        elif k=='end': e=judge(v)
        else:
            t=type(getattr(lv,k)); lv=replace(lv,**{k:(v in('1','True')) if t is bool else t(float(v))})
    return lambda seat,rng:B.Bot(seat,lv,rng,w or B.JUDGE,False,e or w or B.JUDGE)
own_turn=lambda t:(t+1)//2
def game(seed,decks,specs,watch=None):
    s=C.new_game(seed,*decks); s.log=None; bots=[level(x)(C.SEATS[i],random.Random(seed*7+i)) for i,x in enumerate(specs)]
    P=[collections.Counter(),collections.Counter()]; M=[collections.Counter(),collections.Counter()]; top=[0.,0.]; seen=[collections.Counter(),collections.Counter()]
    for i in (0,1): seen[i].update(s.names[x].name for x in s.seats[i].hand)
    snap=[]; keeps=[None,None]; at=[{},{}]; came={x:0 for q in s.seats for x in q.hand}; wait=[collections.defaultdict(list),collections.defaultdict(list)]
    while (who:=C.to_move(s)) is not None:
        if who[1]=='main' and (not snap or snap[-1][0]!=s.turn): snap.append([s.turn,*[[q.life,sum(max(0,p-r.turn) for r,p in zip(q.floor,C.powers(s,j))),sum(C.body(r) for r in q.floor),len(q.floor),sum(len(r.parts) for r in q.floor)] for j,q in enumerate(s.seats)]])
        i=who[0]; t0=time.perf_counter(); m=bots[i].move(s); dt=time.perf_counter()-t0; M[i]['ms']+=1000*dt; M[i]['n']+=1; top[i]=max(top[i],dt)
        if watch: watch(s,m)
        k=m[0]
        if k in('build','weld','run','set up'): P[i][s.names[m[1]].name]+=1
        if k in('build','weld','run','set up'): at[i].setdefault(s.names[m[1]].name,s.turn); wait[i][s.names[m[1]].name].append((s.turn-came.get(m[1],s.turn))//2 if came.get(m[1]) else own_turn(s.turn)-1)
        if k=='keep': keeps[i]=[s.names[x].name for x in s.seats[i].hand]
        if k=='yard': M[i]['yard']+=1; P[i]['yard:'+next(p.card.name for p in s.yard if p.id==m[1])]+=1
        if k=='end': M[i]['unspent']+=s.seats[i].compute; M[i]['turns']+=1; M[i]['held']+=len(s.seats[i].hand)
        old=[set(q.hand) for q in s.seats]; C.do(s,m)
        for j in (0,1): seen[j].update(s.names[x].name for x in s.seats[j].hand if x not in old[j]); came.update({x:s.turn for x in s.seats[j].hand if x not in old[j]})
    return dict(seed=seed,decks=decks,specs=specs,win=s.winner,turn=s.turn,cause=s.cause,life=[q.life for q in s.seats],P=[dict(p) for p in P],seen=[dict(x) for x in seen],M=[dict(m) for m in M],top=top,lib=[len(q.lib) for q in s.seats],snap=snap,keeps=keeps,at=at,wait=[dict(w) for w in wait])
def job(a): return game(*a)
def run(jobs,procs,out=None):
    f=open(out,'a') if out else None
    with mp.Pool(procs) as pool:
        for r in pool.imap_unordered(job,jobs,chunksize=1):
            if f: f.write(json.dumps(r)+'\n'); f.flush()
            yield r
def pm(w,n): p=w/max(1,n); return f'{p:.3f} +-{2*math.sqrt(max(.01,p*(1-p))/max(1,n)):.3f} of {n}'
def opt(name,default=None):
    if name in sys.argv:
        i=sys.argv.index(name); v=sys.argv[i+1]; del sys.argv[i:i+2]; return v
    return default
def show_pairs(R,cards=False):
    D=list(C.decks()); W=collections.defaultdict(list); T=[]; first=0; cz=collections.Counter()
    for r in R:
        a,b=r['decks']; w=.5 if r['win'] is None else float(r['win']==0); first+=w; W[a,b].append(w); W[b,a].append(1-w) if a!=b else None; T.append(r['turn']); cz['overtime' if r['cause']=='overtime' else 'robots']+=1
    T.sort(); n=len(T); print(f'{n} matches, turns {T[n//10]} {T[n//2]} {T[9*n//10]}, first {pm(first,n)}, {dict(cz)}, ms/move {sum(m["ms"] for r in R for m in r["M"])/sum(m["n"] for r in R for m in r["M"]):.0f}, longest {max(max(r["top"]) for r in R):.1f}s')
    print(' '*9+' '.join(f'{d:>12}' for d in D)+'   share')
    for a in D:
        o=[x for b in D if b!=a for x in W[a,b]]
        print(f'{a:9}'+' '.join(f'{100*sum(W[a,b])/len(W[a,b]):7.0f} ({len(W[a,b]):3})' if W[a,b] and a!=b else ' '*12 for b in D)+f'   {pm(sum(o),len(o))}')
    if cards:
        for d in D:
            pl=collections.Counter(); sn=collections.Counter(); wn=collections.Counter(); gp=collections.Counter(); g=0; gw=0
            for r in R:
                for i in (0,1):
                    if r['decks'][i]!=d: continue
                    g+=1; won=r['win']==i; gw+=won
                    pl.update({k:v for k,v in r['P'][i].items()}); sn.update(r['seen'][i])
                    for k in r['P'][i]: gp[k]+=1; wn[k]+=won
            print(f'== {d} {g} seats, wins {gw/max(1,g):.2f}. card xcopies: drawn a match, played of drawn, win when played')
            cnt=collections.Counter(C.decks()[d].cards)
            print('  '+'; '.join(f'{c} x{cnt[c]} {sn[c]/g:.2f} {pl[c]/max(1,sn[c]):.2f} w{wn[c]/max(1,gp[c]):.2f}' for c in sorted(cnt,key=lambda c:-pl[c]/max(1,sn[c]))))
            print('  yard: '+', '.join(f'{k[5:]} {v/g:.2f}' for k,v in pl.most_common() if k.startswith('yard:'))[:500])
def main():
    procs=int(opt('-p','4')); out=opt('-o'); ds=opt('-d'); off=int(opt('-s','0')); cards='-cards' in sys.argv
    if cards: sys.argv.remove('-cards')
    cmd=sys.argv[1]; D=list(C.decks()); t0=time.time()
    if cmd=='duel':
        a,b,N=sys.argv[2],sys.argv[3],int(sys.argv[4]); how=sys.argv[5] if len(sys.argv)>5 else 'mirror'; dd=ds.split(',') if ds else D
        P=[(d,d) for d in dd] if how=='mirror' else [(x,y) for x in dd for y in D if x!=y]
        jobs=[]
        for k in range(N):
            x,y=P[k%len(P)]; sd=off+100+k
            jobs+=[(sd,(x,y),(a,b)),(sd,(y,x),(b,a))]
        w=n=0; by=collections.defaultdict(list); ms=collections.Counter(); T=[]; top={a:0,b:0}
        for r in run(jobs,procs,out):
            i=r['specs'].index(a) if a!=b else 0; v=.5 if r['win'] is None else float(r['win']==i); w+=v; n+=1; by[r['decks'][i]].append(v); T.append(r['turn'])
            for j in (0,1): ms[r['specs'][j]]+=r['M'][j]['ms']; ms[r['specs'][j],'n']+=r['M'][j]['n']; top[r['specs'][j]]=max(top[r['specs'][j]],r['top'][j])
        print(f'{a} v {b} ({how}): {pm(w,n)} | '+' '.join(f'{d} {sum(v)/len(v):.2f}({len(v)})' for d,v in sorted(by.items()))+f' | turns {sorted(T)[len(T)//2]} | ms/move '+' v '.join(f'{ms[x]/max(1,ms[x,"n"]):.0f} (longest {1000*top[x]:.0f})' for x in (a,b))+f' | {time.time()-t0:.0f}s',flush=True)
    elif cmd=='pairs':
        L,N=sys.argv[2],int(sys.argv[3]); dd=ds.split(',') if ds else None
        jobs=[(off+1000+k,(x,y),(L,L)) for k in range(N) for x in D for y in D if x!=y and (not dd or (x in dd and y in dd) or (len(dd)==1 and dd[0] in (x,y)))]
        R=list(run(jobs,procs,out)); show_pairs(R,cards); print(f'{time.time()-t0:.0f}s')
    elif cmd=='show':
        show_pairs([json.loads(l) for f in sys.argv[2:] for l in open(f)],cards)
if __name__=='__main__': main()

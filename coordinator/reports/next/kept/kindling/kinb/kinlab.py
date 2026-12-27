"""Kindling lab. Runs from the worktree (cwd) or KROOT.
  lab.py pairs SPEC N [out.jsonl]          every ordered pairing in turn; table + cards with -c
  lab.py duel N A B [A B ...]               both seats of the same deal, over all decks
SPEC: quick | regular | hard | key=val,key=val on top of hard (turns=60,deals=8) | file.py@SPEC (file gives Bot)"""
import sys,os,types,random,time,collections,json,importlib.util,dataclasses
ROOT=os.environ.get('KROOT') or os.getcwd(); sys.path.insert(0,ROOT)
for _p in ('src','src.engine','src.cards','src.ai'):
    _m=types.ModuleType(_p); _m.__path__=[ROOT+'/'+_p.replace('.','/')]; sys.modules[_p]=_m
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
PROCS=int(os.environ.get('PROCS','4')); SEED=int(os.environ.get('SEED','1000'))
_mods={}
def _bot(path):
    if path not in _mods:
        s=importlib.util.spec_from_file_location('b%d'%len(_mods),path); m=importlib.util.module_from_spec(s); sys.modules[s.name]=m; s.loader.exec_module(m); _mods[path]=m
    return _mods[path]
def mk(name,seat,seed):
    rng=random.Random(seed); mod=B
    if '@' in name: path,name=name.split('@'); mod=_bot(path)
    if name=='quick': return lambda st:mod.pick(st,rng)
    if name in('hard','regular'): e=getattr(mod,name.upper())
    else:
        kv=dict(x.split('=') for x in name.split(',')); base=getattr(mod,kv.pop('base','hard').upper())
        e=dataclasses.replace(base,**{k:type(getattr(base,k))(float(v)) for k,v in kv.items()})
    return mod.Bot(P.SEATS[seat],e,rng).move
def play(job):
    d0,d1,seed,a,b,tag=job
    st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1))
    r=dict(d=[d0,d1],seed=seed,tag=tag,bots=[a,b]); got=[collections.Counter(),collections.Counter()]; fed=[collections.Counter(),collections.Counter()]; k=collections.Counter()
    drew=[collections.Counter(c.id for _,c in s.hand) for s in st.sides]; slow=[0,0]; spent=[0,0]; turn=0; track=[]; burnt=[0,0]; ends=collections.Counter(); wait=[{},{}]
    seen=[{j for j,_ in s.hand} for s in st.sides]; first=None; t0=0; opened=['','']; grew=[[],[]]; ate=[0,0]
    while st.winner is None and st.turn<140:
        w=C.to_move(st)[0]
        if st.turn!=turn:
            if turn: slow[pw]=max(slow[pw],t0)
            turn=st.turn; t0=0; pw=st.active; track.append([s.candles for s in st.sides])
        t=time.time(); m=bots[w](st); t=time.time()-t; spent[w]+=t; t0+=t if w==st.active else 0
        k[m.kind]+=1; c=next((c for j,c in st.sides[w].hand if j==m.source),None)
        if m.kind=='feed':
            if c: fed[w][c.id]+=1
            else: k['own ghost' if any(g[0]==m.source for g in st.sides[w].ghosts) else 'their ghost']+=1
        elif c: got[w][c.id]+=1
        if m.form: got[w][m.form]+=1; grew[w].append([st.turn,m.form,m.kind])
        if m.kind=='open': opened[w]=c.id
        cs=[s.candles for s in st.sides]; before=len(st.sides[1-st.active].deck),st.active; C.do(st,m)
        for i in (0,1):
            if cs[i]>st.sides[i].candles and first is None: first=i
        if st.turn!=turn and st.sides[st.active].candles<cs[st.active] and before[0]==0: burnt[st.active]+=1
        for i in (0,1):
            for j,c in st.sides[i].hand:
                if j not in seen[i]: seen[i].add(j); drew[i][c.id]+=1
    r.update(won=st.winner,turns=st.turn,first=first,cause=st.cause,burnt=burnt,candles=[s.candles for s in st.sides],deck=[len(s.deck) for s in st.sides],
      got=got,fed=fed,opened=opened,grew=grew,drew=drew,k=k,slow=[round(x,2) for x in slow],spent=[round(x,2) for x in spent],track=track)
    return r
def table(rs):
    ds=[d for d in DECKS if any(d in r['d'] for r in rs)]; w=collections.defaultdict(lambda:[0,0]); n=len(rs); T=sorted(r['turns'] for r in rs)
    for r in rs:
        if r['d'][0]!=r['d'][1]:
            for z in(0,1): w[r['d'][z],r['d'][1-z]][0]+=r['won']==z; w[r['d'][z],r['d'][1-z]][1]+=1
    E=[r for r in rs if r['cause']=='the deck was empty']; ff=[r for r in rs if r['first'] is not None]
    print('n',n,'half turns',T[n//10],T[n//2],T[9*n//10],'begins %.2f'%(sum(r['won']==0 for r in rs)/n),'first to lose a candle loses %.2f'%(sum(r['won']!=r['first'] for r in ff)/len(ff)),
      'ends by empty deck %.2f'%(len(E)/n),'candles the loser lost to it %.2f winner %.2f'%tuple(sum(r['burnt'][r['won']^x] for r in rs if r['won'] is not None)/n for x in (1,0)),
      'winner left %.1f'%(sum(max(r['candles']) for r in rs)/n),'s/turn %.2f max %.1f'%(sum(map(sum,(r['spent'] for r in rs)))/sum(T),max(max(r['slow']) for r in rs)))
    k=collections.Counter()
    for r in rs: k.update(r['k'])
    print('a match:',{a:round(b/n,1) for a,b in k.most_common()})
    print(' '*9+' '.join(f'{y[:5]:>5}' for y in ds)+'    all   empty-deck ends')
    for x in ds: 
        mine=[r for r in rs if x in r['d'] and r['d'][0]!=r['d'][1]]
        print(f'{x:9}'+' '.join(f"{100*w[x,y][0]/max(1,w[x,y][1]):5.0f}" if x!=y else '    -' for y in ds)+f"  {100*sum(w[x,y][0] for y in ds if y!=x)/max(1,sum(w[x,y][1] for y in ds if y!=x)):5.0f}   {100*sum(r in E for r in mine)/max(1,len(mine)):5.0f}")
    print('matches a pairing',min(v[1] for v in w.values()) if w else 0)
def cards(rs):
    use,won,fed,drew,dw=[collections.defaultdict(collections.Counter) for _ in range(5)]; dn=collections.Counter(); wins=collections.Counter()
    for r in rs:
        for i in (0,1):
            d=r['d'][i]; dn[d]+=1; wins[d]+=r['won']==i; use[d].update(r['got'][i]); fed[d].update(r['fed'][i]); drew[d].update(r['drew'][i])
            for c in r['got'][i]: won[d][c]+=1; won[d][c,'w']+=r['won']==i
            for c in r['drew'][i]: dw[d][c]+=1; dw[d][c,'w']+=r['won']==i
    for d in dn:
        print(f"\n{d} {100*wins[d]/dn[d]:.0f}%  (card*copies: played of drawn / fed of drawn / won when played / won when drawn)")
        print('  forms:',' '.join(f"{c} {use[d][c]/dn[d]:.2f}/{100*won[d][c,'w']/max(1,won[d][c]):.0f}%" for c in sorted([c for c in use[d] if c not in DECKS[d].counts and use[d][c]/dn[d]>.04],key=lambda c:-use[d][c])))
        for c in sorted(DECKS[d].counts,key=lambda c:-use[d][c]/max(1,drew[d][c])): print(f"    {c+'*%d'%DECKS[d].counts[c]:18} {100*use[d][c]/max(1,drew[d][c]):4.0f} {100*fed[d][c]/max(1,drew[d][c]):4.0f} {100*won[d][c,'w']/max(1,won[d][c]):4.0f} {100*dw[d][c,'w']/max(1,dw[d][c]):4.0f}")
def run(js,pool,out=None):
    rs=[]; f=open(out,'a') if out else None
    for r in pool.imap_unordered(play,js,chunksize=1):
        rs.append(r)
        if f: f.write(json.dumps(r)+'\n'); f.flush()
    return rs
def duel(a,b,n,pool):
    ds=list(DECKS); js=[]
    for i in range(n):
        x,y=ds[i//2%6],ds[(i//2+i//12)%6]; js.append((x,y,SEED+i//2,a,b,0) if i%2==0 else (x,y,SEED+i//2,b,a,1))
    t=time.time(); rs=run(js,pool); w=sum(r['won']==r['tag'] for r in rs)/n
    sp=[sum(r['spent'][r['tag']^z] for r in rs)/sum(r['turns']/2 for r in rs) for z in (0,1)]
    print(f"{a} beats {b}: {w:.3f} +-{1.96*(w*(1-w)/n)**.5:.3f} of {n}; s/turn {sp[0]:.2f} {sp[1]:.2f}; slowest {max(r['slow'][r['tag']] for r in rs):.1f}; empty-deck ends {sum(r['cause']=='the deck was empty' for r in rs)/n:.2f}; half turns {sum(r['turns'] for r in rs)/n:.1f}; {time.time()-t:.0f} s",flush=True)
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-c']
    if a[0]=='show':
        rs=[json.loads(l) for p in a[1:] for l in open(p)]; table(rs); '-c' in sys.argv and cards(rs); sys.exit()
    with Pool(PROCS) as pool:
        if a[0]=='pairs':
            ds=os.environ.get('DECKS','').split(',') if os.environ.get('DECKS') else list(DECKS); v=os.environ.get('VS'); g=[(x,y) for x in ds for y in ds if x!=y or '-m' in sys.argv]; g=[p for p in g if v in p] if v else g
            t=time.time(); rs=run([(*g[i%len(g)],SEED+i,a[1],a[1],0) for i in range(int(a[2]))],pool,a[3] if len(a)>3 else None); table(rs); '-c' in sys.argv and cards(rs); print(round(time.time()-t),'s')
        else:
            for p,q in zip(a[2::2],a[3::2]): duel(p,q,int(a[1]),pool)

"""rec.py GAME OUT.jsonl [--level hard:tries=30] [--level2 ..] [--secs 500] [--procs 3] [--seed 1] [--decks a,b] [--pairs a+b,c+d] [--snap DIR]
Matches of a bot with itself over the served pairings, seats changed in turn. A row: a, b (decks of seat 0, 1), w, turn, cause, first, t and
turns: [[seat, turn, {kind of decision: how many}, offered keys, chosen keys in order]]. A key is "kind:card"."""
import argparse, contextlib, importlib, io, json, multiprocessing as mp, os, random, sys, time, traceback, itertools, gc
q=argparse.ArgumentParser(); q.add_argument('game'); q.add_argument('out')
for k,v in dict(level='hard',level2='',secs=500.,procs=3,seed=1,decks='',pairs='',snap=os.path.expanduser('~/lab/acts/snap'),n=0,ban='',force='',banseat=-1,patch='').items(): q.add_argument('--'+k,type=type(v),default=v)
o=q.parse_args(); sys.path.insert(0,o.snap); os.chdir(o.snap)
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.core import bench
    from src.ai.core.seeds import seed_for
    R=bench.load(o.game)
import scripts.yardstick as Y
G=o.game
PAIRS=[tuple(p) for p in R.pairings() if p[0]!=p[1]]
if G!='scp': PAIRS=list({tuple(sorted(p)):p for p in PAIRS}.values())
if o.decks:
    D=set(o.decks.split(',')); PAIRS=[p for p in PAIRS if set(p)<=D] or [p for p in PAIRS if set(p)&D]
if o.pairs: PAIRS=[tuple(x.split('+')) for x in o.pairs.split(',')]
with contextlib.redirect_stdout(io.StringIO()):
    NAMES={n for p in R.pairings() for d in p for n in R.deck_list(d)}
if G=='kindling':
    from src.cards.kindling import CARDS as KC
    NAMES|={getattr(c,'name',k) for k,c in KC.items()}
if o.patch: exec(compile(open(os.path.expanduser('~/lab/acts/patch/'+o.patch)).read(),o.patch,'exec'))
NAMES=sorted(NAMES,key=lambda n:-len(n))
def nm(label):
    best=None
    for n in NAMES:
        i=label.find(n)
        if i>=0 and (best is None or i<best[0]): best=(i,n)
    return best and best[1]
def key(game,a):
    k=a.kind; l=a.label
    if G=='scp':
        m=a.id.split(':'); s=game.site
        if m[0] in ('lay','door','play','use','drop'): return f'{m[0]}:{s.cards[int(m[1])].name}'
        return m[0]+(':'+m[1] if m[0] in('run',) and len(m)>1 and m[1]=='4' else '')
    if G=='yugioh':
        v,c,p=a.id.split(':'); n=game.duel.name.get(c) if c else None
        return f'{v}:{n}' if n else v
    if G=='pokemon':
        m=a.id.split('|')
        if m[0] in ('play','bench','evolve','attach','tool','energy'): return f'{m[0]}:{game.cards[m[1]].name}' if m[1] in game.cards else m[0]
        if m[0]=='ability':
            return '*:'+game.face(game.mon(m[1])).name
        if m[0]=='attack':
            i=int(game_seat(game)); return '!:'+game.attacks(game.seats[i].active)[int(m[1])].name
        return m[0]
    if G=='minecraft':
        if k in('mine','hit'): return a.id.rsplit(':',0)[0] if k=='mine' else 'hit'
        if k=='craft': return 'craft:'+a.id.split(':')[1]
        if k in('step','strike'): return k
    if G=='cats':
        return f'{k}:{nm(l)}'+(f'@{a.placement}' if k=='lead' else '') if nm(l) and k in('lead','answer') else k
    if G=='kindling' and k in('attack','step','open','promote'): return k
    if G=='depths' and k in('rise','dive','fire','guard','look','let'):
        return k+(':flagship' if ('Your Flagship' in l) else '')
    if G=='clankers' and k in('send','back','block','hold','fight','pick'): return k
    if G=='finance' and k in('send','back','block','unblock','borrow','repay','done','fight','end'): return k
    if G=='hearthstone' and k in('attack','power','end','done','pick'): return k
    if G in('mtg','draft') and k in('attack','block','choose','first','keep','mulligan','pass'):
        return k if not(k=='attack' and l=='No attack') and not(k=='block' and l=='No blocks') else 'no '+k
    n=nm(l); return f'{k}:{n}' if n else k
def game_seat(g): return CUR[0]
CUR=[0]
class Watch:
    def __init__(s): s.first=None
    @contextlib.contextmanager
    def call(s,seat,kind=None,turn=None):
        CUR[0]=seat; CUR.append(turn); del CUR[1:-1]
        if s.first is None and kind in(None,'main'): s.first=seat
        yield
BAN=set(filter(None,o.ban.split('|')))
import dataclasses
def fields(h):
    if isinstance(h,type): return ()
    return getattr(h,'_fields',None) or tuple(getattr(h,'__dataclass_fields__',()))
def tune(bot,ch):
    parts=[bot]+[p for n in ('mind','thinker','player') if (p:=getattr(bot,n,None)) is not None]; left=dict(ch)
    for part in parts:
        for slot in dir(part):
            if slot.startswith('__'): continue
            try: h=getattr(part,slot)
            except Exception: continue
            f=fields(h); mine={k:v for k,v in ch.items() if k in f}
            if mine and part is not h:
                setattr(part,slot,h._replace(**mine) if isinstance(h,tuple) else dataclasses.replace(h,**mine))
                for k in mine: left.pop(k,None)
    for k in list(left):
        for part in parts:
            if hasattr(part,k) and not callable(getattr(part,k)): setattr(part,k,left.pop(k)); break
    if left: raise RuntimeError(f'no setting {left}; has {[ (type(p).__name__,[s for s in dir(p) if s[0]!="_"]) for p in parts]}')
def make(lv,seed,dk):
    name,_,rest=lv.partition(':'); ch={k:(float(v) if '.' in v else int(v)) for k,v in (x.split('=') for x in rest.split(',') if x)}
    f=R.BOTS[name](seed,dk)
    def at(seat):
        b=f(seat) if callable(f) and not hasattr(f,'decide') else f
        if ch: tune(b,ch)
        return b
    return at
KEEP={}
def hand(g,i):
    if G=='hearthstone': return [c.d.name for c in g.core.sides[i].hand]
    if G=='clankers': return [g.state.names[x].name for x in g.state.seats[i].hand]
    if G=='minecraft': return [g.world.card(x).name for x in g.world.seats[i].hand]
    if G=='yugioh': return [g.duel.name[x] for x in g.duel.hand[i]]
class Rec:
    def __init__(s,b,rows,seat): s.b,s.rows,s.i=b,rows,seat
    def __getattr__(s,n): return getattr(s.b,n)
    def decide(s,game,d,port):
        L=[a for a in port.legal(game,d) if a.disabled_reason is None]; ks={key(game,a) for a in L}
        a=s.b.decide(game,d,port); t=CUR[1]; r=s.rows[-1] if s.rows else None
        if r is None or r[0]!=s.i or r[1]!=t: r=[s.i,t,{},[],[]]; s.rows.append(r)
        r[2][d.kind]=r[2].get(d.kind,0)+1
        if d.kind=='main' and s.i not in KEEP:
            try: KEEP[s.i]=hand(game,s.i)
            except Exception: KEEP[s.i]=None
        for k in ks:
            if k not in r[3]: r[3].append(k)
        r[4].append(key(game,a)); return a
def one(j):
    n,x,y,ls=j; rows=[]; t=time.process_time()
    try:
        made=[]; KEEP.clear()
        for i,(lv,dk) in enumerate(zip(ls,(x,y))):
            m=make(lv,seed_for(o.seed,f'{x}|{y}:{i}',n),dk)
            made.append((lambda m,i: (lambda seat: Rec(m(seat) if callable(m) and not hasattr(m,'decide') else m,rows,i)))(m,i))
        M=R.build_match(seed_for(o.seed,f'{x}|{y}',n),x,y,*made); w=Watch(); p=R.play(M,R.CAPS,w)
        return dict(n=n,a=x,b=y,la=ls[0],lb=ls[1],w=p.winner,turn=p.turns,how=p.cause,first=w.first,keep=[KEEP.get(0),KEEP.get(1)],t=round(time.process_time()-t,2),turns=rows)
    except (Exception,SystemExit): return dict(n=n,a=x,b=y,err=traceback.format_exc()[-900:])
def jobs():
    l2=o.level2 or o.level; k=0
    for r in itertools.count():
        P=PAIRS[:]; random.Random(o.seed*1000+r).shuffle(P)
        for p in P:
            if r%2 and G!='scp': p=p[::-1]
            yield (o.seed*100000+k,*p,(o.level,l2) if (r//2)%2==0 else (l2,o.level)); k+=1
if __name__=='__main__':
    end=time.time()+o.secs; sem=__import__('threading').Semaphore(o.procs+1); n=bad=0; t0=time.time(); ts=0
    def feed():
        for k,j in enumerate(jobs()):
            sem.acquire()
            if time.time()>end or o.n and k>=o.n: return
            yield j
    with mp.get_context('fork').Pool(o.procs,maxtasksperchild=20) as P, open(o.out,'a') as f:
        for r in P.imap_unordered(one,feed()):
            sem.release(); n+=1; f.write(json.dumps(r)+'\n'); f.flush()
            if 'err' in r:
                bad+=1
                if bad<3: print(r['a'],r['b'],r['err'],flush=True)
            else: ts+=r['t']
    print(f'{G} {o.level}: {n} matches in {time.time()-t0:.0f} s, {ts/max(1,n-bad):.2f} s each, {bad} broke')

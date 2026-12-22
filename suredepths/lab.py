"""lab.py gen SECONDS PROCS SEED BOT OUT | count FILES.. PROCS BUDGET OUT | ...   run in a compiled tree (cwd)"""
import sys,os,json,time,random,collections; sys.path.insert(0,os.getcwd())
from multiprocessing import get_context
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.cards.depths.fleets import FLEETS
from src.ai.depths.exact import Judge, END, most, soon, INF
from src.ai.depths import think as T
from src.ai.depths.port import DepthsGame, PORT, SEATS, words
from src.table.patience import Patience
from src.ai.depths.exact import NOTHING as BLANK
import importlib
NAMES=list(FLEETS)
def new_bot(kind,seat,seed,clocked=True):
    """kind: new:hard | old:hard | new:regular ..."""
    which,_,level=kind.partition(':')
    if which[0]=='v':  # v6000-0.3:hard: today's bot with so many positions and such a share of the time for the sure win
        from src.ai.depths import bot as N
        n,share=which[1:].split('-'); L=N.LEVELS[level]
        class V(N.Bot):
            def _turn(self,sea):
                soon,late,last=self._late(float(share)),self._late(0.8),self._late(); m=self.thinker.sure(sea,soon)
                return [m] if m is not None else self.thinker.turn(sea,late,last)
        b=V(SEATS[seat],level,random.Random(seed)); b.level=N.Level(L.effort._replace(wins=int(n)),L.seconds); b.thinker.effort=b.level.effort
        b.clock=Patience(level) if clocked else None; return b
    B=importlib.import_module('src.ai.depths.bot' if which=='new' else 'src.ai.depths_old.bot')
    b=B.Bot(SEATS[seat],level,random.Random(seed)); b.clock=Patience(level) if clocked else None; return b
def ask(b,sea):
    d=PORT.decision(DepthsGame(sea)); a=b.decide(DepthsGame(sea.copy()),d,PORT); return next(m for m in C.moves(sea) if move_id(m)==a.id)
from src.ai.depths.port import move_id
def put(m): return [m.kind,m.source,list(m.targets),m.depth,m.dark]
def got(x): return Move(x[0],x[1],tuple(x[2]),x[3],x[4])
def game(kinds,decks,seed,clocked=True,top=100):
    sea=C.new_sea((FLEETS[decks[0]],FLEETS[decks[1]]),seed); bots=[new_bot(k,i,seed*2+i,clocked) for i,k in enumerate(kinds)]; log=[]; last=None; spent=[[],[]]; waited=0.0
    while sea.winner is None and sea.turn<top and len(log)<1500:
        w=C.to_move(sea)
        if w!=last:
            if last is not None: spent[last].append(waited)
            waited=0.0; last=w
            if clocked: bots[w].clock.begin()
        t=time.time(); m=ask(bots[w],sea); waited+=time.time()-t; log.append(put(m)); C.do(sea,m)
    if last is not None: spent[last].append(waited)
    return dict(d=decks,seed=seed,kinds=kinds,log=log,winner=sea.winner,turn=sea.turn,spent=[[round(x,3) for x in s] for s in spent])
def replay(x):
    """(position, move) for each decision, the position before it; at the end (position, None)"""
    sea=C.new_sea((FLEETS[x['d'][0]],FLEETS[x['d'][1]]),x['seed'])
    for r in x['log']:
        m=got(r); yield sea,m; sea=sea.copy(); C.do(sea,m)
    yield sea,None
def turns(x):
    """(position at the start of the turn, moves of the turn by its side, position before its end or None when the match ended in it, won)"""
    start=None; log=[]; before=None
    for sea,m in replay(x):
        if start is None or sea.turn!=start.turn or m is None:
            if start is not None: yield start,log,(before if sea.turn!=start.turn else None),sea
            if m is None: return
            start,log=sea,[]
        log.append(m); before=sea
# ------------------------------------------------------------ judging
def sure(sea,budget):
    j=Judge(sea,sea.active,sea.active,budget); return j,j.look(j.root)
def dead(before,budget,true=True):
    """before: the position of the side to move just before it ends its turn: does the other side win next turn with what lies in sight?"""
    me=before.active; j=Judge(before,1-me,me,budget); C.do(j.root,END)
    if j.root.winner is not None: return j,False if j.root.winner==me else True
    return j,j.look(j.root)
class Saver:
    def __init__(self,sea,nodes,leaf):
        self.j=Judge(sea,sea.active,sea.active,0); self.me=sea.active; self.nodes=nodes; self.leaf=leaf; self.memo={}; self.scores={}
    def score(self,sea):
        """how much danger stands if the turn ended here (lower is safer), None: none at all"""
        k=self.j.key(sea)
        if k not in self.scores:
            j=Judge(sea,1-self.me,self.me,self.leaf); r=j.root; C.do(r,END)
            if r.winner is not None: v=None if r.winner==self.me else (99999,0)
            else:
                left=r.boats[C.FLAG_IDS[self.me]].left; m=most(r,1-self.me)
                v=None if m<left else (soon(r,1-self.me)*3+m-4*left,r)
            self.scores[k]=v
        return self.scores[k]
    def safe(self,sea):
        """ending now: nothing in sight wins for them"""
        if sea.winner is not None: return sea.winner==self.me
        k=('s',self.j.key(sea))
        if k in self.memo: return self.memo[k]
        self.nodes-=1; v=self.score(sea)
        r=v is None
        if not r and v[1]!=0:
            j=Judge(sea,1-self.me,self.me,self.leaf); C.do(j.root,END); r=j.look(j.root) is False
        self.memo[k]=r; return r
    def line(self,sea,depth=8,width=6):
        """A first move sequence that surely leads to a safe end: list of moves (first branch), or None"""
        if self.safe(sea): return [END]
        if depth==0 or self.nodes<=0: return None
        k=(self.j.key(sea),)
        if k in self.memo and self.memo[k]>=depth: return None
        self.memo[k]=depth
        kids=[]
        for m in self.j.able(sea):
            outs=self.j.outcomes(sea,m); worst=-10**9; bad=False
            for a in outs:
                if a.winner is not None:
                    if a.winner!=self.me: bad=True
                    continue
                v=self.score(a)
                if v is not None: worst=max(worst,v[0])
            if not bad: kids.append((worst,len(kids),m,outs))
        kids.sort(key=lambda x:x[:2])
        for i,(w,_,m,outs) in enumerate(kids):
            if w>-10**9 and i>=width: break
            if self.nodes<=0: return None
            first=None
            for a in outs:
                l=[] if a.winner==self.me else self.line(a,depth-1,max(2,width-1))
                if l is None: break
                if first is None or len(l)>len(first): first=l
            else: return [m]+(first or [])
        return None
def say(sea,m): 
    try: return words(sea,m,C.to_move(sea))
    except Exception: return str(m)
def look(a):
    x,budget,verify=a; out=[]; n=0
    for start,log,end,after in turns(x):
        n+=1; me=start.active; row=dict(d=x['d'],seed=x['seed'],turn=start.turn,me=me,kind=x['kinds'][me]); t=time.time()
        j,r=sure(start,budget); row['sure']=r; row['won']=after.winner==me and end is None; row['nodes']=j.nodes; row['t1']=round(time.time()-t,2)
        if r:
            row['line']=drawn(j,start)
            if verify: row['check']=[proven(j,start,random.Random(i),i) for i in range(6)]
        if end is not None:
            t=time.time(); dj,q=dead(end,budget//3); row['dead']=q; row['t2']=round(time.time()-t,2)
        if not row['won']:
            t=time.time(); pj,p=dead(start,budget//3); row['threat']=p
            if p or row.get('dead'):
                s=Saver(start,1500,budget//10); l=s.line(s.j.root); row['save']=None if l is None else [str(tuple(m)) for m in l]; row['left']=s.nodes
            row['t3']=round(time.time()-t,2)
            row['lost']=after.winner==1-me  # shot down while it fired? cannot be: after is the end of its turn
        if row.get('sure') or row.get('threat') or row.get('dead') or r is None: out.append(row)
    return n,out,x['winner'],x['turn']
def drawn(j,sea):
    """one branch of the winning strategy, with the first answers"""
    s=j.root.copy(); out=[]
    while s.winner is None and len(out)<30:
        m=j.plan(s)
        if m is None: out.append('?'); break
        out.append(' '.join(str(v) for v in (m.kind,(s.boats[m.source].card.name if m.source in s.boats else next((h.card.name for h in s.sides[s.active].hand if h.id==m.source),'')),*[s.boats[t].card.name if t in s.boats else t for t in m.targets],'' if m.depth is None else m.depth,'dark' if m.dark else '') if v!=''))
        if m==END: break
        os_=j.outcomes(s,m); s=next((o for o in reversed(os_) if o.winner is None),os_[0])
    return out
def proven(j,true,rng,i):
    """plays the strategy in a deal of what is hidden (the first: the true one) against answers at random"""
    s=true.copy(); me=true.active
    if i: T.redeal(s,me,rng)
    s.sides[me].library=[C.Held(h.id,BLANK) for h in s.sides[me].library]
    while s.winner is None and s.turn==true.turn:
        b=Judge(s,me,me,0).root; m=j.plan(b)
        if m is None or m not in C.moves(s): return f'no plan {m}'
        C.do(s,m)
        while s.shot is not None and s.winner is None: C.do(s,rng.choice(C.moves(s)))
    return s.winner==me
def work(a):
    secs,seed,kind,k=a; rng=random.Random(seed*1000+k); end=time.time()+secs; out=[]
    while time.time()<end:
        d=[rng.choice(NAMES),rng.choice(NAMES)]; out.append(game([kind,kind],d,rng.getrandbits(30)))
    return out
if __name__=='__main__':
    a=sys.argv[1:]; ctx=get_context('fork')
    if a[0]=='gen':
        with ctx.Pool(int(a[2])) as p: r=[g for q in p.map(work,[(float(a[1]),int(a[3]),a[4],k) for k in range(int(a[2]))]) for g in q]
        with open(a[5],'w') as f:
            for g in r: f.write(json.dumps(g)+'\n')
        s=sorted(t for g in r for q in g['spent'] for t in q); print(len(r),'matches',sum(g['turn'] for g in r),'turns; wait: median %.2f, 99 of 100 %.2f, slowest %.2f'%(s[len(s)//2],s[int(.99*len(s))],s[-1]))
    if a[0]=='count':
        files,procs,budget,out=a[1].split(','),int(a[2]),int(a[3]),a[4]; xs=[json.loads(l) for f in files for l in open(f)]
        if len(a)>5: xs=xs[:int(a[5])]
        t=time.time(); rows=[]; n=0
        with ctx.Pool(procs,maxtasksperchild=4) as p, open(out,'w') as f:
            for k,(m,r,w,tt) in enumerate(p.imap_unordered(look,[(x,budget,True) for x in xs])):
                n+=m; rows+=r
                for q in r: f.write(json.dumps(q)+'\n')
                f.flush()
        s=[r for r in rows if r['sure']]; print(f"{len(xs)} matches, {n} turns, {time.time()-t:.0f} s; sure wins {len(s)}, taken {sum(r['won'] for r in s)}; undecided {sum(r['sure'] is None for r in rows)}; won without a sure win {sum(r['won'] and not r['sure'] for r in rows)}")
        print('strategy checks failed',sum(c is not True for r in s for c in r['check']),'of',sum(len(r['check']) for r in s))
        for k in sorted({r['kind'] for r in rows}):
            q=[r for r in s if r['kind']==k]; h=[r for r in rows if r['kind']==k and not r['won'] and r.get('save')]
            print(k,'sure wins',len(q),'taken',sum(r['won'] for r in q),'| deaths in sight that could be stopped',len(h),'stopped',sum(r.get('dead') is False for r in h),'| ended dead to it',sum(r.get('dead') is True for r in rows if r['kind']==k))
        d=[r for r in rows if not r['won']]; th=[r for r in d if r['threat']]; print(f"threatened at the start {len(th)}, could be stopped {sum(bool(r['save']) for r in th)}, of those stopped {sum(bool(r['save']) and r['dead'] is False for r in th)}; ended dead {sum(r.get('dead') is True for r in d)}, with a way out {sum(r.get('dead') is True and bool(r['save']) for r in d)}, of these it made itself {sum(r.get('dead') is True and bool(r['save']) and not r['threat'] for r in d)}; undecided {sum(r.get('dead') is None or r['threat'] is None for r in d)}")

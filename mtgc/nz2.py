"""nz2.py : as nz.py on the clean code: records both kinds (lines, answers); plays as Hard with no foresight"""
import sys,os; sys.path.insert(0,"/tmp/mtgc")
from lab import *
from src.ai.mtg import bot as BB, ahead
from src.ai.core.fork import Mold, fork_for_seat
if os.environ.get("LIGHT"): BB.LIGHT=replace(BB.LIGHT,**json.loads(os.environ["LIGHT"]))
N=int(os.environ.get("WORLDS","12")); REC=[]; KIND=os.environ.get("KIND","answer")
class Peek(BB.Bot):
    def _played_on(self,game,ways):
        kind="answer" if "answer" in ways[0][1] else "line"
        vs=[v for v,_ in ways]
        if kind=="line": own=0
        else:
            own=0; b=vs[0]+BB.ANSWER_FOR
            for i,v in enumerate(vs[1:],1):
                if v>b: own,b=i,v
        if kind==KIND and self.keep.random()<float(os.environ.get("SHARE","1")):
            st=self.rng.getstate(); t=time.process_time(); no=lambda: False; X=[[] for _ in ways]
            for _ in range(N):
                m=Mold(fork_for_seat(game,self.seat,P.PORT,random.Random(self.rng.getrandbits(64)))); seed=self.rng.getrandbits(64)
                for (v,w),x in zip(ways,X): x.append(round(ahead.chance_after(m.cast(),{p:BB._Light(p,random.Random(seed),no) for p in game.state.players},self.seat,no,**w),3))
            self.rng.setstate(st)
            lab_=[("+".join(a.label[:30] for _,a in w["line"]) if kind=="line" else w["answer"].label[:50]) for _,w in ways]
            REC.append(dict(kind=kind,deck=self.deck,turn=game.state.turn_number,step=game.turn_manager.step.name,top=None if game.stack.is_empty() else st_name(game),static=[round(v,2) for v in vs],own=own,x=X,lines=lab_,s=round(time.process_time()-t,2)))
        return own
def st_name(g): return g.state.objects[P._source_of(g.stack.top())].name
def mk(seat,seed,deck,deal=0,which=0):
    b=Peek(seat,"hard",bot_rng(seed),deck=deck); b.tier=replace(b.tier,answers=True); b.keep=random.Random(seed); from src.ai.mtg import worth as W; b.clock=None; b.wm=W; b.knobs={}; return b
class NoClock:
    def begin(s): pass
import lab; lab.MAKE[:]=[mk,mk]
def go(job):
    REC.clear(); r=one(job); r.pop("pos",0); r["rec"]=list(REC); return r
_dec=Peek.decide
def decide(self,g,d,port):
    c,self.clock=self.clock,None; 
    try: return _dec(self,g,d,port)
    finally: self.clock=c
Peek.decide=decide; _mk=mk
def mk(*a,**k):
    b=_mk(*a,**k); b.clock=NoClock(); return b
lab.MAKE[:]=[mk,mk]; lab.one.__globals__["MAKE"][:]=[mk,mk]; globals()["one"].__globals__["MAKE"][:]=[mk,mk]
if __name__=="__main__":
    jobs=[(k,p,S0+k*100+i,0) for k in range(EACH) for i,p in enumerate(pairs)]
    if PROCS==1:
        for j in jobs: r=go(j); open(OUT,"a").write(json.dumps(r)+"\n")
    else:
        with mp.get_context("fork").Pool(PROCS,maxtasksperchild=4) as pool, open(OUT,"a") as f:
            for r in pool.imap_unordered(go,jobs,chunksize=1): f.write(json.dumps(r)+"\n"); f.flush()

"""nz.py OUT EACH SEED0 PAIRS PROCS : Hard v Hard as it is; at each main decision with a choice every line is played ahead in WORLDS deals, and the table of chances kept"""
import sys,os; sys.path.insert(0,"/tmp/mtgc")
from lab import *
from src.ai.mtg import bot as BB, ahead
N=int(os.environ.get("WORLDS","16")); REC=[]
class Peek(BB.Bot):
    AHEAD=1; LINES=5
    def _foresee(self,game,best):
        nodes,met=[best],{best.done}
        for node in sorted([self.root,*self.looked],key=lambda n:-n.value):
            if len(nodes)>=self.LINES or node.value<best.value-self.CLOSE: break
            if node.done not in met: met.add(node.done); nodes.append(node)
        if self.root.done not in met: nodes.append(self.root)
        if len(nodes)>1 and self.keep.random()<float(os.environ.get("SHARE","0.35")):
            u,self.until=self.until,None; st=self.rng.getstate(); t=time.process_time()
            x=ahead.weigh(self,game,[(n.line,bool(n.drew)) for n in nodes],N); self.rng.setstate(st); self.until=u
            REC.append(dict(deck=self.deck,turn=game.state.turn_number,static=[round(n.value,2) for n in nodes],x=[[round(z,3) for z in y] for y in x],lines=[[a.label[:40] for _,a in n.line] for n in nodes],s=round(time.process_time()-t,2)))
        return best
def mk(seat,seed,deck,deal=0,which=0):
    b=Peek(seat,"hard",bot_rng(seed),deck=deck); b.keep=random.Random(seed); b.clock=Clock(4.0); from src.ai.mtg import worth as W; b.wm=W; b.knobs={}; return b
import lab; lab.MAKE[:]=[mk,mk]
def go(job): REC.clear(); r=one(job); r.pop("pos",0); r["rec"]=list(REC); return r
if __name__=="__main__":
    jobs=[(k,p,S0+k*100+i,0) for k in range(EACH) for i,p in enumerate(pairs)]
    with mp.get_context("fork").Pool(PROCS,maxtasksperchild=4) as pool, open(OUT,"a") as f:
        for r in pool.imap_unordered(go,jobs,chunksize=1): f.write(json.dumps(r)+"\n"); f.flush()

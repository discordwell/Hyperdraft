"""Page B's request for the match is half way through listing the moves when page A's move arrives; A then takes it back. Compare with the same log replayed."""
import os, sys, random, threading, collections; sys.path.insert(0, os.getcwd())
import contextlib
if os.environ.get("NOSTEADY"):
    import src.engine.steady as st
    @contextlib.contextmanager
    def steady(state): yield
    import src.engine.priority as pr; pr.steady=steady
from src.engine.priority import PrioritySystem
from src.table.match import Match, Stale
from src.table.game import Setup
from tests.table.test_match import _Random, enabled
real=PrioritySystem._list_legal_actions; hold=threading.local(); c=collections.Counter(); ex=[]
def listing(self,p):
    out=real(self,p)
    if getattr(hold,"on",False) and not hold.done: hold.done=True; inside.set(); go.wait(20)
    return out
PrioritySystem._list_legal_actions=listing
for seed in range(6):
    m=Match("0"*16,Setup("mtg",("golgari_midrange_netdeck","simic_ouroboroid_netdeck"),0,"regular",seed)); m.bots={p:_Random(seed) for p in m.bots}; rng=random.Random(seed)
    for i in range(200):
        while m.foe_step(): pass
        if m.ended or c["raced"]>=2*(seed+1): break
        mv=rng.choice([x for x in enabled(m) if x.kind not in("stop","hold")])
        if i>25 and mv.kind in ("land","mana","cast"):
            inside,go=threading.Event(),threading.Event()
            def page_b(): hold.on,hold.done=True,False; m.legal()
            t=threading.Thread(target=page_b); t.start()
            if inside.wait(2):
                try: r=m.act(mv.id)
                except Exception as e: r=repr(e)
                go.set(); t.join(); c["raced"]+=1
                if r: c["refused/raised"]+=1; ex.append((seed,i,mv.label,r))
                elif m.undo_refusal is None: m.undo(); c["then taken back"]+=1
                stuck=m.game.state.known is not None; c["answers kept for good"]+=stuck
                e2=[x for x in enabled(m)]; 
                # one ordinary move more, then compare
                for _ in range(3):
                    if m.mover!=m.you or m.ended: break
                    e=[x for x in enabled(m) if x.kind in("land","mana","cast")]
                    if not e: break
                    if m.act(rng.choice(e).id): break
                try:
                    t2=Match.replay("0"*16,m.setup,m.log); a={x.id for x in t2._legal()}; b={x.id for x in m._legal()}
                    if a!=b: c["wrong list of moves"]+=1; ex.append((seed,i,mv.label,"wrongly offered",[x.label for x in m._legal() if x.id in b-a][:3],"missing",[x.label for x in t2._legal() if x.id in a-b][:3]))
                except Stale as e: c["cannot be loaded again"]+=1; ex.append((seed,i,mv.label,str(e))); break
                continue
            go.set(); t.join()
        m.act(mv.id)
print("without kept answers" if os.environ.get("NOSTEADY") else "as landed",dict(c)); [print("  ",x) for x in ex[:6]]

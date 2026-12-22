import sys,time,json
sys.path.insert(0,"/tmp/look-draftdoor")
from src.ai.draft.run import *
from src.table.drafting import Chair
from src.table.guest import Guest
def go(seed,wins,deckmoves):
    d=Drafting(Run(f"{seed:016x}",seed,"hard",guest=Guest("X").kept()))
    while d.phase=="pick": d.pick(sorted(d.pod.pack)[:min(2,len(d.pod.pack))])
    c=Chair(d,Guest("X"))
    for r,w in enumerate(wins):
        res=c.make(deckmoves(d)) ; c.ready=False
        try: d.next_match()
        except Exception as e: print("next_match",repr(e))
        d.began("ab"*8); t=time.perf_counter(); d.ended(w); el=time.perf_counter()-t
        rep=c.report(True); d.page()
        if d.phase=="spoils":
            if seed==1: print(rep[:900])
            print("bad:",c.make(["nonsense"]), "empty:",c.make([]))
            b=d.beaten(); print("take:",c.make([b[0],"begin"])[1], c.ready)
        again=Drafting(Run.of(json.loads(json.dumps(d.run.kept())))); assert again.phase==d.phase
        c.report(True); print(f"round {r} won={w} ended took {el:.2f}s phase",d.phase)
    print(c.report(True)[-300:])
go(1,[True,True,True],lambda d:["begin"])
go(2,[True,False,True],lambda d:["lands:W20","pair:GG","begin"])
go(3,[True,True,False],lambda d:["lands:W17","begin"])
go(4,[True,True,False],lambda d:["lands:W40"]+["out:"+n for n in d.run.deck["spells"]]+["begin"])
def allin(d):
    from collections import Counter
    return ["in:"+n for n in (Counter(d.cards_of(0))-Counter(d.run.deck["spells"])).elements()]+["lands:W0","begin"]
go(5,[True,True,True],allin)
go(6,[True,True,True],lambda d:["lands:W40 U40 B40 R40 G40","begin"])

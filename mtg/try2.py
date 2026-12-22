import sys,io,contextlib; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
import logging,traceback; logging.basicConfig(level=logging.ERROR)
def show(m,n=99):
    for s in m.steps[-n:]:
        B=s.board; print("   ",s.n,B['step'],s.by,s.kind,'|',s.label,'|',B['you']['life'],B['foe']['life'],'st',len(B['stack']))
def tryit(name,f):
    print("==",name)
    try: f()
    except Exception: traceback.print_exc(limit=-3)
def keep(m,p=("Tap","Stop","Do not","Keep pri")): return [l for l in labels(m) if not l.startswith(p)]
def cottage():
    m=table({"board":["Overgrown Tomb"]*4+["Restless Cottage"]},{"graveyard":["Shock"],"board":["Forest"]})
    print(keep(m)); do(m,"Restless Cottage"); print(keep(m)); do(m,"Attack them with Restless"); do(m,"Declare")
    show(m,8); print(keep(m)); do(m,"Choose their Shock"); print(keep(m)); 
    show(m,5); print(names(m,"foe","exile"),names(m,"you","others"),m.board()["foe"]["life"])
    c=[c for c in m.steps[-4].board["cards"].values() if c["name"]=="Restless Cottage"][0]; print(c)
def reef():
    m=table({"board":["Watery Grave"]*4+["Restless Reef"]},{"board":["Forest"]})
    do(m,"Restless Reef"); do(m,"Attack them with Restless"); do(m,"Declare"); print(keep(m)); do(m,"Choose them"); show(m,5); print(m.board()["foe"]["library"])
def sanct():
    m=table({"board":["Mountain"]*4+["Soulstone Sanctuary","Hired Claw"]},{"board":["Forest"]})
    do(m,"Soulstone"); print(keep(m)); do(m,"Attack them with Soulstone"); do(m,"Declare"); show(m,6); do(m,"End turn"); show(m,8); print(keep(m)); print([c for c in m.board()["cards"].values() if c["name"]=="Soulstone Sanctuary"])
def demo():
    m=table({"board":["Mountain"]*2+["Demolition Field"],"library":["Plains"]*5},{"board":["Forest","Steam Vents"],"library":["Island"]*3+["Shock"]}, bot=lambda: Passer(["Island","Choose their Island"]))
    print(keep(m)); do(m,"Demolition"); show(m,5); print(keep(m)); do(m,"Choose your Plains"); show(m,4); print(names(m,"you","lands"),names(m,"foe","lands"),keep(m))
def wisdom():
    m=table({"board":["Island"]*2,"hand":["Accumulate Wisdom"],"library":["Forest","Shock","Plains","Swamp","Island"]},{})
    do(m,"Cast Acc"); show(m,4); print(keep(m)); print(m.board()["ask"]); 
    do(m,[l for l in keep(m) if "Plains" in l][0]); print(names(m,"you","hand"), m.board()["you"]["library"])
def ultima():
    m=table({"board":["Plains"]*5,"hand":["Ultima"]+["Plains"]*8},{"board":["Forest","Llanowar Elves"]}, bot=lambda: Passer([]))
    do(m,"Cast Ultima"); show(m,9); print(keep(m)); print(names(m,"you","exile"),names(m,"you","graveyard"),m.board()["you"]["hand_size"])
def monument():
    m=table({"board":["Mountain"]*3+["Monument to Endurance"],"hand":["Tersa Lightshatter","Shock","Plains"]},{"board":["Forest","Llanowar Elves"]})
    do(m,"Cast Tersa"); show(m,6); print(keep(m)); do(m,"Choose your Shock"); print(keep(m)); do(m,"Done"); show(m,6); print(keep(m))
import sys
for f in ([globals()[a] for a in sys.argv[1:]] or [cottage,reef,sanct,demo,wisdom,ultima,monument]): tryit(f.__name__,f)

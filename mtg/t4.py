import sys,io,contextlib; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
    from src.ai.mtg.port import PORT
    from src.ai.mtg import port as P
    from src.engine.queries import is_creature,get_power,get_toughness
SPELLS=["Aang's Iceberg","Bitter Triumph","Boomerang Basics","Burst Lightning","Combustion Technique","Firebending Lesson","Get Lost","Iroh's Demonstration","Jeskai Revelation","Lightning Helix","Lightning Strike","Maelstrom Pulse","Requiting Hex","Sear","Shock","Shoot the Sheriff","The End","Harvester of Misery","Day of Judgment","Deadly Cover-Up","Ultima","Nova Hellkite","Seam Rip","Marang River Regent","Vivien Reid","Ugin, Eye of the Storms","Mightform Harmonizer"]
def run(name, victim, animate):
    g,me,foe=lay({"board":["Plains","Island","Swamp","Mountain","Forest","Forest","Plains","Swamp","Mountain","Island","Forest","Swamp"],"hand":[name,"Island","Forest"],"graveyard":["Shock"]*3},{"board":[victim]+["Mountain"]*5},active="foe" if animate else "you")
    st=g.state; v=next(o for o in st.zones["battlefield"].objects if st.objects[o].name==victim)
    if animate:
        d=PORT.decision(g); a=next(a for a in PORT.legal(g,d) if a.kind=="act" and a.source==v); assert PORT.apply(g,a).ok
        for _ in range(30):
            d=PORT.decision(g)
            if is_creature(st.objects[v],st) and g.stack.is_empty() and d.seat==me and d.kind=="main": break
            PORT.apply(g,Action("pass","","pass") if d.kind in("main","respond") else PORT.legal(g,d)[0])
    d=PORT.decision(g)
    L=PORT.legal(g,d)
    c=[a for a in L if a.kind in("cast","adventure","act") and st.objects[a.source].name==name and (not a.targets or v in a.targets) and "warp" not in a.label]
    if not c: return "not castable: "+str([a.label for a in L if st.objects.get(a.source or '') and st.objects[a.source].name==name][:3])
    a=c[-1]; r=PORT.apply(g,a); n=0; seen=[]
    while n<25 and (not g.stack.is_empty() or st.pending_choice):
        n+=1; d=PORT.decision(g); LL=PORT.legal(g,d)
        if d.kind in("choice","target"):
            w=next((x for x in LL if v in x.id),None) or LL[-1]; seen.append(w.label[:30]); PORT.apply(g,w)
        else: PORT.apply(g,Action("pass","","pass"))
    o=st.objects[v]; 
    return f"{a.label[:60]} {seen} -> {o.zone.name} dmg {o.state.damage} {get_power(o,st)}/{get_toughness(o,st)} {o.state.counters or ''}"
from src.ai.core.port import Action
for s in SPELLS:
    try: print(f"{s:24}| ANIMATED {run(s,'Soulstone Sanctuary',True)}")
    except Exception as e: print(s,"EXC",type(e),e)

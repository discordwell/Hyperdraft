import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import lay
from src.ai.mtg.hand import sit, HAND
from src.table.games.mtg import GAME
def show(hand,board,grave=(),foe=("Hired Claw",)):
    g,you,f=lay({"hand":hand,"board":board,"graveyard":list(grave)},{"board":list(foe)}); sit(g,you)
    b=GAME.board(g,you)
    for i in b["you"]["hand"]+b["you"]["graveyard"]: c=b["cards"][i]; print("  ",c["name"],{k:c.get(k) for k in("cost","printed","also","modes")})
    for a in HAND.legal(g,HAND.decision(g)):
        if a.kind not in("stop","hold","mana","end","combat","pass"): print("     ",a.kind,"|",a.label,"|",a.id[:90])
show(["Marang River Regent"],["Island"]*4)
show(["Marang River Regent"],["Island"]*6)
show(["Unholy Annex"],["Swamp"]*5)
show(["Nova Hellkite"],["Mountain"]*5)
show(["Insatiable Avarice"],["Swamp"]*5)
show(["Requiting Hex"],["Swamp"]*5+["Llanowar Elves"])
show(["Firebending Lesson","Burst Lightning"],["Mountain"]*5)
show(["Consult the Star Charts"],["Island"]*5)
show(["Deadly Cover-Up","Analyze the Pollen"],["Swamp"]*5+["Forest"],["Nova Hellkite","Nova Hellkite"])
show([],["Forest"]*8+["Llanowar Elves"],["Nature's Rhythm"])
show([],["Island"]*8,["Winternight Stories"])
show(["Iroh's Demonstration","Three Steps Ahead"],["Island"]*8+["Mountain"])

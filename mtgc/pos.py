import sys,random,contextlib,io; sys.path.insert(0,"~/wt/mtg-control")
from dataclasses import replace
from collections import Counter
from src.ai.mtg.bot import Bot,TIERS
from src.ai.mtg.port import PORT
from tests.table.mtg_table import lay
J2=["Hallowed Fountain","Steam Vents"]
def first(you,foe,new,seed,wants=None,**how):
    game,me,_=lay(you,foe,**how); b=Bot(me,"hard",random.Random(seed)); 
    b.tier=replace(TIERS["hard"],worlds=3 if new else 0,answers=new); did=[]
    for _ in range(40):
        d=PORT.decision(game)
        if d is None or game.state.turn_number!=9: break
        if d.seat==me: a=b.decide(game,d,PORT); a.id!="pass" and did.append(a.label[:44])
        else:
            L=PORT.legal(game,d); a=next((x for w in (wants or []) for x in L if x.label.startswith(w)),None)
            if a: wants=[w for w in wants if not a.label.startswith(w)]
            a=a or (next((x for x in L if x.id=="pass" or x.label.startswith("No ")),L[0]) if d.kind!="attack" else max(L,key=lambda x:len(x.attackers or ())))
        PORT.apply(game,a)
    return " / ".join(did) or "nothing"
P={}
sim=["Forest","Island","Breeding Pool"]; simlib=(["Ouroboroid"]*4+["Llanowar Elves"]*4+["Forest"]*6+["Quantum Riddler"]*4+["Craterhoof Behemoth"]*2)
jlib=["Hallowed Fountain","Steam Vents","Riverpyre Verge","Floodfarm Verge"]*2+["Get Lost"]*3+["No More Lies"]*4+["Jeskai Revelation"]*3+["Day of Judgment"]*2
P["consult"]=(dict(board=J2,hand=["Consult the Star Charts","Get Lost","Jeskai Revelation","Jeskai Revelation","Ultima"],library=jlib),dict(board=["Forest","Island","Gene Pollinator"],hand=["Craterhoof Behemoth","Ouroboroid","Quantum Riddler"],library=simlib),{})
P["consult2"]=(dict(board=J2,hand=["Consult the Star Charts","Jeskai Revelation","Jeskai Revelation","Ultima"],library=jlib),dict(board=["Forest","Island","Gene Pollinator"],hand=["Craterhoof Behemoth","Ouroboroid","Quantum Riddler"],library=simlib),{})
P["warp"]=(dict(board=J2+["Mountain"],hand=["Get Lost"],life=20,library=jlib),dict(board=["Mountain"]*3+["Burnout Bashtronaut","Nova Hellkite"],hand=["Shock"],library=["Mountain"]*8+["Shock"]*6+["Hired Claw"]*4),dict(active="foe",at="begin_combat"))
P["harmonizer"]=(dict(board=J2*2,life=11,hand=["Get Lost","Get Lost","No More Lies"],library=jlib),dict(board=["Forest"]*4+["Mightform Harmonizer","Icetill Explorer"],hand=["Forest","Forest","Fabled Passage"],library=["Forest"]*10+["Mightform Harmonizer"]*4),{})
P["riddler3life"]=(dict(board=J2*2+["Riverpyre Verge"],life=4,hand=["Quantum Riddler","No More Lies","No More Lies"],library=jlib),dict(board=["Mountain"]*4,hand=["Lightning Strike","Shock"],library=["Mountain"]*6+["Lightning Strike"]*6+["Burst Lightning"]*6+["Hired Claw"]*3),{})
lands=["Hallowed Fountain","Steam Vents","Riverpyre Verge","Floodfarm Verge"]*3
P["consult3"]=(dict(board=J2,hand=["Consult the Star Charts","No More Lies","No More Lies","Quantum Riddler","Day of Judgment"],library=lands+["Get Lost"]*4),dict(board=["Forest","Island","Gene Pollinator"],hand=["Craterhoof Behemoth","Ouroboroid","Quantum Riddler"],library=simlib),{})
P["consult4"]=(dict(board=J2,hand=["Consult the Star Charts","Day of Judgment","Stock Up","Quantum Riddler","Day of Judgment"],library=lands+["Get Lost"]*2),dict(board=["Forest","Forest","Badgermole Cub"],hand=["Craterhoof Behemoth","Ouroboroid","Llanowar Elves"],library=simlib),{})
P["riddler2"]=(dict(board=J2*2+["Riverpyre Verge"],life=3,hand=["Quantum Riddler","No More Lies","No More Lies"],library=jlib),dict(board=["Mountain"]*4,hand=["Lightning Strike","Shock"],library=["Mountain"]*4+["Lightning Strike"]*8+["Burst Lightning"]*8),{})
P["riddler3"]=(dict(board=J2*2+["Riverpyre Verge"],life=3,hand=["Marang River Regent","No More Lies"],library=jlib),dict(board=["Mountain"]*3,hand=["Lightning Strike","Shock"],library=["Mountain"]*4+["Lightning Strike"]*8+["Burst Lightning"]*8),{})
which=sys.argv[1:] or list(P)
for k in which:
    you,foe,how=P[k]
    for new in (False,True): print(k,"NEW" if new else "old",Counter(first(dict(you),dict(foe),new,s,**how) for s in range(4)))

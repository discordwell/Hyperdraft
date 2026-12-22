from real import *
print("######## Bashtronaut to max speed, one alone; dies and comes again")
r=Real(["Mountain"]*4+["Burnout Bashtronaut","Shock","Shock","Mountain","Mountain","Mountain"],[], fill="Mountain", ffill="Forest",quiet=True)
r.to(1); r.do("Play Mountain"); r.do("Cast Burnout"); r.do("End turn")
for t in range(5):
    r.do("Play Mountain"); r.do("Attack them with Burnout"); r.show(moves=False)
    r.do("Declare"); print("speed",r.m.board()["you"]["speed"], "foe",r.m.board()["foe"]["life"], [cardline(c,0) for c in r.m.board()["cards"].values() if c["name"].startswith("Burn")])
    r.do("Go on") if r.m.board()["step"]=="blockers" else None
    print("speed",r.m.board()["you"]["speed"], "foe",r.m.board()["foe"]["life"])
    if t==0: r.do("Cast Shock on them"); print("after shock same turn: speed",r.m.board()["you"]["speed"])
    r.do("End turn"); 
    while r.m.board()["ask"]["kind"]!="main": r.do("Go on")
r.quiet=False; r.seen_steps=len(r.m.steps)
print("now pump at max speed")
r.do("Attack them with Burnout"); r.do("Burnout Bashtronaut: {2}",look=True); r.do("Declare",look=True)
print("######## Shock on their turn: speed must not rise in their turn")
r=Real(["Mountain"]*4+["Burnout Bashtronaut","Shock","Shock","Mountain","Mountain","Mountain"],[], fill="Mountain", ffill="Forest",quiet=True)
r.to(1); r.do("Play Mountain"); r.do("Cast Burnout"); r.do("End turn"); r.do("Play Mountain"); r.do("End turn"); r.show()
r.do("Cast Shock on them"); r.show(moves=False)

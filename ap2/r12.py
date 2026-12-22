from real import *
for name in ("Burst Lightning","Iroh's Demonstration","Consult the Star Charts","Stormchaser's Talent"):
    print("#### Tersa exiles", name)
    r=Laid({"board":["Steam Vents"]*6+["Tersa Lightshatter"],"hand":["Mountain"],"graveyard":[name]*7},{"board":["Forest","Demon Wall"],"library":["Forest"]*20},quiet=True)
    r.do("Attack them with Tersa"); r.do("Declare"); 
    while r.m.board()["ask"]["kind"]!="main": r.do("Go on")
    print(r.labels())
print("#### Artist's Talent: level 1, discount level 2, +2 level 3; Lessons")
r=Laid({"board":["Steam Vents"]*9+["Mountain"],"hand":["Artist's Talent","Firebending Lesson","Shock","Lightning Strike","Combustion Technique","Monument to Endurance"]},{"board":["Forest","Demon Wall","Sentinel of the Nameless City"],"library":["Forest"]*20})
r.do("Cast Artist"); r.do("Cast Firebending Lesson on their Demon",look=True); 
r.do("Choose") ; r.show(moves=False)
r.do("Artist's Talent: {2}{R}",look=True); r.do("Artist's Talent: {2}{R}",look=True)
r.do("End turn"); 
while not (r.m.board()["active"]=="you" and r.m.board()["ask"]["kind"]=="main"):
    r.do(next(l for l in r.labels() if l.startswith(("Go on","No blocks","Let"))))
r.show()
r.do("Cast Lightning Strike on them",look=True); r.do("Artist's Talent: No") or r.do("Choose"); r.show()

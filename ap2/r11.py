from real import *
for name in ("Mountain","Shock","Hired Claw","Steam Vents"):
    print("#### Tersa exiles", name)
    r=Laid({"board":["Mountain"]*4+["Tersa Lightshatter"],"hand":["Mountain"],"graveyard":[name]*7},{"board":["Forest"],"library":["Forest"]*20})
    r.do("Attack them with Tersa"); r.show(moves=False); r.do("Declare",look=True)

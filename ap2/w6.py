from real import *
for name in ("Burst Lightning","Consult the Star Charts"):
    print("#### Tersa exiles", name)
    r=Laid({"board":["Steam Vents"]*6+["Tersa Lightshatter"],"hand":["Mountain"],"graveyard":[name]*7},{"board":["Forest","Demon Wall"],"library":["Forest"]*20},quiet=True)
    r.do("Attack them with Tersa"); r.do("Declare"); 
    while r.m.board()["ask"]["kind"]!="main": r.do("Go on")
    r.quiet=False
    print(r.labels()); r.do(next(l for l in r.labels() if "kicker" in l)); r.show(False); print(r.labels())

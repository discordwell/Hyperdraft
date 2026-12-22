from real import *
W=["Island"]*5+["Plains","Mountain"]
r=Laid(dict(hand=["Marang River Regent","Shock"],board=W),dict(hand=["No More Lies"],board=["Plains","Island"]),wants=["Cast No More Lies"])
r.do([l for l in r.labels() if "Coil" in l][0]); 
b=r.m.board(); print([v for v in b["cards"].values() if v["name"]=="Coil and Catch"])
r.do("Let No More"); print(r.labels()); r.do(r.labels()[-1]); r.show(False)
r=Laid(dict(hand=["Marang River Regent","Shock"],board=W),dict(hand=["Three Steps Ahead"],board=["Plains","Island","Island","Island"]),wants=["Cast Three Steps Ahead","Choose","Counter"])
r.do([l for l in r.labels() if "Coil" in l][0]); r.do("Let Three"); r.show(False); 
print(r.m.board()["cards"][r.m.board()["you"]["graveyard"][0]])
print("--- Spell Snare may not")
r=Laid(dict(hand=["Spell Snare","Three Steps Ahead"],board=W),dict(hand=["Marang River Regent"],board=["Island"]*4),wants=["Marang River Regent: Coil"])
print(r.labels()); r.do("Let Coil"); r.show(False)

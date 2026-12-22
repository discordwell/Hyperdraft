from real import *
W=["Island"]*5+["Plains","Mountain"]
print("--- plain, with a Talent of mine and an Otter")
r=Laid(dict(hand=["Marang River Regent","Shock"],board=W+["Artist's Talent"]),dict(board=["Mountain"]*4))
print(r.labels()); r.do("Marang River Regent: Coil") or r.do("Marang River Regent: ") ; print(r.labels()); r.show(False); print(r.labels()); r.do(r.labels()[0]); r.skip(); r.show(False)
print("--- they counter with No More Lies; I do not pay")
r=Laid(dict(hand=["Marang River Regent","Shock"],board=W),dict(hand=["No More Lies"],board=["Plains","Island"]),wants=["Cast No More Lies"])
r.do([l for l in r.labels() if "Coil" in l][0]); r.show(False); print(r.labels()); 
if any("Don't" in l for l in r.labels()): r.do(next(l for l in r.labels() if "Don't" in l))
r.show(False)
print("--- Three Steps Ahead counters: graveyard")
r=Laid(dict(hand=["Marang River Regent","Shock"],board=W),dict(hand=["Three Steps Ahead"],board=["Plains","Island","Island","Island"]),wants=["Cast Three Steps Ahead","Choose","Counter"])
r.do([l for l in r.labels() if "Coil" in l][0]); r.show(False); 
print("--- my turn, their Coil; I answer")
r=Laid(dict(hand=["Spell Snare","No More Lies"],board=W),dict(hand=["Marang River Regent"],board=["Island"]*4),wants=["Marang River Regent: Coil"])
r.do("End turn"); r.show(); 

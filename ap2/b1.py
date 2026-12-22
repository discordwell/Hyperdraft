from real import *
print("--- Demolition Field: targets; both may search; none left; own nonbasic not")
r=Laid(dict(hand=[],board=["Demolition Field","Plains","Island","Steam Vents"],library=["Shock","Island","Plains","Island"]),dict(board=["Restless Anchorage","Plains","Mistrise Village"],library=["Shock","Mountain"]))
r.show(); r.do("Demolition Field on their Restless"); r.show(); 
for _ in range(4):
    if r.m.board()["ask"]["kind"]=="main": break
    r.do(r.labels()[0].split("  x")[0]); print(r.labels())
r.show(False)
print("--- Agna Qel'a")
r=Laid(dict(hand=["Shock"],board=["Agna Qel'a","Plains","Island","Island"],library=["Monument to Endurance"]+["Plains"]*3),dict(board=[]))
print(r.labels()); r.do("Agna"); r.show(); r.do(r.labels()[0]); r.show(False)
print("--- Mistrise: next spell can't be countered, the one after can")
r=Laid(dict(hand=["Shock","Lightning Strike"],board=["Mistrise Village","Island"]+["Mountain"]*4),dict(hand=["No More Lies","No More Lies"],board=["Plains","Island"]*2),wants=["Cast No More Lies on","Cast No More Lies on"])
r.do("Mistrise"); r.do("Cast Shock on them"); r.show(False); r.do("Cast Lightning Strike on them"); r.show(False)

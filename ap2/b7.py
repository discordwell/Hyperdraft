from real import *
P=["Plains"]*6+["Island"]*2
print("--- Ultima: my creatures+artifacts, their enchantment stays, turn ends, discard to 7, warped creatures, dying triggers forgotten, theirs on the stack exiled")
r=Laid(dict(hand=["Ultima"]+["Plains"]*9,board=P+["Demon Wall","Monument to Endurance"]),dict(hand=["Shock"],board=["Hexing Squelcher","Seam Rip","Gran-Gran","Mountain","Mountain"]),wants=["Cast Shock on you"])
r.do("Cast Ultima"); r.show()
for _ in range(4):
    if r.m.board()["ask"]["kind"]=="main": break
    r.do(r.labels()[0].split("  x")[0])
    if r.m.board()["ask"]["kind"]!="choice": break
r.show()
print("--- countered Ultima: turn goes on")
r=Laid(dict(hand=["Ultima"],board=P),dict(hand=["No More Lies"],board=["Plains","Island","Demon Wall"]),wants=["Cast No More Lies on"])
r.do("Cast Ultima"); print(r.labels()); r.do("No More Lies: Don't"); r.show(False)
print("--- Day of Judgment")
r=Laid(dict(hand=["Day of Judgment"],board=P+["Demon Wall","Restless Anchorage"]),dict(board=["Demon Wall","Gran-Gran","Aang's Iceberg","Monument to Endurance"]))
r.do("Cast Day"); r.show(False)

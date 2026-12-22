from real import *
P=["Plains"]*6+["Island"]*4
print("--- waterbend with creature+artifact help")
r=Laid(dict(hand=[],board=["Plains"]*2+["Aang's Iceberg","Demon Wall","Monument to Endurance",("Hired Claw",{"sick":True})]),dict(board=["Plains"]))
print(r.labels()); r.do("Aang's Iceberg"); r.show()
for _ in range(4):
    if r.m.board()["ask"]["kind"]=="main": break
    r.do(r.labels()[0]); print(r.labels())
r.show(False)
print("--- Get Lost: own/their creature, enchantment, walker; Maps to its controller; explore")
r=Laid(dict(hand=["Get Lost","Get Lost"],board=P+["Hired Claw"]),dict(board=["Demon Wall","Aang's Iceberg","Ugin, Eye of the Storms","Monument to Endurance","Plains","Restless Anchorage"]))
print([l for l in r.labels() if "Get Lost" in l]); r.do("Cast Get Lost on your Hired Claw"); r.show()
r=Laid(dict(hand=["Get Lost","Demon Wall"],board=P+["Demon Wall","Hired Claw"],library=["Shock","Plains","Shock"]),dict(board=["Demon Wall"]))
r.do("Cast Get Lost on your Hired Claw"); print(r.labels()); r.do("Map: ") or r.do("Map Token"); print(r.labels()); r.do(r.labels()[0]); r.show(False); 

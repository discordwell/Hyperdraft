from real import *
L=["Plains"]*4+["Island"]*5
print("--- Ugin: cast trigger, countered Ugin still exiles; +2; 0; colourless spells; -11")
r=Laid(dict(hand=["Ugin, Eye of the Storms","Monument to Endurance"],board=L+["Demon Wall"]),dict(hand=["No More Lies"],board=["Demon Wall","Aang's Iceberg","Plains","Island"]),wants=["Cast No More Lies on"])
r.do("Cast Ugin"); print(r.labels()); r.do("Choose their Demon"); r.show(False)
print("--- resolves, 0 then Monument with that mana -> trigger; not twice a turn; +2 next turn")
r=Laid(dict(hand=["Ugin, Eye of the Storms","Monument to Endurance"],board=L),dict(board=["Demon Wall","Aang's Iceberg","Plains","Island"]))
r.do("Cast Ugin"); r.do("Choose nothing"); r.show(); r.do("Ugin, Eye of the Storms: 0"); r.show(); r.do("Cast Monument"); print(r.labels()); r.do("Choose their Demon"); r.show()
r.do("End turn"); r.skip(); print(r.labels()); r.do("Ugin, Eye of the Storms: +2"); r.show(False)
print("--- -11")
r=Laid(dict(hand=["Shock"],board=L+[("Ugin, Eye of the Storms",{"counters":{"loyalty":11}})],library=["Monument to Endurance","Ugin, Eye of the Storms","Plains","Demon Wall","Monument to Endurance"]+["Plains"]*5),dict(board=["Demon Wall","Aang's Iceberg","Hired Claw"]))
print(r.labels()); r.do("Ugin, Eye of the Storms: -11") or r.do("Ugin, Eye of the Storms: −11"); r.show()

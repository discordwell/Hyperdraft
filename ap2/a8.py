from real import *
L=["Plains"]*4+["Island"]*5
r=Laid(dict(hand=["Shock"],board=L[:2]+[("Ugin, Eye of the Storms",{"counters":{"loyalty":12}})],library=["Monument to Endurance","Ugin, Eye of the Storms","Plains","Demon Wall","Monument to Endurance"]+["Plains"]*5),dict(board=["Demon Wall","Aang's Iceberg","Hired Claw"]))
r.do("Ugin, Eye of the Storms: −11"); r.do("Choose Monument"); r.do("Choose Monument"); r.do("Choose Ugin"); r.do("Done"); r.show()
r.do("Cast Monument"); print(r.labels()); r.do("Choose their Hired"); r.do("Cast Ugin"); print(r.labels()); r.show(); 
r.do("Choose their Demon") ; r.show(); r.do(r.labels()[0]); r.show()
print("--- after end of turn no more free")

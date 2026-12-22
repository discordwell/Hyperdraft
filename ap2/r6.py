from real import *
print("######## Hexing Squelcher v blue: can't be countered; ward 2 life; Azorius foe with No More Lies, Get Lost, Seam Rip")
r=Real(["Mountain"]*6+["Hexing Squelcher","Hired Claw","Lightning Strike","Mountain","Shock"],["Plains","Hallowed Fountain","Plains","Island","Plains","Plains","No More Lies","Get Lost","Seam Rip","Seam Rip"],wants=["Cast No More Lies","Cast Seam Rip"], fill="Mountain", ffill="Plains",quiet=True)
r.to(1); r.do("Cast Hired Claw"); r.do("End turn"); r.quiet=False
r.seen_steps=0
r.to(2); r.show()
r.do("Cast Hexing"); r.show()
r.do("Cast Lightning Strike on them"); 
r.do("End turn"); r.show()
r.to(3); r.do("Cast Lightning Strike on them"); r.show(); r.do("Cast Shock on them"); r.show()

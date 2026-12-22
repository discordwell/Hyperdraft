from real import *
print("######## Nova: warp, etb, hits, leaves at end; recast from exile next turn (normal cost) ")
r=Real(["Mountain"]*6+["Nova Hellkite","Mountain","Mountain"],["Forest"]*6+["Llanowar Elves","Llanowar Elves","Sentinel of the Nameless City","Icetill Explorer","Forest"],wants=["Cast Llanowar","Cast Sentinel"], fill="Mountain", ffill="Forest",quiet=True)
r.to(3); r.quiet=False
r.do("Cast Nova Hellkite"); r.do("Choose their Llanowar"); r.do("Attack them with Nova"); r.do("Declare",look=True)
r.do("End turn"); r.show()
r.to(4); r.show()
r.to(5); r.show()
r.do("Cast Nova Hellkite") and r.show()

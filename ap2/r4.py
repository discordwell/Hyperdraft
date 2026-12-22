from real import *
print("#### kicked burst")
r=Real(["Mountain"]*6+["Burst Lightning","Burst Lightning","Sear","Lightning Strike"],["Forest"]*6+["Sentinel of the Nameless City","Icetill Explorer","Vivien Reid","Forest"],wants=["Cast Sentinel","Cast Icetill","Cast Vivien","Vivien Reid: +1"], fill="Mountain", ffill="Forest",quiet=True)
r.to(5); r.quiet=False; print(r.labels())
r.do("Cast Burst Lightning with kicker") or r.do("Cast Burst Lightning (kick"); r.show(moves=False)
print("######## Nova Hellkite warp, etb, exile, recast")
r=Real(["Mountain"]*6+["Nova Hellkite","Nova Hellkite","Mountain"],["Forest"]*6+["Llanowar Elves","Llanowar Elves","Sentinel of the Nameless City","Icetill Explorer","Forest"],wants=["Cast Llanowar","Cast Sentinel","Cast Icetill"], fill="Mountain", ffill="Forest",quiet=True)
r.to(3); r.quiet=False; r.show()
r.do("Cast Nova Hellkite",look=True)

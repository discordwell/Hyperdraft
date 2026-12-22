from real import *
print("######## Burst Lightning kicked & not, Sear on creature/planeswalker, Strike, Shock")
r=Real(["Mountain"]*6+["Burst Lightning","Burst Lightning","Sear","Lightning Strike"],["Forest"]*6+["Sentinel of the Nameless City","Icetill Explorer","Vivien Reid","Forest"],wants=["Cast Sentinel","Cast Icetill","Cast Vivien","Vivien Reid: +1"], fill="Mountain", ffill="Forest",quiet=True)
r.to(5); r.quiet=False; r.show(); 
r.do("Cast Burst Lightning with kicker") or print([l for l in r.labels() if "Burst" in l])
r.show(moves=False)
r.do("End turn")
r.to(6); r.show()

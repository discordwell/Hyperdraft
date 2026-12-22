from real import *
r=Real(["Mountain"]*6+["Burst Lightning","Burst Lightning","Sear","Lightning Strike"],["Forest"]*6+["Sentinel of the Nameless City","Icetill Explorer","Vivien Reid","Forest"],wants=["Cast Sentinel","Cast Icetill","Cast Vivien","Vivien Reid: +1"], fill="Mountain", ffill="Forest",quiet=True)
r.to(6); r.quiet=False
print(r.labels()); r.do("Cast Sear on their Vivien"); r.show(False)

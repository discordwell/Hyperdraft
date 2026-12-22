import json
for n,(a,b) in {"cr1":(-4.5,-5),"cr2":(-5.5,-6),"cr3":(-6.5,-7)}.items(): json.dump({"SPECIAL/Creeper":a,"SPECIAL/Hidden Creeper":b},open(f"/tmp/mcb/{n}.json","w"))

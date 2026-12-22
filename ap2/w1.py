from real import *
print("--- I exile their Squelcher with Seam Rip")
for ans in ("Pay","no"):
    r=Laid(dict(hand=["Seam Rip","Plains"],board=["Plains"]*3),dict(board=["Hexing Squelcher","Mountain","Mountain"]))
    r.do("Cast Seam Rip"); 
    for _ in range(6):
        b=r.m.board(); a=b["ask"]
        if a["kind"]=="main" : break
        print(brief(b).split("\n")[-2:]); print(r.labels())
        ls=r.labels()
        r.do(ls[0] if ans=="Pay" else ls[-1])
    r.show(False)
print("--- the bot's Nova Hellkite at my Squelcher")
r=Laid(dict(hand=["Shock","Plains"],board=["Hexing Squelcher","Mountain","Mountain"]),dict(hand=["Nova Hellkite"],board=["Mountain"]*6),wants=["Cast Nova Hellkite","Hexing"])
r.do("End turn"); 
for _ in range(12):
    b=r.m.board(); a=b["ask"]
    if b["active"]=="you" or not a: break
    print(brief(b)); print(r.labels()); r.do(r.labels()[0])
print("--- No More Lies on their spell, they don't pay; and theirs on mine")
r=Laid(dict(hand=["No More Lies","Plains"],board=["Hallowed Fountain","Island","Mountain"]),dict(hand=["Hexing Squelcher","Burnout Bashtronaut"],board=["Mountain"]*1),wants=["Cast Burnout"])
r.do("End turn"); print(r.labels()); r.do("Cast No More Lies"); r.show(False)
r=Laid(dict(hand=["Shock","Plains"],board=["Mountain"]*4),dict(hand=["No More Lies"],board=["Plains","Island"]),wants=["Cast No More Lies"])
r.do("Cast Shock on them"); print(r.labels()); r.do(r.labels()[-1]); r.show(False)
print("--- helix under Sunspine; sear at planeswalker")
r=Laid(dict(hand=["Lightning Helix","Plains","Sear"],board=["Sacred Foundry" if "Sacred Foundry" in CARDS else "Mountain","Mountain","Plains","Mountain","Mountain"]),dict(board=["Sunspine Lynx","Vivien Reid" if "Vivien Reid" in CARDS else "Ugin, Eye of the Storms"]))
print(r.labels()); r.do("Cast Lightning Helix on them"); r.skip(); r.do("Cast Sear on their V") or r.do("Cast Sear on their U"); r.show(False)

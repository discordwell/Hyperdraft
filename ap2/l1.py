from real import *
print("--- second Gran-Gran beside a ready one")
r=Laid(dict(hand=["Gran-Gran"],board=["Island"]*2+["Gran-Gran"]),dict(),quiet=False)
r.do("Cast Gran"); print(r.m.board()["ask"]["prompt"])
r.do("Choose your Gran-Gran (1 of 2)"); r.show()
print("--- Ugin 2 beside Ugin 1 (loyalty 3): the cast trigger, then which")
r=Laid(dict(hand=["Ugin, Eye of the Storms"],board=["Island"]*7+[("Ugin, Eye of the Storms",{"counters":{"loyalty":3}})]),dict(board=["Gran-Gran"]),quiet=False)
r.do("Cast Ugin"); 
for _ in range(8):
    k=r.m.board()["ask"]["kind"]; print(k, r.m.board()["ask"]["prompt"], r.labels()[:6])
    if k=="main": break
    l=[m.label for m in r.m.legal(0) if not m.disabled_reason]; r.do(next((x for x in l if x.startswith("Done")),l[-1] if "only one" in r.m.board()["ask"]["prompt"] else l[0]))
r.show()
print("--- the bot's own")
r=Laid(dict(board=["Island"]),dict(hand=["Gran-Gran"],board=["Island"]*2+["Gran-Gran"]),wants=["Cast Gran-Gran","Choose their Gran-Gran (1 of 2)"],quiet=False,active="foe",at="main1")
r.show()

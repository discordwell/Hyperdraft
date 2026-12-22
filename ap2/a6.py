from real import *
L=["Plains"]*3+["Island"]*5
print("--- all three modes on their spell; target copy dies first; counter only MV2")
r=Laid(dict(hand=["Three Steps Ahead"],board=L+["Demon Wall"]),dict(hand=["Burnout Bashtronaut","Shock"],board=["Mountain"]*4),wants=["Cast Burnout"])
r.do("End turn"); r.do(next(l for l in r.labels() if "Counter" in l and "copy" in l and "Draw" in l)); r.show(False)
while r.m.board()["ask"]["kind"]=="choice": r.do(r.labels()[0].split("  x")[0])
r.show(False)
print("--- the bot answers a mode's target: Shock ×? kills nothing (3 toughness)")
print("--- Spell Snare: MV2 only (warp Hellkite MV5; kicked Burst MV1; X)")
r=Laid(dict(hand=["Spell Snare"],board=["Island"]*2),dict(hand=["Hexing Squelcher","Lightning Strike","Burst Lightning"],board=["Mountain"]*8),wants=["Cast Hexing","Cast Lightning Strike on you","Cast Burst Lightning on you"])
r.do("End turn"); 
for _ in range(5):
    b=r.m.board()
    if b["active"]=="you": break
    print(r.labels()); r.do(r.labels()[0] if "Strike" in r.labels()[0] else r.labels()[-1])
r.show(False)
print("--- No More Lies: can pay; cannot pay; exiled flash; uncounterable")
r=Laid(dict(hand=["No More Lies"]*2,board=["Island"]*3+["Plains"]*3),dict(hand=["Lightning Strike"],board=["Mountain"]*5),wants=["Cast Lightning Strike on you","No More Lies: Pay"])
r.do("End turn"); print(r.labels()); r.do("Cast No More"); r.show(False)

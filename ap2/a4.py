from real import *
L=["Plains"]*3+["Island"]*5
print("--- Three Steps Ahead in my main: modes")
r=Laid(dict(hand=["Three Steps Ahead"],board=L+["Demon Wall",("Monument to Endurance",{"tapped":True}),"Aang's Iceberg"]),dict(board=["Demon Wall"]))
print(*r.labels(),sep="\n"); 
r.do(next(l for l in r.labels() if "copy" in l and "Draw" in l and "Demon" in l) ) if any("copy" in l and "Draw" in l and "Demon" in l for l in r.labels()) else r.do(next(l for l in r.labels() if "copy" in l and "raw" in l)); r.show(); 
while r.m.board()["ask"]["kind"]!="main": r.do(r.labels()[0].split("  x")[0])
r.show(False)
print("--- all three, on their spell, mine: 8 lands")
r=Laid(dict(hand=["Three Steps Ahead"],board=L+["Demon Wall"]),dict(hand=["Burnout Bashtronaut"],board=["Mountain"]*4),wants=["Cast Burnout"])
r.do("End turn"); print(*r.labels(),sep="\n"); 

from real import *
U=["Island"]*5+["Mountain"]*2+["Plains"]*2
print("--- Regent: two of theirs"); 
r=Laid(dict(hand=["Marang River Regent"],board=U),dict(board=["Demon Wall","Seam Rip","Mountain"]),quiet=False)
print(r.labels())
r.do("Cast Marang"); print(r.m.board()["ask"]); print(r.labels())
for _ in range(4):
    if r.m.board()["ask"]["kind"]=="main": break
    ls=r.labels(); hit=[l for l in ls if "Demon Wall" in l or "Seam Rip" in l]
    hit=[l for l in hit if not l.startswith("Do not")] or ls
    r.do(hit[0]); print(r.m.board()["ask"]["kind"], r.labels())
r.show(False)
print("--- Regent: none, own Stormchaser token, own Island; a token")
r=Laid(dict(hand=["Marang River Regent"],board=U+["Stormchaser's Talent"]),dict(board=["Demon Wall"]),quiet=False)
r.do("Cast Marang"); print(r.labels())
r.do([l for l in r.labels() if "Stormchaser" in l][0]); print(r.labels())
r.do([l for l in r.labels() if "nothing" in l.lower() or "Done" in l or "no more" in l.lower() or "Only" in l or "Take" in l or l.startswith("Confirm")][0] if any(("nothing" in l.lower() or "Done" in l or "no more" in l.lower() or "Take" in l or l.startswith("Confirm")) for l in r.labels()) else r.labels()[-1]); r.show()

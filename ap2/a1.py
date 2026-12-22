from real import *
P=["Plains"]*6+["Island"]*2
print("--- Iceberg in their combat: exile the attacker; then they Get Lost the Iceberg; it returns untapped, not attacking")
r=Laid(dict(hand=["Aang's Iceberg"],board=P),dict(hand=["Get Lost"],board=["Plains"]*3+["Nova Hellkite","Demon Wall"]),attack=True)
r.do("End turn"); 
for _ in range(12):
    b=r.m.board(); a=b["ask"]
    if b["active"]=="you" or not a: break
    ls=r.labels(); print(b["step"],ls)
    if any(l.startswith("Cast Aang") for l in ls) and b["step"]=="attackers": 
        r.do("Cast Aang"); print(r.labels()); r.do("Choose their Nova") ; continue
    r.do(ls[-1] if ls[-1].startswith(("Go on","Let")) else ls[0])
r.show()
r.do("Aang's Iceberg: "); r.show()

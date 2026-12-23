def _come(w, m):
    if m.lane is not None and w.torch[m.lane]:
        w.torch[m.lane] = False
        C.note(w, "torch_out", lane=m.lane)
old = C.CARDS["Lost Soul"]
C.CARDS["Lost Soul"] = dataclasses.replace(old, come=_come, keys=frozenset({"both"}), cost=C.cost("1w1s"), atk=2, hp=2, gone=None)
swap("horrors", "The Old Watcher", "Lost Soul", 1);swap("horrors", "Herobrine", "Lost Soul", 1)

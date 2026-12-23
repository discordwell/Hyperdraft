def _come(w, m):
    if m.lane is not None and w.torch[m.lane]:
        w.torch[m.lane] = False
        C.note(w, "torch_out", lane=m.lane)
old = C.CARDS["Lost Soul"]
C.CARDS["Lost Soul"] = dataclasses.replace(old, come=_come, keys=frozenset({"both"}), cost=C.cost("1w"), atk=1, hp=1, gone=None)
swap("horrors", "The Old Watcher", "Lost Soul", 2);swap("horrors", "Herobrine", "The Man from the Fog", 1)

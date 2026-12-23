import itertools, sys
S = '''def _come(w, m):
    if m.lane is not None and w.torch[m.lane]:
        w.torch[m.lane] = False
        C.note(w, "torch_out", lane=m.lane)
old = C.CARDS["Lost Soul"]
C.CARDS["Lost Soul"] = dataclasses.replace(old, come=_come, keys=frozenset({"both"}), cost=C.cost("%s"), atk=%d, hp=%d, gone=%s)
swap("horrors", "The Old Watcher", "Lost Soul", %d)
'''
for name, price, a, h, gone, n in [("d3", "1w", 1, 1, "old.gone", 2), ("n3", "1w", 1, 1, "None", 2), ("d2", "1w", 1, 1, "old.gone", 1), ("n2", "1w", 1, 1, "None", 1)]:
    open(f"/tmp/m2l/mods/{name}.py", "w").write(S % (price, a, h, gone, n))

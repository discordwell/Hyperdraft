sw = lambda a, b, n=1: f'swap("horrors", "{a}", "{b}", {n})'
W, H, M, L, S = "The Old Watcher", "Herobrine", "The Man from the Fog", "Lost Soul", "Wither Skeleton"
LISTS = {"n2": sw(W, L), "n3": sw(W, L, 2), "w1h2": sw(W, L) + "\n" + sw(H, L), "h2m2": sw(W, L, 2) + "\n" + sw(H, M)}
for k, v in LISTS.items():
    for h in (0, 0.7, 1.5, 3):
        open(f"/tmp/m2l/mods/S{k}_{str(h).replace('.', '')}.py", "w").write(f'{v}\nB.HELD["Lost Soul"] = {h}\nB.retune()\n')
base = LISTS["h2m2"]
T = {"T2": base + '\nC.CARDS["Lost Soul"] = dataclasses.replace(C.CARDS["Lost Soul"], gone=lambda w, m: C.draw(w, m.owner))',
     "T3": base + "\n" + sw("Sleep-Stealer", H), "T4": base + "\n" + sw("Creeper Ambush", H), "T5": base + "\n" + sw("Ratman", H)}
for k, v in T.items(): open(f"/tmp/m2l/mods/{k}.py", "w").write(f'{v}\nB.HELD["Lost Soul"] = 0.7\nB.retune()\n')

sw = lambda a, b, n=1: f'swap("horrors", "{a}", "{b}", {n})'
W, H, M, L, S = "The Old Watcher", "Herobrine", "The Man from the Fog", "Lost Soul", "Wither Skeleton"
LISTS = {"n2": sw(W, L), "n3": sw(W, L, 2), "w1h2": sw(W, L) + "\n" + sw(H, L), "h2m2": sw(W, L, 2) + "\n" + sw(H, M)}
for k, v in LISTS.items():
    for h in (0, 0.7, 1.5, 3):
        open(f"/tmp/m2l/mods/S{k}_{str(h).replace('.', '')}.py", "w").write(f'{v}\nB.HELD["Lost Soul"] = {h}\nB.retune()\n')

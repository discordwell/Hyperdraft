S = open("/tmp/m2l/mods/n3.py").read().replace('swap("horrors", "The Old Watcher", "Lost Soul", 2)\n', "")
def put(name, extra, price="1w", a=1, h=1, keep=False):
    s = S.replace('C.cost("1w")', f'C.cost("{price}")').replace("atk=1, hp=1", f"atk={a}, hp={h}")
    if keep: s = s.replace("gone=None", "gone=old.gone")
    open(f"/tmp/m2l/mods/{name}.py", "w").write(s + extra + "\n")
W, H, M = '"The Old Watcher"', '"Herobrine"', '"The Man from the Fog"'
sw = lambda a, b, n=1: f'swap("horrors", {a}, {b}, {n})'
L = '"Lost Soul"'
put("n2", sw(W, L)); put("w1h2", sw(W, L) + ";" + sw(H, L)); put("h2m2", sw(W, L, 2) + ";" + sw(H, M)); put("w1h2s", sw(W, L) + ";" + sw(H, L), "1w1s", 2, 2)

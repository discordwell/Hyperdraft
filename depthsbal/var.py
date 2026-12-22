"""var.py NEW FROM 'old=>new' ... : tree t/NEW = tree t/FROM with these replacements in its cards or decks (each must be found once)"""
import sys, shutil, os
new, frm = sys.argv[1:3]; d = f"/tmp/depthsbal/t/{new}"
if os.path.exists(d): sys.exit("exists already: take another name")
shutil.copytree(f"/tmp/depthsbal/t/{frm}", d)
for e in sys.argv[3:]:
    a, b = e.split("=>"); hits = 0
    for f in ("cards", "decks"):
        p = f"{d}/src/cards/depths/fleets/{f}.py"; t = open(p).read()
        if t.count(a): hits += t.count(a); open(p, "w").write(t.replace(a, b))
    print(hits, "x", a[:60])
    assert hits == 1

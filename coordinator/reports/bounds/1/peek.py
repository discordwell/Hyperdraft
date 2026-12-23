"""peek.py K: how many positions each first move of a laid-out Depths position leads to"""
import os, sys, time
os.environ["WORSE"]="1"
sys.path[:0]=[os.getcwd(), os.path.dirname(os.path.abspath(__file__))]
import positions
from src.ai.depths import win
for k in map(int, sys.argv[1:]):
    game, seat, deck = positions.full("depths", k)
    sea = game.sea
    w = win.Win(sea); root = w._as_seen(sea)
    print(k, seat, deck, "need", root.boats[win.FLAG_IDS[1-w.me]].left, "at once", win._at_once(root), "most", win.most(root), "moves", len(win.moves(root)), "shapes", len(w.shapes),
      "by depth", [sum(1 for i in w.shapes if root.boats[i].depth==d) for d in range(5)], "listens", any("visitor" in h.card.on for h in root.sides[1-w.me].library))
    got=[]
    for m in win.different(root, win.moves(root)):
        if m.kind=="end": continue
        t=time.time(); n=len(w._outcomes(root,m)); got.append((n, round(time.time()-t,2), m.kind, sea.boats[m.source].card.name if m.source in sea.boats else next((h.card.name for h in sea.sides[w.me].hand if h.id==m.source),m.source), m.depth))
    got.sort(key=lambda x:-x[0]); print("  ", sum(g[0] for g in got), got[:6])
    print("   light", sea.light, sea.lit, "shapes", [(b.card.name, b.depth) for b in root.boats.values() if b.id in w.shapes], "hand", [h.card.name for h in sea.sides[w.me].hand])
    print("   pool", sorted((h.card.name, h.card.torpedoes, h.card.sonar) for h in root.sides[1-w.me].library if h.card.kind in ("boat","mine")))
    print("   orders", [(m.kind, m.depth, next(h.card.name for h in sea.sides[w.me].hand if h.id==m.source), len(w._outcomes(root,m))) for m in win.different(root, win.moves(root)) if m.kind=="play"], [(m.kind, m.depth, sea.boats[m.source].card.name, len(w._outcomes(root,m))) for m in win.different(root, win.moves(root)) if m.kind in ("dive","rise")])

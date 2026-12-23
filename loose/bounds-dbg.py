import os, sys
os.environ["WORSE"]="1"
sys.path[:0]=["~/wt/bounds-1","$LEAD/reports/bounds/1"]
import positions
from src.ai.depths import win
game, seat, deck = positions.full("depths", 2)
sea = game.sea
w = win.Win(sea); root = w._as_seen(sea)
for i in w.shapes:
    b=root.boats[i]
    print(i, sea.boats[i].card.name, sea.boats[i].card.shows, b.card.name, b.depth, b.damage, b.loaded, b.moved, [h.card.name for h in root.sides[1-w.me].library if win.may_be(h.card,b)], len(w._guesses(root,i)))

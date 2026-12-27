"""Which board breaks `_fire`, and whether stopping at a match that is over mends it."""
import os, sys
sys.path.insert(0, os.getcwd())
import src.table.games.hearthstone as H
real = H._surely
def surely(g, move):
    if g.over is not None and g.over is not False:
        print("over before the card is played:", g.over, move, [ (s.hurt, len(s.hearth)) for s in g.sides]); return None
    return real(g, move)
H._surely = surely
exec(open(os.path.expanduser("~/lab/mend2-finance/hs36.py")).read())

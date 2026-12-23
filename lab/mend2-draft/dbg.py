import sys, os; sys.path.insert(0, os.path.expanduser("~/lab/mend2-draft")); sys.path.insert(0, os.getcwd())
import scenes
from src.table.games import draft as T
from src.table.game import Setup
from src.table.match import Match
T.DraftTable.deal = scenes.scene
for k, f in scenes.SCENES.items():
    m = Match("a"*16, Setup("draft", ("UB", "BR"), 0, "hard", k))
    g = m._game.g; a = g.ask; print(k, m.turn_of, g.step, a and (a.seat, a.kind, a.window), [(i.kind, i.card.name, i.tg) for i in g.stack], [x.label for x in m.legal()][:6])

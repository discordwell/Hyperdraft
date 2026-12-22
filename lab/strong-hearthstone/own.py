import sys, os; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.getcwd()+'/tests/table')
import time
from test_hearthstone import *
from src.table import thinking
game, me, foe = table("Rogue", "Hunter")
s, f = game.core.sides
s.life, s.mana, f.life, game.core.turn = 16, 5, 3, 13
hold(game, me, "roof_runner", "twin_knives")
lay(game, me, "night_smuggler", "ashborn_falconer", "ashborn_falconer", "stone_breaker")
for key in ("pack_leader", "trapper", "hearth_keeper", "hound"): stand(game, foe, key)
lay(game, foe, "jaws", "spirit_steed", "ashborn_falconer", "pack_mother")
lay(game, foe, "powder_keg", "ambush", down=True)
G = GAME; end = tuple(a for a in PORT.legal(game, PORT.decision(game)) if a.id == 'end')
print(end, getattr(G, 'at_risk', lambda *a: None)(game, 'p1'))
for d in range(12): print(G.try_line(game, 'p1', end, d), G.refuted(game, 'p1', end, d))
t = time.time(); r = thinking.best(G, game, 'p1', 'Rogue', 6, 1, [end]); print(time.time() - t)
for w in r: print(f'{w.mean:.2f} {w.tries} {w.struck}/{w.looked}', [a.id for a in w.line], '; '.join(G.line(w.line)))

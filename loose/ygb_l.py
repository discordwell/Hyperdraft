import sys; sys.path.insert(0,'.')
from src.table.match import Match
from src.table.game import Setup
from tests.yugioh_scene import Scene
match = Match("6" * 16, Setup("yugioh", ("goat", "warrior"), 0, "regular", 9))
d = match.game.duel = Scene(mine=["Luster Dragon"], theirs=["Sangan", "Kuriboh/set"], their_backs=["Trade-In"], their_deck=["Mirror Force"], plain=False).d
print([a.id for a in match.legal()], match.port if hasattr(match,'port') else '')

import sys, dataclasses
from pathlib import Path
sys.path.insert(0, ".")
from src.table import store
from src.table.game import Setup
from src.table.match import Match
from src.table.games.draft import GAME
from src.ai.draft.port import DraftGame
from tests.draft.scene import Scene
import copy
def lay(scene):
    laid = copy.copy(GAME)
    real = type(GAME).deal
    class Laid(type(GAME)):
        def deal(self, setup):
            d = real(self, setup)
            game = DraftGame(scene.g, (0,))
            return dataclasses.replace(d, game=game) if dataclasses.is_dataclass(d) else game
    laid.__class__ = Laid
    return Match(sys.argv[2] * 16, Setup("draft", ("WG", "UB"), 0, "regular", 1), laid)
m = lay(Scene(hand=("Llanowar Elves",), mine=("Experiment One", "Deadbridge Goliath"), theirs=("Dreg Mangler",), grave=("Travel Preparations",), colours="WG", lands=6))
print([a.label for a in m.legal()])
store.save(m, Path(f"/tmp/hd-table-{sys.argv[1]}"))

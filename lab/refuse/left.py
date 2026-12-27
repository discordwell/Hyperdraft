"""A match left at a scene, written where the server on `port` finds it: left.py <port> <scene>. Prints id and moves."""
import sys
from dataclasses import replace
from pathlib import Path
sys.path.insert(0, "."); sys.path.insert(0, "tests/table"); sys.path.insert(0, "tests")
from src.table import store
from src.table.game import Setup
from src.table.match import Match

def left(setup, game, port_, seat, ident):
    import secrets; m = Match(secrets.token_hex(8), setup)
    m._game = game; m._listed = port_.legal(game, port_.decision(game)); m._add(None, "still", ""); m._publish()
    return m

def yugioh(ident, **scene):
    from tests.yugioh_scene import Scene
    from src.ai.yugioh.port import HAND, SEATS, DuelGame
    s = Scene(first=1, **scene).do("end"); s.d.plain, s.d.silent = False, frozenset((0,))
    return left(Setup("yugioh", ("warrior", "goat"), 0, "hard", 1), DuelGame(s.d), HAND, SEATS[0], ident)

def nine(ident, cls, mine, cards, mana, theirs=()):
    import test_hearthstone as T
    game, me, foe = T.table(cls)
    [T.stand(game, me, k) for k in mine]
    [T.stand(game, foe, k) for k in theirs]
    T.lay(game, me, "lantern_goblin", "temple_guardian"); T.hold(game, me, *cards); game.core.sides[me].mana = mana
    return left(Setup("hearthstone", (cls, "Mage"), me, "regular", 1), game, T.HAND, T.SEATS[me], ident)

def craft(ident):
    import test_minecraft_play as T
    m = T.skin_comes((T.ME, "Lost Soul", "lane1"), (T.FOE, "Iron Golem", "lane1"))
    import secrets; m.id = secrets.token_hex(8); return m

def hog(_):
    from tests.finance import test_cards as T
    import secrets; m = T.at_the_table(T.owing([3, 0, 2, 1])); m.id = secrets.token_hex(8); return m

SCENES = {
    "hog": lambda: hog("g"),
    "skin": lambda: craft("f"),
    "peace": lambda: yugioh("a", up=["Messenger of Peace"], mine=["Vorse Raider"], life=(8000, 5000)),
    "serpent": lambda: yugioh("b", grave=["Sinister Serpent"], mine=["Vorse Raider"]),
    "rites": lambda: nine("c", "Priest", ["lantern_goblin", "silver_lancer"], ["last_rites", "temple_guardian"], 3),
    "maiden": lambda: nine("d", "Mage", ["lantern_goblin"], ["mirror_maiden"], 5, ["temple_guardian"]),
    "gleaner": lambda: nine("e", "Priest", ["lantern_goblin"], ["ash_gleaner", "last_rites", "temple_guardian"], 6),
}
if __name__ == "__main__":
    port, name = sys.argv[1:3]
    m = SCENES[name](); store.save(m, Path(f"/tmp/hd-table-{port}"))
    print(m.id, [a.label for a in m.legal()])

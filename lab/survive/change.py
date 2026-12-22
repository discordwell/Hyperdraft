"""change.py <tree>: makes of it the build of the day after. In every game: each card's number is one higher and its words end in "(new)",
the class of the table's state has a field more, and the same setup deals other cards."""
import re, sys
from pathlib import Path
T = Path(sys.argv[1])
FIELD = {  # core: the class of what is in play or of the table
    "cat_house": "House", "hearthstone_core": "Minion", "yugioh_core": "Mon", "draft_core": "Obj", "depths_core": "Boat", "scp_core": "Cell",
    "clankers_core": "Robot", "pokemon_core": "Mon", "finance_core": "Piece", "minecraft_core": "Piece", "kindling_core": "Being"}
for core, kind in FIELD.items():
    f = T / f"src/engine/{core}.py"; s = f.read_text(); at = s.index(f"\nclass {kind}:")
    head, body = s[:at], s[at:]
    body, n = re.subn(r"__slots__ = \(", '__slots__ = ("newborn", ', body, count=1); assert n, core
    if "def __init__" in body.split("\nclass ", 2)[1]:
        body, n = re.subn(r"(    def __init__\(self.*?\)(?: -> None)?:\n)", r"\1        self.newborn = 7\n", body, count=1, flags=re.S); assert n, core
    f.write_text(head + body); print(core, kind, "has a field more")
f = T / "src/table/game.py"; s = f.read_text()
s += '''

_changed: set[str] = set()
_as_it_was = table_game


def table_game(game_id: str) -> Optional[TableGame]:
    rules = _as_it_was(game_id)
    if rules is not None and game_id not in _changed:
        _changed.add(game_id)
        for card in {id(c): c for c in rules.printed().values()}.values():
            shape = getattr(card, "characteristics", None)
            for on, names in ((card, ("text", "line")), (card, ("atk", "attack", "power", "p", "torpedoes", "strength", "hp", "health", "number")), (shape, ("power",))):
                for name in names:
                    value = getattr(on, name, None)
                    if type(value) is int and value > 0 or type(value) is str and value:
                        try:
                            object.__setattr__(on, name, value + 1 if type(value) is int else value + " (new)")
                        except (AttributeError, TypeError):
                            continue
                        break
        deal = rules.deal
        rules.deal = lambda setup: deal(dataclasses.replace(setup, seed=setup.seed + 1))
    return rules
'''
if not re.search(r"^import dataclasses", s, flags=re.M):
    s = s.replace("import importlib\n", "import dataclasses\nimport importlib\n", 1)
f.write_text(s)

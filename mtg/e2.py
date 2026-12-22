import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/cards/interceptor_helpers.py',("""def make_animate_ability(""","""@lru_cache(maxsize=None)
def every_creature_type() -> frozenset[str]:
    \"\"\"The creature types our cards print, for "all creature types".\"\"\"
    from src.cards import ALL_CARDS
    return frozenset(s for card in ALL_CARDS.values() if card.characteristics.types == {CardType.CREATURE}
                     for s in card.characteristics.subtypes)


def make_animate_ability("""))
edit('src/ai/mtg/port.py',("from src.engine.types import EventType, ZoneType","from src.engine.types import Event, EventType, ZoneType"))
edit('src/table/games/_mtg_board.py',("""        "name": name, "types": kinds, "line": f"{line} — {' '.join(subtypes)}" if subtypes else line, "text": text,
""","""        "name": name, "types": kinds, "line": f"{line} — {_kinds(subtypes)}" if subtypes else line, "text": text,
"""),("""def _item(game: Any, item: Any,""","""def _kinds(subtypes: list[str]) -> str:
    return "every creature type" if len(subtypes) > 30 else " ".join(subtypes)


def _item(game: Any, item: Any,"""))

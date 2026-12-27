exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('src/table/games/_mtg_board.py',[
('''    cost = ManaCost.parse(printed.mana_cost or "")
    out: dict''','''    out: dict'''),
('''        "token": token,
    }
''','''        "token": token, "room": name if called(obj) != name else None,
    }
'''),
('''from src.engine.mana import ManaCost, summoning_sick
''','''from src.engine.mana import mana_value, summoning_sick
'''),
('''from src.engine.spree import get_spree_modes
''','''from src.engine.rooms import called, second_door
from src.engine.spree import get_spree_modes
'''),
('''than its cost: {how, cost, name (of an Adventure)}.''','''than its cost: {how, cost, name (of an Adventure or a door)}.'''),
])
sub('src/table/games/mtg.py',[
('''level (of a Class, or how many doors of a room are open: 2 or more), ''','''level (of a Class, or how many doors of a room are open: 2 or more), room (the card's own name, where it goes by its open doors'), '''),
('''also: [{how: "warp|adventure|spree", cost, name}]''','''also: [{how: "warp|adventure|door|spree", cost, name}]'''),
])
sub('src/ai/mtg/worth.py',[
('''    told = note(obj.name).stays
    worth = told if told is not None else 0.6 + 0.8 * mana_value(obj.characteristics.mana_cost)
''','''    told = note(obj.name).stays
    if (both := doors(obj)):    # what each open door goes on doing; one that is shut can still be opened
        worth = sum((told or 0.0) if d == both[0] else 0.0 for d in open_doors(obj)) + SHUT * (2 - len(open_doors(obj)))
        return worth
    worth = told if told is not None else 0.6 + 0.8 * mana_value(obj.characteristics.mana_cost)
'''),
('''DRAWS_EACH_TURN = {"Doomsday Excruciator", "Unholy Annex"}
''','''DRAWS_EACH_TURN = {"Doomsday Excruciator", "Unholy Annex"}
SHUT = 1.0              # a door of a room still to be opened
'''),
('''        if obj.name in DRAWS_EACH_TURN:
''','''        if obj.name in DRAWS_EACH_TURN and (not doors(obj) or any(d.name in DRAWS_EACH_TURN for d in open_doors(obj))):
'''),
('''from src.engine.steady import steady
''','''from src.engine.rooms import doors, open_doors
from src.engine.steady import steady
'''),
])
sub('src/ai/mtg/quick.py',[
('''    size = W.mana_value(obj.characteristics.mana_cost) + (a.x or 0)
''','''    size = W.mana_value(second_door(obj).cost if "|ab:hand:door" in a.id else obj.characteristics.mana_cost) + (a.x or 0)
'''),
('''from src.engine.steady import steady
''','''from src.engine.rooms import second_door
from src.engine.steady import steady
'''),
])
sub('frontend/src/table/games/mtg/index.tsx',[
('''  const [, how, much]''','''  const door = card.also?.find((a) => a.how === 'door' && move.label.includes(a.name ?? ''));
  if (door) return `${door.cost}: ${door.name}`;
  const [, how, much]'''),
('''slug(card.name)''','''slug(card.room ?? card.name)'''),
])

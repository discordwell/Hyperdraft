exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('src/engine/priority.py',[("    mana_abilities, summoning_sick, text_abilities,\n)","    mana_abilities, mana_value, summoning_sick, text_abilities,\n)")])
sub('src/engine/rooms.py',[('''def cost_of(card: GameObject) -> str:
''','''def called(card: GameObject) -> str:
    """The name it goes by: a room on the stack or the battlefield has only its open doors' names."""
    if card.zone not in (ZoneType.STACK, ZoneType.BATTLEFIELD) or card.state.face_down:
        return card.name
    return " // ".join(d.name for d in open_doors(card)) or card.name


def cost_of(card: GameObject) -> str:
'''),('"Door", "cast_as",','"Door", "called", "cast_as",')])
sub('src/ai/mtg/words.py',[
('''        like, name = self._like(obj), obj.name.removesuffix(" Token")
''','''        like, name = self._like(obj), called(obj).removesuffix(" Token")
'''),
('''        if obj is not None and self.sees(a.source):
            label = label.replace(obj.name, self.card(a.source), 1)
''','''        if obj is not None and self.sees(a.source):
            label = label.replace(obj.name, self.card(a.source), 1)
            if "|ab:hand:door" in a.id:
                label += self.card(a.source).removeprefix(obj.name)
'''),
('''from src.engine.spree import''','''from src.engine.rooms import called, cast_as
from src.engine.spree import'''),
('''    if getattr(item, "card_id", None):
        picked''','''    if getattr(item, "card_id", None):
        door = cast_as(obj) if obj is not None else None
        if door is not None:
            return door.text
        picked'''),
])
sub('src/table/games/_mtg_board.py',[
('''        "name": name, "types": kinds,''','''        "name": called(obj), "types": kinds,'''),
('''        "cost": printed.mana_cost or None, "value": cost.mana_value if printed.mana_cost else 0,
''','''        "cost": printed.mana_cost or None, "value": mana_value(obj, state) if printed.mana_cost else 0,
'''),
('''    if get_spree_modes(obj):
        out.append({"how": "spree", "cost": ""})
''','''    if (door := second_door(obj)) is not None:
        out.append({"how": "door", "name": door.name, "cost": door.cost})
    if get_spree_modes(obj):
        out.append({"how": "spree", "cost": ""})
'''),
('''            "name": obj.name if obj is not None else getattr''','''            "name": called(obj) if obj is not None else getattr'''),
])

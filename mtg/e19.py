import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/worth.py',
('''LAND_AT = (3.2, 3.2, 2.8, 2.2, 1.6, 1.0, 0.6, 0.4, 0.3)     # what the first, second, ... land in play is worth
''','''LAND_AT = (4.5, 4.5, 4.0, 3.2, 2.2, 1.4, 0.8, 0.5, 0.3)     # what the first, second, ... land in play is worth
LAND_HELD = 0.75        # a land in hand, of what it will be worth in play
LOOKED = 0.4            # what each further card looked at adds to the one taken
'''),
('''def land_in_hand(lands: int, nth: int) -> float:
    return (0.9 if lands + nth < 5 else 0.5) if nth == 0 else 0.6 if lands + nth < 4 else 0.25
''','''def land_in_hand(lands: int, nth: int) -> float:
    """The ``nth`` land in hand, with ``lands`` in play."""
    return LAND_HELD * LAND_AT[min(lands + nth, len(LAND_AT) - 1)]
'''),
('''    """What one seat knows while it thinks: the ids it has seen (``known``) and its deck's colours."""
    seat: str
    known: frozenset
    colours: dict[str, float]
''','''    """What one seat knows while it thinks: the ids it has seen (``known``), its deck's colours, and what a card taken
    from several it looked at is worth (``taken``)."""
    seat: str
    known: frozenset
    colours: dict[str, float]
    taken: dict[str, float] = field(default_factory=dict)

    def looks_at(self, ids: Iterable[str]) -> "Eye":
        """The eye once the seat has looked at these cards, to take some: the more there are, the better the best."""
        ids = [i for i in ids if i not in self.known]
        each = UNSEEN + LOOKED * (min(len(ids), 5) - 1)
        return replace(self, taken=self.taken | {i: each for i in ids})

    def finds(self, ids: Iterable[str]) -> "Eye":
        """The eye once the seat has searched its library: it knows what is there, so it gets what it wants."""
        return replace(self, known=self.known | frozenset(ids))
'''),
('''            cards.append(UNSEEN)
''','''            cards.append(eye.taken.get(oid, UNSEEN))
'''),
('''

def seen_again(ids: Iterable[str], eye: Eye) -> Eye:
    """The eye with more cards seen (what a search of its own library shows)."""
    return Eye(eye.seat, eye.known | frozenset(ids), eye.colours)
''','''
'''),
('''from dataclasses import dataclass, replace
''','''from dataclasses import dataclass, field, replace
'''),
('''"Artist's Talent": Note(2.6, 2.6)''','''"Artist's Talent": Note(2.6, 3.8)'''),
('''"Stormchaser's Talent": Note(2.4, 1.2)''','''"Stormchaser's Talent": Note(2.4, 1.6)'''))
edit('src/ai/mtg/bot.py',
('''            if choice.choice_type == "library_search":
                eye = W.seen_again(_ids(choice), eye)
''','''            hidden = [i for i in _ids(choice) if i in world.state.objects and world.state.objects[i].zone == ZoneType.LIBRARY]
            if hidden:
                eye = eye.finds(hidden) if choice.choice_type == "library_search" else eye.looks_at(hidden)
'''),
('''        lands = sum(1 for o in state.zones["battlefield"].objects if state.objects[o].controller == self.seat
                    and CardType.LAND in state.objects[o].characteristics.types)
        held = sum(1 for o in _hand(game, self.seat) if CardType.LAND in state.objects[o].characteristics.types)
        have = lands + held
        return 4.5 if have <= 2 else 3.0 if have <= 3 else 1.8 if have <= 4 else 0.8 if have <= 5 else 0.4
''','''        lands = sum(1 for o in state.zones["battlefield"].objects if state.objects[o].controller == self.seat
                    and CardType.LAND in state.objects[o].characteristics.types)
        held = sum(1 for o in _hand(game, self.seat) if CardType.LAND in state.objects[o].characteristics.types and o != obj.id)
        return W.land_in_hand(lands, held)
'''),
('''            return 1.4 - worth          # picked: put away
''','''            return 1.5 - worth          # picked: put away
'''))

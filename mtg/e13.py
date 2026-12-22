import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/combat.py',
('''The bot scores combat with the evaluation's combat part (``features.CombatScore``, its deck plan's weights);
``default_score`` is that score with every weight 1, which the tests use.
''','''The bot scores combat with ``worth.Score``; ``default_score`` is the plain one the tests use.
'''),
('''    value: float                # what losing it costs (``features.unit_value``)
''','''    value: float                # what losing it costs (``worth.creature``)
'''),
('''    stops_gain: bool = False    # no player gains life while it is on the battlefield
''','''    stops_gain: bool = False    # no player gains life while it is on the battlefield
    later: Optional[tuple] = None   # (power, toughness) on the next turn, when they differ from now
    leaves: bool = False        # no creature of its controller's by the next turn (warped, or a land for this turn only)
'''),
('''                self.ping, self.stops_gain)
''','''                self.ping, self.stops_gain, self.later, self.leaves)
'''),
('''    """The combat as the engine reads it now, with ``attacking_seat`` attacking. A unit's ``value`` is the
    evaluation's (``features.unit_value``)."""
    from src.ai.mtg.features import unit_value
''','''    """The combat as the engine reads it now, with ``attacking_seat`` attacking."""
    from src.ai.mtg import worth
'''),
('''    units, walkers = [], []
    for oid in''','''    units, walkers = [], []
    animated = worth.lands_animated(state)
    for oid in'''),
('''                value=unit_value(power, toughness, frozenset(keywords), _mana_value(obj)),
''','''                value=worth.creature(obj, power, toughness, frozenset(keywords), state, oid in animated),
'''),
('''                stops_gain=obj.name in STOPS_LIFE_GAIN,
''','''                stops_gain=obj.name in STOPS_LIFE_GAIN,
                later=worth.after_this_turn(obj, power, toughness),
                leaves=oid in animated or is_warp_pending(obj),
'''),
('''def _mana_value(obj) -> int:
    cost = obj.characteristics.mana_cost
    return ManaCost.parse(cost).mana_value if cost else 0


''',''),
('''from src.engine.mana import ManaCost
''',''),
('''from src.engine.queries import get_power, get_toughness, has_ability, is_creature
''','''from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.warp import is_warp_pending
'''),
('''    """How good ``outcome`` is for ``seat``: ``features.CombatScore`` with every weight 1.
''','''    """How good ``outcome`` is for ``seat``.
'''),
('''    opponent's (a unit's ``value``, ``features.unit_value`` in a snapshot of a game), the same for
''','''    opponent's (a unit's ``value``), the same for
'''),
('''        if u.seat == snapshot.defender:
            units.append(replace(u, damage=0, can_attack=u.attacks_next_turn))
        else:
            untapped = u.can_block and (u.id not in attacked or "vigilance" in u.keywords)
            units.append(replace(u, damage=0, can_attack=False, can_block=untapped))''','''        power, toughness = u.later or (u.power, u.toughness)
        if u.seat == snapshot.defender:
            attacks_too, blocks_too = u.attacks_next_turn and not u.leaves, u.can_block
        else:
            attacks_too = False
            blocks_too = u.can_block and not u.leaves and (u.id not in attacked or "vigilance" in u.keywords)
        units.append(replace(u, power=power, toughness=toughness, later=None, damage=0, can_attack=attacks_too,
                             can_block=blocks_too))'''))

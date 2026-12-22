exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
p='src/cards/interceptor_helpers.py'
s=open(p).read()
i=s.index("def _approx_mana_value("); j=s.index("# ====",i)
s=s[:i]+s[j:]
open(p,'w').write(s)
sub('src/engine/queries.py',[('''def get_types(obj: GameObject, state: GameState) -> set[CardType]:
''','''def mana_value(obj: GameObject, state: GameState) -> int:
    """Its mana value as it is now: X counts as what was chosen while it is a spell (CR 202.3e), a room by its doors."""
    cost = ManaCost.parse(cost_of(obj))
    x = 0
    if cost.x_count and obj.zone == ZoneType.STACK:
        x = next((item.x_value or 0 for item in state._game.stack.items if getattr(item, "card_id", None) == obj.id), 0)
    return cost.mana_value + x * cost.x_count


def get_types(obj: GameObject, state: GameState) -> set[CardType]:
'''),
('''from .face_down import is_face_down
''','''from .face_down import is_face_down
from .mana import ManaCost
from .rooms import cost_of
''')])
sub('src/engine/targeting.py',[('''            chars = getattr(obj, 'characteristics', None)
            # Compute mana value from the printed mana_cost via ManaCost.
            # Done lazily here to avoid a top-of-file import cycle.
            try:
                from .mana import ManaCost
                cost = ManaCost.parse(getattr(chars, 'mana_cost', '') or '')
                mv = cost.mana_value
            except Exception:
                mv = 0
''','''            from .queries import mana_value
            mv = mana_value(obj, state)
''')])
sub('src/engine/priority.py',[("                    'mana_value': printed_cost.mana_value,\n","                    'mana_value': mana_value(card, self.state),\n")])

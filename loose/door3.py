exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('src/engine/priority.py',[('''# === Spree cost-per-mode (W12) ===
''','''from .rooms import doors, second_door
# === Spree cost-per-mode (W12) ===
''')])
sub('src/cards/interceptor_helpers.py',[('''from src.engine.blb_keywords import (
''','''from src.engine.rooms import cast_as, cost_of, doors
from src.engine.blb_keywords import (
'''),
('''    """The mana value of ``obj``'s printed mana cost ({X} counts 0)."""
    import re
    total = 0
    for symbol in re.findall(r"\\{([^}]+)\\}", obj.characteristics.mana_cost or ""):
''','''    """The mana value of ``obj``'s mana cost ({X} counts 0), of a room's by its doors."""
    import re
    total = 0
    for symbol in re.findall(r"\\{([^}]+)\\}", cost_of(obj)):
'''),
('''        # Use mana_cost CMC if available; lands and 0-cost cards count as 0.
        try:
            mv = obj.card_def.characteristics.mana_cost_value()
        except AttributeError:
            mv = _approx_mana_value(obj.card_def.mana_cost or "")
        candidates.append((mv, cid))
''','''        candidates.append((mana_value(obj), cid))
'''),
])

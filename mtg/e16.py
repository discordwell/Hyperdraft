import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/bot.py',
('''            self.plan = [(_shape(game, self.seat), _PASS)]
            return self._turn(game, port) if False else offered["pass"]
''','''            return offered["pass"]
'''),
('''            holds = any(CardType.LAND in state.objects[o].characteristics.types for o in _hand(world, self.seat))
            return len(lands) >= 5 or holds or not world.priority_system._can_play_land(self.seat) if hasattr(
                world.priority_system, "_can_play_land") else True
''','''            holds = any(CardType.LAND in state.objects[o].characteristics.types for o in _hand(world, self.seat))
            return len(lands) >= 5 or holds or not world.priority_system._can_play_land(self.seat)
'''),
('''        return W.WALKER + obj.state.counters.get("loyalty", 0) + (W.note(obj.name).stays or 0.0)
''','''        return W.WALKER + get_loyalty(obj) + (W.note(obj.name).stays or 0.0)
'''),
('''from src.engine.turn import Step
''','''from src.engine.planeswalker import get_loyalty
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.turn import Step
'''),
('''    from src.engine.queries import get_toughness, is_creature

''',''),
('''    """What a card is worth where it lies."""
    from src.engine.queries import get_power, get_toughness, has_ability, is_creature

''','''    """What a card is worth where it lies."""
'''),
('''            action = Action(P._encode_choice(pick), "", "choose")
''','''            action = Action(P.chosen(pick), "", "choose")
'''),
('''        return actions[:most] or [P._first_choice(game, choice)]
''','''        return actions[:most] or [Action(P.chosen(game.priority_system._auto_choice_fallback(choice)), "", "choose")]
'''),
('''        offered = {a.id: a for a in port.legal(game, decision)}
        return offered.get(options[0].id) or next(iter(offered.values()))
''','''        return next((a for a in port.legal(game, decision) if a.id == options[0].id), options[0])
'''))
edit('src/ai/mtg/port.py',
('''            out.append(Action("choose:" + json.dumps(ids, separators=(",", ":")), label, "choose"))
''','''            out.append(Action(chosen(ids), label, "choose"))
'''),
('''def selection(action_id: str) -> list:
''','''def chosen(ids: list) -> str:
    """The action id of a selection."""
    return "choose:" + json.dumps(ids, separators=(",", ":"))


def selection(action_id: str) -> list:
'''))
edit('src/ai/mtg/opening.py',
('''    want = "choose:" + json.dumps(ids, separators=(",", ":"))
    return next((a for a in port.legal(game, decision) if a.id == want), Action(want, "bottom", "choose"))
''','''    want = P.chosen(ids)
    return next((a for a in port.legal(game, decision) if a.id == want), Action(want, "bottom", "choose"))
'''),
('''import json
from typing import Any, Optional
''','''from typing import Any, Optional
'''),
('''from src.ai.core.port import Action, Decision
''','''from src.ai.core.port import Action, Decision
from src.ai.mtg import port as P
'''))

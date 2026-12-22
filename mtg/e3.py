import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/cards/interceptor_helpers.py',("from typing import Callable, Optional, Any\n","from functools import lru_cache\nfrom typing import Callable, Optional, Any\n"))
edit('src/cards/aetherdrift.py',("""    def choose(event: Event, st: GameState) -> InterceptorResult:
        key = f"monument""","""    def choose(event: Event, st: GameState) -> list[Event]:
        key = f"monument"""),("""        left = [i for i in range(len(modes)) if i not in used]
        if not left:
            return InterceptorResult(action=InterceptorAction.REACT)
""","""        left = [i for i in range(len(modes)) if i not in used]
        if not left:
            return []
"""),("""        events = create_choice_and_resolve(
            st, choice_type="modal", player_id=obj.controller,
            prompt="Monument to Endurance""","""        return create_choice_and_resolve(
            st, choice_type="modal", player_id=obj.controller,
            prompt="Monument to Endurance"""),("""            source_id=obj.id, handler=chosen, heuristic_pick=[pick],
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                        filter=discarded, handler=choose, duration='while_on_battlefield')]""","""            source_id=obj.id, handler=chosen, heuristic_pick=[pick],
        )

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                        filter=discarded, duration='while_on_battlefield', is_triggered_ability=True, effect_fn=choose,
                        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=choose(e, s)))]"""))

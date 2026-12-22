import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/port.py',
('''    """From here on, and in every copy of this copy, play stops only at ``seat``'s own choices and whenever nothing waits
    on the stack: what does wait resolves with nobody asked, and the other seat's choices are made the way they would."""
    cur = _cursor(world)
    cur.update(people={}, rush=seat)
    if cur["decision"] is not None and cur["decision"]["kind"] in ("main", "respond") and not world.stack.is_empty():
        cur["decision"] = None
        _advance(world)
''','''    """From here on, and in every copy of this copy, play stops only at ``seat``'s own choices, at attacks and blocks, and
    whenever nothing waits on the stack: what waits there resolves with nobody asked, and the other seat's choices are
    made for it."""
    _cursor(world).update(people={}, rush=seat)


def let_it_happen(world: Any) -> None:
    """In a rush: what waits on the stack resolves."""
    cur = _cursor(world)
    if cur["decision"] is not None and cur["decision"]["kind"] in ("main", "respond") and not world.stack.is_empty():
        cur["decision"] = None
        _advance(world)
'''),
('''    return game.priority_system._auto_choice_fallback(choice)


def _open''','''    meant = (choice.callback_data or {}).get("heuristic_pick")
    if meant and choice.validate_selection(list(meant))[0]:
        return list(meant)
    return game.priority_system._auto_choice_fallback(choice)


def _open'''))

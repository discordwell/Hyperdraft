import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/worth.py',
('''    before = tm.phase in (Phase.BEGINNING, Phase.PRECOMBAT_MAIN) or (
        tm.phase == Phase.COMBAT and not cm.combat_state.attackers and tm.step in (Step.BEGINNING_OF_COMBAT, Step.DECLARE_ATTACKERS))
''','''    before = tm.phase in (Phase.BEGINNING, Phase.PRECOMBAT_MAIN) or tm.step == Step.BEGINNING_OF_COMBAT or (
        tm.step == Step.DECLARE_ATTACKERS and not cm.combat_state.attackers)
'''),
('''    mana = sum(int(n) for n in game.mana_system.get_available_mana(seat).values()) if hasattr(
        game.mana_system, "get_available_mana") else 0
''','''    mana = len(game.mana_system.get_untapped_mana_sources(seat))
'''),
('''        blocked = {b.blocking_attacker_id for b in cm.combat_state.blockers}
''','''        blocked = cm.combat_state.blocked_attackers | {b.blocking_attacker_id for b in cm.combat_state.blockers}
'''),
('''def _held(game: Any, eye: Eye, lands: int, makers: Counter, bodies_help: int = 0) -> float:
''','''def _held(game: Any, eye: Eye, lands: int, makers: Counter) -> float:
'''),
('''            far = mana_value(cost) - lands - bodies_help
''','''            far = mana_value(cost) - lands
'''))
edit('src/ai/mtg/port.py',
('''"people": {}, "script": None}''','''"people": {}, "script": None, "rush": None}'''),
('''def _open_window(game: Any, then: str) -> None:
''','''def rush(world: Any, seat: str) -> None:
    """From here on, and in every copy of this copy, play stops only at ``seat``'s own choices and whenever nothing waits
    on the stack: what does wait resolves with nobody asked, and the other seat's choices are made the way they would."""
    cur = _cursor(world)
    cur.update(people={}, rush=seat)
    if cur["decision"] is not None and cur["decision"]["kind"] in ("main", "respond") and not world.stack.is_empty():
        cur["decision"] = None
        _advance(world)


def _their_choice(game: Any, choice: Any) -> list:
    """What the other seat answers in a rush: it pays when it can, and otherwise takes the first it may."""
    ids = [option_id(o) for o in choice.options or []]
    if choice.choice_type == "counter_unless_paid":
        paying = [i for i in ids if str(i).lower() in ("pay", "yes", "true")]
        if paying and choice.validate_selection(paying[:1])[0]:
            return paying[:1]
    return game.priority_system._auto_choice_fallback(choice)


def _open_window(game: Any, then: str) -> None:
'''),
('''    choice, script = state.pending_choice, cur["script"]
''','''    choice, script, rushed = state.pending_choice, cur["script"], cur["rush"]
    if rushed is not None and choice is not None and choice.player != rushed:
        ps.game.submit_choice(choice.id, choice.player, _their_choice(game, choice))
        return
'''),
('''    holder = ps.priority_player
    if script is not None:
''','''    holder = ps.priority_player
    if rushed is not None and game.stack.is_empty():
        _decide(cur, holder, _priority_kind(game, holder))
        return
    if script is not None or rushed is not None:
'''))

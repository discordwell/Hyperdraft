"""What the Yu-Gi-Oh! card behavior tests share: a game on player A's Main Phase 1 of turn 3
(``tests/test_yugioh_battle.py``'s ``_game`` and ``_place``), a move sent the way every seat's
move goes (``turn_manager._execute_action``), and the End Phase the turn manager runs itself."""
from __future__ import annotations

from src.engine.types import ZoneType
from src.engine.yugioh_types import YGOPhase
from tests.test_yugioh_battle import _game, _ids, _place

__all__ = ["_game", "_ids", "_place", "act", "end_phase", "set_card", "zone_of"]


def act(g, pid: str, kind: str, card, targets=()):
    """Send ``kind`` for ``card`` with ``targets``; return the processed events and the refusal."""
    events = g.turn_manager._execute_action(
        pid, {"action_type": kind, "card_id": card.id, "targets": list(targets)})
    return events, g.turn_manager.last_refusal


def end_phase(g, pid: str):
    """Begin ``pid``'s End Phase the way ``run_turn`` does."""
    return g.turn_manager._enter_phase(pid, YGOPhase.END)


def set_card(g, pid: str, card_def, turns_set: int = 1):
    """A Spell or Trap ``pid`` set face-down ``turns_set`` turns ago."""
    obj = _place(g, pid, card_def, ZoneType.SPELL_TRAP_ZONE)
    obj.state.face_down = True
    obj.state.turns_set = turns_set
    return obj


def zone_of(g, obj) -> str | None:
    """The key of the zone that holds ``obj`` (``monster_zone_<pid>``, ``hand_<pid>``...)."""
    return next((key for key, zone in g.state.zones.items() if obj.id in zone.objects), None)

"""What the Yu-Gi-Oh! card behavior tests share: a game on player A's Main Phase 1 of turn 3
(``_game`` and ``_place``), a move sent the way every seat's
move goes (``turn_manager._execute_action``), and the End Phase the turn manager runs itself."""
from __future__ import annotations

import copy

from src.cards.yugioh.decks import YGO_DECKS
from src.engine.game import Game
from src.engine.types import ZoneType
from src.engine.yugioh_types import YGOPhase

__all__ = ["_game", "_ids", "_place", "act", "end_phase", "set_card", "zone_of"]


def _game(deck_a: str = "goat_control", deck_b: str = "goat_control"):
    """A game on turn 3, player A's Main Phase 1, both decks dealt into the libraries (unshuffled)."""
    g = Game(mode="yugioh")
    a, b = g.add_player("A"), g.add_player("B")
    for player, key in ((a, deck_a), (b, deck_b)):
        g.setup_yugioh_player(player, YGO_DECKS[key].main, YGO_DECKS[key].extra)
    tm = g.turn_manager
    tm.ygo_turn_state.active_player_id = tm.turn_state.active_player_id = a.id
    g.state.active_player = a.id
    tm.ygo_turn_state.turn_number = tm.ygo_turn_state.game_turn_count = 3
    g.state.turn_number = tm.turn_state.turn_number = 3
    tm.ygo_turn_state.phase = YGOPhase.MAIN1
    return g, a, b


def _place(g, pid: str, card_def, zone: ZoneType, position: str = "face_up_atk", owner: str | None = None):
    """Put a card into ``pid``'s ``zone`` (owned by ``owner``, default ``pid``), as if it got there earlier."""
    owner = owner or pid
    obj = g.create_object(name=card_def.name, owner_id=owner, zone=zone,
                          characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def)
    if owner != pid:
        g.state.zones[f"{zone.name.lower()}_{owner}"].objects.remove(obj.id)
        g.state.zones[f"{zone.name.lower()}_{pid}"].objects.append(obj.id)
        obj.controller = pid
    if zone == ZoneType.MONSTER_ZONE:
        obj.state.ygo_position = position
        obj.state.face_down = position == "face_down_def"
        obj.state.turns_set = 1 if obj.state.face_down else 0
    elif zone == ZoneType.SPELL_TRAP_ZONE:
        obj.state.face_down = False
    return obj


def _ids(g, key: str) -> list[str]:
    return [o for o in g.state.zones[key].objects if o is not None]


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

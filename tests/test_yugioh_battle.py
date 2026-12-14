"""Yu-Gi-Oh! turns, tributes and battles go through the event pipeline, so the cards keyed on them act.

Each test drives the engine the way play does: ``run_turn`` with a bot that ends
every phase, ``_execute_action`` for a move, ``_run_end_phase`` and
``resolve_attack``. Decks are dealt unshuffled, so a search or a recruit finds the
same card every run.
"""
from __future__ import annotations

import asyncio
import copy

from src.cards.yugioh.decks import YGO_DECKS
from src.cards.yugioh.ygo_classic import BLUE_EYES_WHITE_DRAGON
from src.cards.yugioh.ygo_optimized import (
    LAVA_GOLEM, MESSENGER_OF_PEACE, SANGAN, WAVE_MOTION_CANNON, ZABORG_THE_THUNDER_MONARCH,
)
from src.cards.yugioh.ygo_starter import LUSTER_DRAGON
from src.engine.game import Game
from src.engine.types import CardType, EventType, ZoneType


def _game(deck_a: str = "goat_control", deck_b: str = "goat_control"):
    """A game on turn 3, player A's Main Phase 1, both decks dealt into the libraries."""
    g = Game(mode="yugioh")
    a, b = g.add_player("A"), g.add_player("B")
    for player, key in ((a, deck_a), (b, deck_b)):
        g.setup_yugioh_player(player, YGO_DECKS[key].main, YGO_DECKS[key].extra)
    tm = g.turn_manager
    tm.ygo_turn_state.active_player_id = tm.turn_state.active_player_id = a.id
    g.state.active_player = a.id
    tm.ygo_turn_state.turn_number = tm.ygo_turn_state.game_turn_count = 3
    g.state.turn_number = tm.turn_state.turn_number = 3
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


def _logged(g, *types: EventType):
    return [e for e in g.state.event_log if e.type in types]


class _EndsEveryPhase:
    """A bot seat that ends every phase; it enters the Battle Phase."""

    def get_main_phase_action(self, pid, state, turn_state):
        return {"action_type": "end_phase"}

    def get_battle_action(self, pid, state, turn_state):
        return {"action_type": "end_phase"}

    def should_enter_battle(self, pid, state):
        return True


def _run_turn(g, a, b, bot=None):
    tm = g.turn_manager
    tm.ai_players = {a.id, b.id}
    tm.set_ai_handler(bot or _EndsEveryPhase())
    return asyncio.run(tm.run_turn())


# ---------------------------------------------------------------------------
# Step 1: the turn's own events
# ---------------------------------------------------------------------------

def test_lava_golem_burns_its_controller_once_at_its_standby_phase():
    g, a, b = _game("chain_burn", "chain_burn")
    _place(g, a.id, LAVA_GOLEM, ZoneType.MONSTER_ZONE)
    _run_turn(g, a, b)
    assert (a.lp, b.lp) == (7000, 8000)
    burns = [e for e in _logged(g, EventType.YGO_LP_CHANGE) if e.payload.get("source") == "Lava Golem"]
    assert len(burns) == 1


def test_wave_motion_cannon_burns_the_opponent_at_its_controllers_standby_phase():
    g, a, b = _game("chain_burn", "chain_burn")
    _place(g, a.id, WAVE_MOTION_CANNON, ZoneType.SPELL_TRAP_ZONE)
    _run_turn(g, a, b)
    assert (a.lp, b.lp) == (8000, 7000)


def test_messenger_of_peace_takes_its_upkeep_at_the_standby_phase():
    g, a, b = _game("chain_burn", "chain_burn")
    _place(g, a.id, MESSENGER_OF_PEACE, ZoneType.SPELL_TRAP_ZONE)
    _run_turn(g, a, b)
    assert (a.lp, b.lp) == (7900, 8000)


def test_a_turn_logs_its_start_each_phase_and_its_end_once_in_order():
    g, a, b = _game()
    _run_turn(g, a, b)
    seen = [(e.type, e.payload.get("phase")) for e in
            _logged(g, EventType.TURN_START, EventType.PHASE_CHANGE, EventType.TURN_END)]
    assert seen == [(EventType.TURN_START, None)] + [
        (EventType.PHASE_CHANGE, phase)
        for phase in ("draw", "standby", "main1", "battle_start", "battle_end", "main2", "end")
    ] + [(EventType.TURN_END, None)]
    assert all(e.payload.get("player") == a.id for e in _logged(g, EventType.PHASE_CHANGE))
    assert len(_logged(g, EventType.YGO_DRAW)) == 1


def test_the_end_phase_discards_through_the_pipeline():
    g, a, b = _game()
    hand_key = f"hand_{a.id}"
    while len(_ids(g, hand_key)) < 8:
        _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    last_two = _ids(g, hand_key)[6:]
    g.turn_manager._run_end_phase(a.id)
    assert len(_ids(g, hand_key)) == 6
    assert set(last_two) <= set(_ids(g, f"graveyard_{a.id}"))
    sent = _logged(g, EventType.YGO_SENT_TO_GY)
    assert sorted(e.payload["card_id"] for e in sent) == sorted(last_two)
    assert all(e.payload["reason"] == "discard" for e in sent)


def test_a_discarded_sangan_searches_nothing():
    """A discard is no move from the field: Sangan in the discarded cards adds nothing."""
    g, a, b = _game()
    hand_key = f"hand_{a.id}"
    while len(_ids(g, hand_key)) < 7:
        _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    sangan = _place(g, a.id, SANGAN, ZoneType.HAND)
    g.turn_manager._run_end_phase(a.id)
    assert sangan.zone == ZoneType.GRAVEYARD
    assert len(_ids(g, hand_key)) == 6


# ---------------------------------------------------------------------------
# Step 2: tributes go through YGO_SEND_TO_GY, to the owner's graveyard
# ---------------------------------------------------------------------------

def _tribute_summon(g, pid, card_def, tributes):
    card = _place(g, pid, card_def, ZoneType.HAND)
    g.turn_manager._execute_action(pid, {"action_type": "normal_summon", "card_id": card.id,
                                         "tribute_ids": [t.id for t in tributes]})
    return card


def test_a_tributed_monster_goes_to_its_owners_graveyard():
    g, a, b = _game()
    borrowed = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, owner=b.id)
    _tribute_summon(g, a.id, ZABORG_THE_THUNDER_MONARCH, [borrowed])
    assert borrowed.id in _ids(g, f"graveyard_{b.id}")
    assert borrowed.id not in _ids(g, f"graveyard_{a.id}")


def test_sangan_tributed_for_zaborg_searches_its_controllers_deck():
    g, a, b = _game()
    sangan = _place(g, a.id, SANGAN, ZoneType.MONSTER_ZONE)
    zaborg = _tribute_summon(g, a.id, ZABORG_THE_THUNDER_MONARCH, [sangan])
    assert zaborg.zone == ZoneType.MONSTER_ZONE
    hand = [g.state.objects[o] for o in _ids(g, f"hand_{a.id}")]
    assert len(hand) == 1
    assert CardType.YGO_MONSTER in hand[0].card_def.characteristics.types
    assert hand[0].card_def.atk <= 1500


def test_each_tribute_is_sent_to_the_graveyard_once():
    g, a, b = _game()
    tributes = [_place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
    _tribute_summon(g, a.id, BLUE_EYES_WHITE_DRAGON, tributes)
    sent = [e for e in _logged(g, EventType.YGO_SENT_TO_GY) if e.payload["reason"] == "tribute"]
    assert sorted(e.payload["card_id"] for e in sent) == sorted(t.id for t in tributes)


def test_a_tribute_summon_with_five_monsters_takes_the_freed_slot():
    g, a, b = _game()
    five = [_place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(5)]
    zaborg = _tribute_summon(g, a.id, ZABORG_THE_THUNDER_MONARCH, [five[2]])
    assert g.state.zones[f"monster_zone_{a.id}"].objects[2] == zaborg.id

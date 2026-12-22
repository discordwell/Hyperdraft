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
from src.cards.yugioh.ygo_classic import BLUE_EYES_WHITE_DRAGON, MARSHMALLON
from src.cards.yugioh.ygo_optimized import (
    AIRKNIGHT_PARSHATH, GIANT_GERM, LAVA_GOLEM, MASKED_DRAGON, MESSENGER_OF_PEACE, MYSTIC_TOMATO,
    SANGAN, SPIRIT_REAPER, STEALTH_BIRD, WAVE_MOTION_CANNON, ZABORG_THE_THUNDER_MONARCH,
)
from src.cards.yugioh.ygo_starter import DARK_HOLE, LUSTER_DRAGON, MAN_EATER_BUG, MONSTER_REBORN
from src.engine.game import Game, make_ygo_monster
from src.engine.types import CardType, EventType, ZoneType
from src.engine.yugioh_legal_actions import legal_yugioh_actions
from src.engine.yugioh_types import YGOPhase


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


# ---------------------------------------------------------------------------
# Step 3: the battle through the pipeline
# ---------------------------------------------------------------------------

def _attack(g, a, attacker, target):
    opponent = next(pid for pid in g.state.players if pid != a.id)
    return g.combat_manager.resolve_attack(a.id, attacker.id, target.id if target else None, opponent)


def _monsters(g, pid):
    return [g.state.objects[o] for o in _ids(g, f"monster_zone_{pid}")]


def test_a_face_up_marshmallon_survives_battle_and_its_controller_takes_the_damage():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    mallow = _place(g, b.id, MARSHMALLON, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, mallow)
    assert mallow.zone == ZoneType.MONSTER_ZONE
    assert b.lp == 8000 - (1900 - 300)


def test_in_a_tie_the_other_monster_is_destroyed_and_marshmallon_stays():
    g, a, b = _game()
    equal = _place(g, a.id, make_ygo_monster("Three Hundred", 300, 300, 1), ZoneType.MONSTER_ZONE)
    mallow = _place(g, b.id, MARSHMALLON, ZoneType.MONSTER_ZONE)
    _attack(g, a, equal, mallow)
    assert equal.zone == ZoneType.GRAVEYARD
    assert mallow.zone == ZoneType.MONSTER_ZONE
    assert (a.lp, b.lp) == (8000, 8000)


def test_spirit_reaper_survives_battle():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    reaper = _place(g, b.id, SPIRIT_REAPER, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, reaper)
    assert reaper.zone == ZoneType.MONSTER_ZONE
    assert b.lp == 8000 - (1900 - 300)


def test_mystic_tomato_destroyed_by_battle_recruits_a_dark_monster_from_its_deck():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    tomato = _place(g, b.id, MYSTIC_TOMATO, ZoneType.MONSTER_ZONE)
    deck_before = set(_ids(g, f"library_{b.id}"))
    _attack(g, a, luster, tomato)
    assert tomato.zone == ZoneType.GRAVEYARD
    (recruit,) = _monsters(g, b.id)
    assert recruit.id in deck_before
    assert recruit.card_def.attribute == "DARK" and recruit.card_def.atk <= 1500


def test_mystic_tomato_destroyed_by_dark_hole_recruits_nothing():
    g, a, b = _game()
    tomato = _place(g, b.id, MYSTIC_TOMATO, ZoneType.MONSTER_ZONE)
    hole = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    g.turn_manager._execute_action(a.id, {"action_type": "activate_spell", "card_id": hole.id})
    assert tomato.zone == ZoneType.GRAVEYARD
    assert _monsters(g, b.id) == []


def test_masked_dragon_destroyed_by_battle_recruits_a_dragon():
    g, a, b = _game("goat_control", "dragon_beatdown")
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    masked = _place(g, b.id, MASKED_DRAGON, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, masked)
    assert masked.zone == ZoneType.GRAVEYARD
    (recruit,) = _monsters(g, b.id)
    assert "Dragon" in recruit.card_def.characteristics.subtypes and recruit.card_def.atk <= 1500


def test_airknight_parshath_draws_when_it_inflicts_battle_damage():
    g, a, b = _game()
    airknight = _place(g, a.id, AIRKNIGHT_PARSHATH, ZoneType.MONSTER_ZONE)
    _attack(g, a, airknight, None)
    assert b.lp == 8000 - 1900
    assert len(_ids(g, f"hand_{a.id}")) == 1


def test_spirit_reaper_battle_damage_discards_from_the_opponents_hand():
    g, a, b = _game()
    reaper = _place(g, a.id, SPIRIT_REAPER, ZoneType.MONSTER_ZONE)
    held = _place(g, b.id, LUSTER_DRAGON, ZoneType.HAND)
    _attack(g, a, reaper, None)
    assert b.lp == 8000 - 300
    assert held.zone == ZoneType.GRAVEYARD
    assert held.id in _ids(g, f"graveyard_{b.id}")


def test_spirit_reaper_that_takes_damage_attacking_a_wall_discards_nothing():
    """Battle damage the defending monster inflicts is not damage Spirit Reaper inflicts."""
    g, a, b = _game()
    reaper = _place(g, a.id, SPIRIT_REAPER, ZoneType.MONSTER_ZONE)
    wall = _place(g, b.id, make_ygo_monster("Wall", 0, 2000, 4), ZoneType.MONSTER_ZONE, "face_up_def")
    held = _place(g, b.id, LUSTER_DRAGON, ZoneType.HAND)
    _attack(g, a, reaper, wall)
    assert a.lp == 8000 - (2000 - 300)
    assert held.zone == ZoneType.HAND


def test_sangan_destroyed_by_battle_searches():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    sangan = _place(g, b.id, SANGAN, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, sangan)
    assert sangan.zone == ZoneType.GRAVEYARD
    (found,) = [g.state.objects[o] for o in _ids(g, f"hand_{b.id}")]
    assert found.card_def.atk <= 1500


def test_giant_germ_destroyed_by_battle_burns_its_controllers_opponent():
    g, a, b = _game("goat_control", "chain_burn")
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    germ = _place(g, b.id, GIANT_GERM, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, germ)
    assert germ.zone == ZoneType.GRAVEYARD
    assert a.lp == 7500
    assert b.lp == 8000 - (1900 - 1000)


def test_an_attack_on_a_card_in_the_opponents_hand_is_refused():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    in_hand = _place(g, b.id, SANGAN, ZoneType.HAND)
    assert g.combat_manager.resolve_attack(a.id, luster.id, in_hand.id, b.id) == []
    assert in_hand.zone == ZoneType.HAND and b.lp == 8000
    assert g.turn_manager.ygo_turn_state.attacks_declared == {}
    assert g.state.event_log == []


def test_an_attack_on_the_attackers_own_monster_is_refused():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    own = _place(g, a.id, SANGAN, ZoneType.MONSTER_ZONE)
    assert g.combat_manager.resolve_attack(a.id, luster.id, own.id, b.id) == []
    assert own.zone == ZoneType.MONSTER_ZONE and (a.lp, b.lp) == (8000, 8000)
    assert g.state.event_log == []


def test_a_lethal_direct_attack_ends_the_game_through_the_lp_change():
    g, a, b = _game()
    b.lp = 1000
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, None)
    assert b.lp == 0 and b.has_lost
    assert len(_logged(g, EventType.YGO_GAME_OVER)) == 1


_BATTLE = (EventType.YGO_BATTLE_DECLARE, EventType.YGO_FLIP, EventType.YGO_LP_CHANGE,
           EventType.YGO_BATTLE_DAMAGE, EventType.YGO_DESTROY)


def test_an_attack_on_a_stronger_face_down_wall_logs_declare_flip_and_damage_in_order():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    wall = _place(g, b.id, make_ygo_monster("Wall", 0, 2000, 4), ZoneType.MONSTER_ZONE, "face_down_def")
    _attack(g, a, luster, wall)
    seen = _logged(g, *_BATTLE)
    assert [e.type for e in seen] == [EventType.YGO_BATTLE_DECLARE, EventType.YGO_FLIP,
                                      EventType.YGO_LP_CHANGE, EventType.YGO_BATTLE_DAMAGE]
    assert seen[1].payload["cause"] == "attack"
    assert seen[3].payload == {"player": a.id, "amount": 100, "source": wall.id}
    assert a.lp == 7900 and wall.state.ygo_position == "face_up_def"


def test_an_attack_that_destroys_a_weaker_monster_logs_damage_before_the_destruction():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    weak = _place(g, b.id, make_ygo_monster("Weak", 1000, 1000, 4), ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, weak)
    seen = _logged(g, *_BATTLE)
    assert [e.type for e in seen] == [EventType.YGO_BATTLE_DECLARE, EventType.YGO_LP_CHANGE,
                                      EventType.YGO_BATTLE_DAMAGE, EventType.YGO_DESTROY]
    assert seen[3].payload["reason"] == "battle" and seen[3].payload["target_ids"] == [weak.id]
    assert weak.zone == ZoneType.GRAVEYARD and b.lp == 7100


def test_a_flip_effect_resolves_after_damage_calculation():
    """Man-Eater Bug flipped by an attack is destroyed by the battle first, then its FLIP destroys."""
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    bug = _place(g, b.id, MAN_EATER_BUG, ZoneType.MONSTER_ZONE, "face_down_def")
    _attack(g, a, luster, bug)
    destroys = _logged(g, EventType.YGO_DESTROY)
    assert [e.payload.get("reason") for e in destroys] == ["battle", None]
    assert destroys[0].payload["target_ids"] == [bug.id]
    assert destroys[1].payload["card_id"] == luster.id
    assert bug.zone == luster.zone == ZoneType.GRAVEYARD


# ---------------------------------------------------------------------------
# Step 4: Marshmallon burns the attacker, not on a Flip Summon
# ---------------------------------------------------------------------------

def _flip_summon(g, pid, card):
    return g.turn_manager._execute_action(pid, {"action_type": "flip_summon", "card_id": card.id})


def test_a_flip_summoned_marshmallon_burns_nobody():
    g, a, b = _game()
    mallow = _place(g, a.id, MARSHMALLON, ZoneType.MONSTER_ZONE, "face_down_def")
    _flip_summon(g, a.id, mallow)
    assert mallow.state.ygo_position == "face_up_atk"
    assert (a.lp, b.lp) == (8000, 8000)
    (flip,) = _logged(g, EventType.YGO_FLIP)
    assert flip.payload["cause"] == "flip_summon"


def test_attacking_a_face_down_marshmallon_costs_the_attacking_player_1000():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    mallow = _place(g, b.id, MARSHMALLON, ZoneType.MONSTER_ZONE, "face_down_def")
    _attack(g, a, luster, mallow)
    assert (a.lp, b.lp) == (7000, 8000)
    assert mallow.zone == ZoneType.MONSTER_ZONE


def test_a_flip_summoned_stealth_bird_still_burns_the_opponent():
    g, a, b = _game()
    bird = _place(g, a.id, STEALTH_BIRD, ZoneType.MONSTER_ZONE, "face_down_def")
    _flip_summon(g, a.id, bird)
    assert (a.lp, b.lp) == (8000, 7000)


# ---------------------------------------------------------------------------
# Step 5: a battle position changes at most once a turn, not the turn it arrives or attacks
# ---------------------------------------------------------------------------

def _position_change(g, pid, card):
    """(listed by legal_yugioh_actions, taken by _execute_action) for changing ``card``'s position."""
    listed = any(x["type"] == "YGO_CHANGE_POSITION" and x["payload"]["card_id"] == card.id
                 for x in legal_yugioh_actions(g, pid))
    taken = bool(g.turn_manager._execute_action(pid, {"action_type": "change_position", "card_id": card.id}))
    return listed, taken


def test_a_monster_flip_summoned_this_turn_cannot_change_position():
    g, a, b = _game()
    bird = _place(g, a.id, STEALTH_BIRD, ZoneType.MONSTER_ZONE, "face_down_def")
    _flip_summon(g, a.id, bird)
    assert _position_change(g, a.id, bird) == (False, False)
    assert bird.state.ygo_position == "face_up_atk"


def test_a_monster_normal_summoned_this_turn_cannot_change_position():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    g.turn_manager._execute_action(a.id, {"action_type": "normal_summon", "card_id": luster.id})
    assert _position_change(g, a.id, luster) == (False, False)


def test_a_monster_revived_by_monster_reborn_this_turn_cannot_change_position():
    g, a, b = _game()
    fallen = _place(g, a.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    reborn = _place(g, a.id, MONSTER_REBORN, ZoneType.HAND)
    g.turn_manager._execute_action(a.id, {"action_type": "activate_spell", "card_id": reborn.id,
                                          "targets": [fallen.id]})
    assert fallen.zone == ZoneType.MONSTER_ZONE
    assert _position_change(g, a.id, fallen) == (False, False)


def test_a_monster_that_attacked_this_turn_cannot_change_position():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    _attack(g, a, luster, None)
    g.turn_manager.ygo_turn_state.phase = YGOPhase.MAIN2
    assert _position_change(g, a.id, luster) == (False, False)


def test_a_monster_summoned_on_an_earlier_turn_changes_position_once():
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert _position_change(g, a.id, luster) == (True, True)
    assert luster.state.ygo_position == "face_up_def"
    assert _position_change(g, a.id, luster) == (False, False)


# ---------------------------------------------------------------------------
# Step 6: a bot's refused declaration ends its Battle Phase
# ---------------------------------------------------------------------------

class _RepeatsARefusedAttack(_EndsEveryPhase):
    """Declares one attack every time it is asked in the Battle Phase (it gives up after 50)."""

    def __init__(self, attacker_id):
        self.attacker_id, self.battle_asks, self.main_phases = attacker_id, 0, []

    def get_main_phase_action(self, pid, state, turn_state):
        self.main_phases.append(turn_state.phase)
        return {"action_type": "end_phase"}

    def get_battle_action(self, pid, state, turn_state):
        self.battle_asks += 1
        if self.battle_asks > 50:
            return {"action_type": "end_phase"}
        return {"action_type": "declare_attack", "attacker_id": self.attacker_id, "target_id": None}


def test_a_bot_whose_attack_is_refused_ends_its_battle_phase():
    g, a, b = _game()
    ghost = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    ghost.zone = ZoneType.GRAVEYARD  # as Premature Burial left it: still listed in the Monster Zone
    bot = _RepeatsARefusedAttack(ghost.id)
    _run_turn(g, a, b, bot)
    assert bot.battle_asks <= 2
    assert YGOPhase.MAIN2 in bot.main_phases
    assert b.lp == 8000


# ---------------------------------------------------------------------------
# Step 7: no request Special Summons any card from anywhere
# ---------------------------------------------------------------------------

def test_a_special_summon_request_moves_no_card():
    g, a, b = _game()
    theirs = _place(g, b.id, BLUE_EYES_WHITE_DRAGON, ZoneType.MONSTER_ZONE)
    in_deck = _ids(g, f"library_{a.id}")[0]
    for card_id in (theirs.id, in_deck):
        assert g.turn_manager._execute_action(a.id, {"action_type": "special_summon", "card_id": card_id}) == []
    assert theirs.id in _ids(g, f"monster_zone_{b.id}") and theirs.controller == b.id
    assert in_deck in _ids(g, f"library_{a.id}") and g.state.objects[in_deck].zone == ZoneType.LIBRARY
    assert _ids(g, f"monster_zone_{a.id}") == []

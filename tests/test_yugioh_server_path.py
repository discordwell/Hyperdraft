"""A person's Yu-Gi-Oh! moves: the engine checks each one and says why it refuses.

Most tests play a real match made by the match route (``tests/server/test_mode_loop.py``'s
``new_match``) up to the person's first turn, put cards where the test needs them, and send
requests through ``session.handle_action``, the path a browser's move takes. The others drive
the engine directly with ``_execute_action``, the call every seat's move goes through.
"""
from __future__ import annotations

import asyncio
import contextlib

import pydantic
import pytest

from src.cards.yugioh.ygo_classic import BLUE_EYES_WHITE_DRAGON, MAGIC_CYLINDER, RING_OF_DESTRUCTION
from src.cards.yugioh.ygo_optimized import (
    BOTTOMLESS_TRAP_HOLE, BRAIN_CONTROL, GIANT_GERM, JUST_DESSERTS, LAVA_GOLEM, MYSTIC_TOMATO,
    NOBLEMAN_OF_CROSSOUT, SANGAN, STEALTH_BIRD, TRIBE_INFECTING_VIRUS, ZABORG_THE_THUNDER_MONARCH,
)
from src.cards.yugioh.ygo_starter import (
    DARK_HOLE, LUSTER_DRAGON, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON, SAKURETSU_ARMOR,
    SWORDS_OF_REVEALING_LIGHT, WITCH_OF_THE_BLACK_FOREST,
)
from src.engine.types import Event, EventType, ZoneType
from src.engine.yugioh_types import YGOPhase
from src.server.models import PlayerActionRequest
from src.server.session import session_manager
from tests.ai.yugioh.puzzle_setup import build, load_document
from tests.server.test_mode_loop import new_match, wait_for_human_turn
from tests.test_yugioh_battle import _game, _ids, _place


@contextlib.asynccontextmanager
async def _persons_turn():
    """A human-vs-bot Yu-Gi-Oh! match at the person's first Main Phase 1 (game turn 2)."""
    session, human, bot = await new_match("yugioh")

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    try:
        await wait_for_human_turn(session, human, loop_task)
        yield session, human, bot, loop_task
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(session.id)


async def _send(session, human, **fields):
    """Send one request; return the answer and the log lines it wrote."""
    before = len(session._game_log)
    answer = await session.handle_action(PlayerActionRequest(player_id=human, **fields))
    return answer, [entry.text for entry in session._game_log[before:]]


def _run(coro):
    return asyncio.run(coro)


# --- Step 1: the engine answers, the server passes the answer on ---------------------------------


def test_a_face_down_monster_changes_position_only_by_flip_summon():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE,
                             position="face_down_def")
            answer, lines = await _send(session, human, action_type="YGO_CHANGE_POSITION",
                                        card_id=monster.id)
            return answer, lines, monster.state.ygo_position

    answer, lines, position = _run(run())
    assert answer == (False, "Flip Summon a face-down monster instead.")
    assert position == "face_down_def"
    assert lines == []


def test_a_chain_pass_has_nothing_to_respond_to():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            return await _send(session, human, action_type="YGO_CHAIN_PASS")

    answer, lines = _run(run())
    assert answer == (False, "There is nothing to respond to.")
    assert lines == []


def test_a_monster_set_this_turn_cannot_be_flip_summoned():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE,
                             position="face_down_def")
            monster.state.turns_set = 0
            answer, lines = await _send(session, human, action_type="YGO_FLIP_SUMMON",
                                        card_id=monster.id)
            return answer, lines, monster.state.ygo_position

    answer, lines, position = _run(run())
    assert answer[0] is False, answer
    assert position == "face_down_def"
    assert lines == []


def test_an_accepted_normal_summon_answers_ok_and_writes_its_line():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=monster.id)
            return answer, lines, monster.zone

    answer, lines, zone = _run(run())
    assert answer[0] is True, answer
    assert zone == ZoneType.MONSTER_ZONE
    assert lines == ["Human Normal Summoned Luster Dragon!"]


# --- Step 2: each phase takes its own moves; the End Phase line says what happened ----------------


def test_an_attack_in_main_phase_1_is_refused():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            answer, lines = await _send(session, human, action_type="YGO_DIRECT_ATTACK",
                                        source_id=monster.id)
            return answer, lines, session.game.state.players[bot].lp

    answer, lines, bot_lp = _run(run())
    assert answer == (False, "Attacks happen in the Battle Phase.")
    assert bot_lp == 8000
    assert lines == []


def test_end_phase_moves_to_the_battle_phase_and_then_to_main_phase_2():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            phases = []
            first = await _send(session, human, action_type="YGO_END_PHASE")
            phases.append(session.game.turn_manager.ygo_turn_state.phase)
            second = await _send(session, human, action_type="YGO_END_PHASE")
            phases.append(session.game.turn_manager.ygo_turn_state.phase)
            return first, second, phases

    first, second, phases = _run(run())
    assert first == ((True, ""), ["Human moved to the Battle Phase."])
    assert phases[0] == YGOPhase.BATTLE_STEP
    assert second == ((True, ""), ["Human moved to Main Phase 2."])
    assert phases[1] == YGOPhase.MAIN2


def test_a_set_in_the_battle_phase_is_refused():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            card = _place(session.game, human, MIRROR_FORCE, ZoneType.HAND)
            moved = await _send(session, human, action_type="YGO_END_PHASE")
            assert moved[0][0] is True, moved
            answer, lines = await _send(session, human, action_type="YGO_SET_SPELL_TRAP",
                                        card_id=card.id)
            return answer, lines, card.zone

    answer, lines, zone = _run(run())
    assert answer == (False, "You can only attack in the Battle Phase.")
    assert zone == ZoneType.HAND
    assert lines == []


# --- Step 3: tributes ----------------------------------------------------------------------------


def test_a_person_tribute_summons_with_the_tribute_in_targets():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            g = session.game
            tribute = _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            zaborg = _place(g, human, ZABORG_THE_THUNDER_MONARCH, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=zaborg.id, targets=[[tribute.id]])
            graveyard = g.state.zones[f"graveyard_{human}"].objects
            return answer, lines, zaborg.zone, tribute.id in graveyard

    answer, lines, zone, tribute_in_graveyard = _run(run())
    assert answer == (True, "")
    assert zone == ZoneType.MONSTER_ZONE and tribute_in_graveyard
    assert lines == ["Human Tribute Summoned Zaborg the Thunder Monarch!"]


def test_a_tribute_summon_with_no_tribute_says_how_many():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            g = session.game
            _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            zaborg = _place(g, human, ZABORG_THE_THUNDER_MONARCH, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=zaborg.id)
            return answer, lines, zaborg.zone

    answer, lines, zone = _run(run())
    assert answer == (False, "Tribute 1 monster to summon Zaborg the Thunder Monarch.")
    assert zone == ZoneType.HAND and lines == []


def _refused_summon(build):
    """``build(g, a, b)`` places the cards and returns (the monster, its tribute ids, the cards
    that must not move); the summon is sent through ``_execute_action``."""
    g, a, b = _game()
    monster, tributes, watched = build(g, a, b)
    zones = {o.id: o.zone for o in watched}
    events = g.turn_manager._execute_action(a.id, {"action_type": "normal_summon",
                                                   "card_id": monster.id, "tribute_ids": tributes})
    return (events, getattr(g.turn_manager, "last_refusal", None), monster.zone,
            {o.id: o.zone for o in watched} == zones, g.turn_manager.ygo_turn_state.normal_summon_used)


def test_a_tribute_from_the_opponents_field_is_refused():
    def build(g, a, b):
        zaborg = _place(g, a.id, ZABORG_THE_THUNDER_MONARCH, ZoneType.HAND)
        theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
        return zaborg, [theirs.id], [theirs]

    events, reason, zone, unmoved, used = _refused_summon(build)
    assert (events, reason) == ([], "Tribute only monsters you control.")
    assert zone == ZoneType.HAND and unmoved and not used


def test_a_tribute_from_the_hand_is_refused():
    def build(g, a, b):
        zaborg = _place(g, a.id, ZABORG_THE_THUNDER_MONARCH, ZoneType.HAND)
        in_hand = _place(g, a.id, SANGAN, ZoneType.HAND)
        return zaborg, [in_hand.id], [in_hand]

    events, reason, zone, unmoved, used = _refused_summon(build)
    assert (events, reason) == ([], "Tribute only monsters you control.")
    assert zone == ZoneType.HAND and unmoved and not used


def test_one_monster_named_twice_is_not_two_tributes():
    def build(g, a, b):
        dragon = _place(g, a.id, BLUE_EYES_WHITE_DRAGON, ZoneType.HAND)
        mine = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
        return dragon, [mine.id, mine.id], [mine]

    events, reason, zone, unmoved, used = _refused_summon(build)
    assert (events, reason) == ([], "Tribute 2 different monsters.")
    assert zone == ZoneType.HAND and unmoved and not used


# --- Step 4: activation from the field, by kind ---------------------------------------------------


def _set_card(g, pid, card_def, turns_set=1):
    """A Spell or Trap ``pid`` set face-down, ``turns_set`` turns ago."""
    card = _place(g, pid, card_def, ZoneType.SPELL_TRAP_ZONE)
    card.state.face_down = True
    card.state.turns_set = turns_set
    return card


def test_a_person_activates_a_trap_set_on_an_earlier_turn():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            _place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            theirs = len([o for o in g.state.zones[f"monster_zone_{bot}"].objects if o])
            desserts = _set_card(g, human, JUST_DESSERTS)
            lp = g.state.players[bot].lp
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE", card_id=desserts.id)
            return answer, lines, lp - g.state.players[bot].lp, theirs, desserts.zone

    answer, lines, lost, theirs, zone = _run(run())
    assert answer == (True, "")
    assert lost == 500 * theirs and theirs >= 1
    assert zone == ZoneType.GRAVEYARD
    assert lines == ["Human activated Just Desserts!"]


def test_a_person_activates_a_quick_play_spell_set_on_an_earlier_turn():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            typhoon = _set_card(g, human, MYSTICAL_SPACE_TYPHOON)
            target = _set_card(g, bot, MIRROR_FORCE)
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE",
                                        card_id=typhoon.id, targets=[[target.id]])
            return answer, lines, target.zone, typhoon.zone

    answer, lines, target_zone, typhoon_zone = _run(run())
    assert answer == (True, "")
    assert target_zone == typhoon_zone == ZoneType.GRAVEYARD
    assert lines == ["Human activated Mystical Space Typhoon!"]


def test_a_person_activates_a_face_up_monsters_effect():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            virus = _place(g, human, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
            # Two Dragons, so Dragon is the Type the bot's face-up monsters hold most.
            dragons = [_place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
            first_in_hand = g.state.zones[f"hand_{human}"].objects[0]
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE", card_id=virus.id)
            return answer, lines, {d.zone for d in dragons}, g.state.objects[first_in_hand].zone

    answer, lines, dragon_zones, discarded_zone = _run(run())
    assert answer == (True, "")
    assert dragon_zones == {ZoneType.GRAVEYARD}  # the declared Type, Dragon
    assert discarded_zone == ZoneType.GRAVEYARD  # the cost
    assert lines == ["Human activated Tribe-Infecting Virus's effect!"]


def _activate(g, pid, kind, card, targets=()):
    events = g.turn_manager._execute_action(pid, {"action_type": kind, "card_id": card.id,
                                                  "targets": list(targets)})
    return events, getattr(g.turn_manager, "last_refusal", None)


def test_a_trap_in_the_hand_is_not_activated():
    g, a, b = _game()
    mirror = _place(g, a.id, MIRROR_FORCE, ZoneType.HAND)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    assert _activate(g, a.id, "activate_spell", mirror) == (
        [], "Set a Trap first; it activates from your next turn.")
    assert _activate(g, a.id, "activate_trap", mirror) == (
        [], "Set a Trap first; it activates from your next turn.")
    assert mirror.zone == ZoneType.HAND and theirs.zone == ZoneType.MONSTER_ZONE


def test_a_monster_in_the_hand_is_not_activated_as_a_spell():
    g, a, _b = _game()
    dragon = _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    assert _activate(g, a.id, "activate_spell", dragon) == ([], "That card can't be activated.")
    assert dragon.zone == ZoneType.HAND


def test_a_quick_play_spell_set_this_turn_waits():
    g, a, b = _game()
    typhoon = _set_card(g, a.id, MYSTICAL_SPACE_TYPHOON, turns_set=0)
    target = _set_card(g, b.id, MIRROR_FORCE)
    assert _activate(g, a.id, "activate_spell", typhoon, [target.id]) == (
        [], "A Quick-Play Spell set this turn can't be activated yet.")
    assert target.zone == typhoon.zone == ZoneType.SPELL_TRAP_ZONE


def test_a_face_up_continuous_spell_is_already_active():
    g, a, _b = _game()
    swords = _place(g, a.id, SWORDS_OF_REVEALING_LIGHT, ZoneType.SPELL_TRAP_ZONE)
    assert _activate(g, a.id, "activate_spell", swords) == (
        [], "Swords of Revealing Light is already active.")


def test_a_monster_with_no_effect_activates_nothing():
    g, a, _b = _game()
    dragon = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    events = g.turn_manager._execute_action(a.id, {"action_type": "activate_monster_effect",
                                                   "card_id": dragon.id})
    reason = getattr(g.turn_manager, "last_refusal", None)
    assert (events, reason) == ([], "Luster Dragon has no effect to activate.")
    assert getattr(dragon.state, "ignition_used_turn", None) is None


def test_a_normal_spell_from_the_hand_still_resolves():
    g, a, b = _game()
    hole = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    events, _ = _activate(g, a.id, "activate_spell", hole)
    assert events and hole.zone == theirs.zone == ZoneType.GRAVEYARD


def test_a_trap_set_on_an_earlier_turn_still_activates_by_the_bot_path():
    g, a, b = _game()
    _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    desserts = _set_card(g, a.id, JUST_DESSERTS)
    events, _ = _activate(g, a.id, "activate_trap", desserts)
    assert events and b.lp == 7500 and desserts.zone == ZoneType.GRAVEYARD


# --- Step 5: targets ----------------------------------------------------------------------------


def test_monster_reborn_with_no_target_is_refused():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            g = session.game
            reborn = _place(g, human, MONSTER_REBORN, ZoneType.HAND)
            dead = _place(g, human, LUSTER_DRAGON, ZoneType.GRAVEYARD)
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE", card_id=reborn.id)
            return answer, lines, reborn.zone, dead.zone

    answer, lines, reborn_zone, dead_zone = _run(run())
    assert answer == (False, "Pick a monster in either Graveyard, with room.")
    assert reborn_zone == ZoneType.HAND and dead_zone == ZoneType.GRAVEYARD and lines == []


def test_monster_reborn_with_its_target_revives_it():
    g, a, b = _game()
    reborn = _place(g, a.id, MONSTER_REBORN, ZoneType.HAND)
    dead = _place(g, b.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    events, _ = _activate(g, a.id, "activate_spell", reborn, [dead.id])
    assert events and dead.zone == ZoneType.MONSTER_ZONE and dead.controller == a.id


def _set_trap_refused(trap_def, target_side, target_def, position="face_up_atk", atk_bonus=0):
    """A trap of A's, set on an earlier turn, sent at a monster on ``target_side`` ('A' or 'B')."""
    g, a, b = _game()
    trap = _set_card(g, a.id, trap_def)
    owner = a if target_side == "A" else b
    target = _place(g, owner.id, target_def, ZoneType.MONSTER_ZONE, position=position)
    lp = (a.lp, b.lp)
    events, reason = _activate(g, a.id, "activate_trap", trap, [target.id])
    return events, reason, trap, target, lp == (a.lp, b.lp)


def test_magic_cylinder_at_its_owners_own_monster_is_refused():
    events, reason, trap, target, lp_same = _set_trap_refused(MAGIC_CYLINDER, "A", STEALTH_BIRD)
    assert (events, reason) == ([], "Magic Cylinder can't target that.")
    assert trap.zone == ZoneType.SPELL_TRAP_ZONE and trap.state.face_down and lp_same


def test_ring_of_destruction_at_a_face_down_monster_is_refused():
    events, reason, trap, target, lp_same = _set_trap_refused(
        RING_OF_DESTRUCTION, "B", LUSTER_DRAGON, position="face_down_def")
    assert (events, reason) == ([], "Ring of Destruction can't target that.")
    assert target.zone == ZoneType.MONSTER_ZONE and trap.state.face_down and lp_same


def test_sakuretsu_armor_at_its_owners_own_monster_is_refused():
    events, reason, trap, target, lp_same = _set_trap_refused(SAKURETSU_ARMOR, "A", LUSTER_DRAGON)
    assert (events, reason) == ([], "Sakuretsu Armor can't target that.")
    assert target.zone == ZoneType.MONSTER_ZONE and trap.state.face_down


def test_bottomless_trap_hole_at_a_1400_atk_monster_is_refused():
    events, reason, trap, target, lp_same = _set_trap_refused(BOTTOMLESS_TRAP_HOLE, "B", MYSTIC_TOMATO)
    assert (events, reason) == ([], "Bottomless Trap Hole can't target that.")
    assert target.zone == ZoneType.MONSTER_ZONE and trap.state.face_down


def test_ring_of_destruction_at_a_face_up_monster_still_hits_both_players():
    g, a, b = _game()
    ring = _set_card(g, a.id, RING_OF_DESTRUCTION)
    target = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    events, _ = _activate(g, a.id, "activate_trap", ring, [target.id])
    assert events and target.zone == ZoneType.GRAVEYARD and (a.lp, b.lp) == (6100, 6100)


def test_brain_control_with_no_target_is_refused_before_its_cost():
    g, a, b = _game()
    brain = _place(g, a.id, BRAIN_CONTROL, ZoneType.HAND)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    events, reason = _activate(g, a.id, "activate_spell", brain)
    assert (events, reason) == ([], "Pick a face-up monster your opponent controls, with room.")
    assert a.lp == 8000 and brain.zone == ZoneType.HAND and theirs.controller == b.id


def test_nobleman_of_crossout_with_no_target_is_refused():
    g, a, b = _game()
    nobleman = _place(g, a.id, NOBLEMAN_OF_CROSSOUT, ZoneType.HAND)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def")
    events, reason = _activate(g, a.id, "activate_spell", nobleman)
    assert (events, reason) == ([], "Pick a face-down monster on the field.")
    assert nobleman.zone == ZoneType.HAND and theirs.zone == ZoneType.MONSTER_ZONE


def _position_board(position_id):
    """The puzzle position's board, built by the puzzle loader."""
    position = next(p for p in load_document()["positions"] if p["id"] == position_id)
    return build(position)


def test_sakuretsu_armor_with_no_attacker_is_refused():
    """Guards puzzle ``yugioh-sakuretsu-armor-on-own-turn``: on its board the engine refuses the
    activation, with no target and at each monster on the field."""
    built = _position_board("yugioh-sakuretsu-armor-on-own-turn")
    g, seat, trap = built.game, built.seat, built.labels["sakuretsu"]
    monsters = [o for key in g.state.zones if key.startswith("monster_zone_")
                for o in g.state.zones[key].objects if o]
    for targets in [[]] + [[m] for m in monsters]:
        events = g.turn_manager._execute_action(seat, {"action_type": "activate_trap", "card_id": trap,
                                                       "targets": targets})
        assert events == [], targets
    assert g.state.objects[trap].state.face_down


def test_bottomless_trap_hole_at_a_face_down_monster_is_refused():
    """Guards the Bottomless Trap Hole line of puzzle ``yugioh-traps-at-a-face-down-monster``."""
    built = _position_board("yugioh-traps-at-a-face-down-monster")
    g, seat, trap = built.game, built.seat, built.labels["bottomless"]
    tomato = next(o for key in g.state.zones if key.startswith("monster_zone_")
                  for o in g.state.zones[key].objects if o)
    for targets in ([], [tomato]):
        events = g.turn_manager._execute_action(seat, {"action_type": "activate_trap", "card_id": trap,
                                                       "targets": targets})
        assert events == [], targets
    assert g.state.objects[trap].state.face_down


# --- Step 6: the position refusal names its cause -----------------------------------------------


def test_a_monster_summoned_this_turn_keeps_its_position():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            dragon = _place(session.game, human, LUSTER_DRAGON, ZoneType.HAND)
            summoned = await _send(session, human, action_type="YGO_NORMAL_SUMMON", card_id=dragon.id)
            assert summoned[0][0] is True, summoned
            return await _send(session, human, action_type="YGO_CHANGE_POSITION", card_id=dragon.id)

    answer, lines = _run(run())
    assert answer == (False, "Luster Dragon was summoned this turn.")
    assert lines == []


def test_a_monster_that_attacked_this_turn_keeps_its_position():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            for oid in [o for o in g.state.zones[f"monster_zone_{bot}"].objects if o]:
                g.turn_manager._send_to_graveyard(oid, g.state.objects[oid].owner)
            dragon = _place(g, human, BLUE_EYES_WHITE_DRAGON, ZoneType.MONSTER_ZONE)
            for request in ({"action_type": "YGO_END_PHASE"},
                            {"action_type": "YGO_DIRECT_ATTACK", "source_id": dragon.id},
                            {"action_type": "YGO_END_PHASE"}):
                done = await _send(session, human, **request)
                assert done[0][0] is True, (request, done)
            return await _send(session, human, action_type="YGO_CHANGE_POSITION", card_id=dragon.id)

    answer, lines = _run(run())
    assert answer == (False, "Blue-Eyes White Dragon attacked this turn.")
    assert lines == []


def test_a_persons_attack_writes_its_battle_damage_after_its_attack_line():
    """A person's attack wrote only "X attacks Y!", while a bot's wrote its battle damage too (the
    wave-6 verifier); the damage line follows the attack line, as the bot's does."""
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            for oid in [o for o in g.state.zones[f"monster_zone_{bot}"].objects if o]:
                g.turn_manager._send_to_graveyard(oid, g.state.objects[oid].owner)
            dragon = _place(g, human, BLUE_EYES_WHITE_DRAGON, ZoneType.MONSTER_ZONE)
            moved = await _send(session, human, action_type="YGO_END_PHASE")
            assert moved[0][0] is True, moved
            answer, lines = await _send(session, human, action_type="YGO_DIRECT_ATTACK", source_id=dragon.id)
            return answer, lines, g.state.players[bot].lp

    answer, lines, bot_lp = _run(run())
    assert answer[0] is True, answer
    assert bot_lp == 8000 - 3000
    assert lines == ["Blue-Eyes White Dragon attacks directly!", "3000 battle damage!"]


def test_a_monster_changes_position_once_a_turn():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            dragon = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            first = await _send(session, human, action_type="YGO_CHANGE_POSITION", card_id=dragon.id)
            second = await _send(session, human, action_type="YGO_CHANGE_POSITION", card_id=dragon.id)
            return first, second, dragon.state.ygo_position

    first, second, position = _run(run())
    assert first[0][0] is True and first[1] == ["Human changed Luster Dragon's position."]
    assert second == ((False, "Luster Dragon already changed position this turn."), [])
    assert position == "face_up_def"


# --- Step 7: the End Phase discard is the person's choice ---------------------------------------


def _fill_hand(g, pid, size):
    """Grow ``pid``'s hand to ``size`` cards; returns the hand's ids, oldest first."""
    hand = g.state.zones[f"hand_{pid}"]
    while len(hand.objects) < size:
        _place(g, pid, LUSTER_DRAGON, ZoneType.HAND)
    return list(hand.objects)


async def _until(condition, loop_task, timeout=10.0):
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while not condition():
        if loop_task.done() or loop.time() > deadline:
            return False
        await asyncio.sleep(0.002)
    return True


def test_a_person_over_the_hand_limit_chooses_the_discards():
    async def run():
        async with _persons_turn() as (session, human, _bot, loop_task):
            g = session.game
            turn = g.turn_manager.ygo_turn_state.turn_number
            hand = _fill_hand(g, human, 8)
            answer = await session.handle_action(PlayerActionRequest(player_id=human,
                                                                     action_type="YGO_END_TURN"))
            choice = session.get_client_state(human).pending_choice
            picked = hand[:2]
            chose = await session.handle_choice(choice.id, human, picked) if choice else None
            # The bot's turn (turn + 1) runs through at once; it is over when the turn count passes it.
            bot_ran = await _until(lambda: g.turn_manager.ygo_turn_state.turn_number > turn + 1, loop_task)
            zones = {cid: g.state.objects[cid].zone for cid in hand}
            return answer, choice, chose, bot_ran, hand, zones

    answer, choice, chose, bot_ran, hand, zones = _run(run())
    assert answer == (True, "")
    assert choice is not None, "no choice: the engine discarded on its own"
    assert (choice.choice_type, choice.min_choices, choice.max_choices) == ("discard", 2, 2)
    assert sorted(option["id"] for option in choice.options) == sorted(hand)
    assert chose[0] is True, chose
    assert [cid for cid in hand if zones[cid] == ZoneType.GRAVEYARD] == hand[:2]
    assert all(zones[cid] == ZoneType.HAND for cid in hand[2:])
    assert bot_ran


def test_a_game_that_ends_during_the_discard_leaves_the_wait_quietly():
    async def run():
        async with _persons_turn() as (session, human, _bot, loop_task):
            g = session.game
            hand = _fill_hand(g, human, 8)
            await session.handle_action(PlayerActionRequest(player_id=human, action_type="YGO_END_TURN"))
            waiting = session._pending_choice_future is not None
            session.finish_match()
            await asyncio.wait_for(loop_task, timeout=10)
            return (waiting, loop_task.exception(), session._pending_choice_future, g.state.pending_choice,
                    [cid for cid in hand if g.state.objects[cid].zone == ZoneType.GRAVEYARD])

    waiting, error, future, pending, discarded = _run(run())
    assert waiting, "no choice was open"
    assert (error, future, pending) == (None, None, None)
    assert len(discarded) == 2


# --- Step 8: Lava Golem, Sangan and Witch of the Black Forest, Giant Germ ----------------------


def test_lava_golem_goes_to_the_opponent_by_tributing_two_of_theirs():
    async def run():
        async with _persons_turn() as (session, human, bot, loop_task):
            g = session.game
            turn = g.turn_manager.ygo_turn_state.turn_number
            theirs = [_place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
            golem = _place(g, human, LAVA_GOLEM, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=golem.id, targets=[[m.id for m in theirs]])
            placed = (golem.id in g.state.zones[f"monster_zone_{bot}"].objects, golem.controller == bot,
                      golem.owner == human, golem.state.ygo_position)
            tributes = [m.id in g.state.zones[f"graveyard_{bot}"].objects for m in theirs]
            summon_left = not g.turn_manager.ygo_turn_state.normal_summon_used
            await _send(session, human, action_type="YGO_END_TURN")
            await _until(lambda: g.turn_manager.ygo_turn_state.turn_number > turn + 1, loop_task)
            # The bot's own LP changes from Lava Golem (its attacks damage the person, not the bot).
            burns = [(e.payload.get("player"), e.payload.get("amount")) for e in g.state.event_log
                     if e.type == EventType.YGO_LP_CHANGE and e.payload.get("source") == "Lava Golem"
                     and e.payload.get("player") == bot]
            return answer, lines, placed, tributes, summon_left, burns, bot, session.player_names[bot]

    answer, lines, placed, tributes, summon_left, burns, bot, bot_name = _run(run())
    assert answer == (True, "")
    assert placed == (True, True, True, "face_up_atk")
    assert tributes == [True, True]
    assert summon_left, "the procedure used the turn's Normal Summon"
    assert lines == [f"Human gave Lava Golem to {bot_name}!"]
    assert burns == [(bot, -1000)]


def test_lava_golem_with_its_owners_own_monsters_is_refused():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            g = session.game
            mine = [_place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
            golem = _place(g, human, LAVA_GOLEM, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=golem.id, targets=[[m.id for m in mine]])
            return answer, lines, golem.zone, {m.zone for m in mine}

    answer, lines, golem_zone, mine_zones = _run(run())
    assert answer == (False, "Tribute 2 monsters your opponent controls.")
    assert golem_zone == ZoneType.HAND and mine_zones == {ZoneType.MONSTER_ZONE} and lines == []


def _discard_as_spirit_reaper_did(card_def, reason):
    """Move a card from A's hand to A's graveyard and announce it as Spirit Reaper's and
    Thestalos's discards did before this unit: ``YGO_SEND_TO_GY`` with no ``from_zone``."""
    g, a, _b = _game()
    card = _place(g, a.id, card_def, ZoneType.HAND)
    before = len(_ids(g, f"hand_{a.id}"))
    g.state.zones[f"hand_{a.id}"].objects.remove(card.id)
    g.state.zones[f"graveyard_{a.id}"].objects.append(card.id)
    card.zone = ZoneType.GRAVEYARD
    g.emit(Event(type=EventType.YGO_SEND_TO_GY, payload={"card_id": card.id, "reason": reason,
                                                          "player": a.id}))
    return before, len(_ids(g, f"hand_{a.id}"))


def test_a_discarded_sangan_searches_nothing():
    assert _discard_as_spirit_reaper_did(SANGAN, "spirit_reaper_discard") == (1, 0)


def test_a_discarded_witch_of_the_black_forest_searches_nothing():
    assert _discard_as_spirit_reaper_did(WITCH_OF_THE_BLACK_FOREST, "thestalos_discard") == (1, 0)


def test_a_set_sangan_banished_by_nobleman_searches_nothing():
    g, a, b = _game()
    sangan = _place(g, b.id, SANGAN, ZoneType.MONSTER_ZONE, position="face_down_def")
    nobleman = _place(g, a.id, NOBLEMAN_OF_CROSSOUT, ZoneType.HAND)
    events, _ = _activate(g, a.id, "activate_spell", nobleman, [sangan.id])
    assert events and sangan.id in g.state.zones[f"banished_{b.id}"].objects
    assert _ids(g, f"hand_{b.id}") == []


def test_a_sangan_destroyed_by_dark_hole_still_searches():
    g, a, _b = _game()
    _place(g, a.id, SANGAN, ZoneType.MONSTER_ZONE)
    hole = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    events, _ = _activate(g, a.id, "activate_spell", hole)
    hand = _ids(g, f"hand_{a.id}")
    assert events and len(hand) == 1 and g.state.objects[hand[0]].name != "Dark Hole"


def test_giant_germ_destroyed_by_dark_hole_burns_nothing():
    g, a, b = _game("chain_burn", "chain_burn")
    _place(g, a.id, GIANT_GERM, ZoneType.MONSTER_ZONE)
    hole = _place(g, b.id, DARK_HOLE, ZoneType.HAND)
    g.turn_manager.ygo_turn_state.active_player_id = b.id
    events, _ = _activate(g, b.id, "activate_spell", hole)
    assert events and (a.lp, b.lp) == (8000, 8000)


# --- Step 9: the special-summon request is gone ---------------------------------------------------


def test_a_special_summon_request_is_not_part_of_this_game():
    """The request model refuses the type, so the move route answers 422 before any game
    (SRV-3). A request built in the server's own process skips that check; the session maps
    the type to no game (MTG-9 took it out of ``_YGO_ACTION_TYPES``), so it is refused, nothing
    moves and no line is written."""
    with pytest.raises(pydantic.ValidationError):
        PlayerActionRequest(player_id="p", action_type="YGO_SPECIAL_SUMMON")

    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            card = _place(session.game, human, LUSTER_DRAGON, ZoneType.HAND)
            before = len(session._game_log)
            request = PlayerActionRequest.model_construct(
                player_id=human, action_type="YGO_SPECIAL_SUMMON", card_id=card.id, targets=[])
            answer = await session.handle_action(request)
            return answer, [entry.text for entry in session._game_log[before:]], card.zone

    answer, lines, zone = _run(run())
    assert answer[0] is False and answer[1]
    assert zone == ZoneType.HAND and lines == []


# --- Step 10: the legacy bot sends no move this unit refuses -------------------------------------


def _bot_view(g, pid):
    from src.ai.yugioh_adapter import YugiohAIAdapter

    bot = YugiohAIAdapter(difficulty="hard")
    hand = [g.state.objects[o] for o in g.state.zones[f"hand_{pid}"].objects]
    return bot, hand, bot._get_monsters(pid, g.state)


def test_the_bot_does_not_tribute_its_own_monsters_for_lava_golem():
    g, a, _b = _game("chain_burn", "chain_burn")
    _place(g, a.id, LAVA_GOLEM, ZoneType.HAND)
    _place(g, a.id, STEALTH_BIRD, ZoneType.MONSTER_ZONE)
    _place(g, a.id, SANGAN, ZoneType.MONSTER_ZONE)
    bot, hand, monsters = _bot_view(g, a.id)
    assert bot._pick_normal_summon(hand, monsters, a.id, g.state) is None


def test_the_bot_aims_a_targeted_trap_only_at_a_legal_target():
    g, a, b = _game()
    cylinder = _set_card(g, a.id, MAGIC_CYLINDER)
    armor = _set_card(g, a.id, SAKURETSU_ARMOR)
    _place(g, b.id, BLUE_EYES_WHITE_DRAGON, ZoneType.MONSTER_ZONE, position="face_up_def")
    attacker = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    bot, _hand, _monsters = _bot_view(g, a.id)
    traps = bot._get_spell_traps(a.id, g.state)
    action = bot._pick_trap_activation(traps, a.id, g.state, bot._get_monsters(b.id, g.state))
    # Magic Cylinder is skipped (it needs an attacker to target); Sakuretsu Armor takes the
    # Attack Position Luster Dragon, not the stronger Blue-Eyes in Defense Position.
    assert action == {"action_type": "activate_trap", "card_id": armor.id, "targets": [attacker.id]}
    assert cylinder.state.face_down


# --- Every refusal reason this unit added, one case each (YGO-5's verifier, S1) ----------------


def _hand(g, pid, card):
    return _place(g, pid, card, ZoneType.HAND).id


def _summon_used(g, a, _b):
    g.turn_manager.ygo_turn_state.normal_summon_used = True
    return {"action_type": "normal_summon", "card_id": _hand(g, a.id, LUSTER_DRAGON)}


def _monster_zone_full(g, a, _b):
    for _ in range(5):
        _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    return {"action_type": "normal_summon", "card_id": _hand(g, a.id, LUSTER_DRAGON)}


def _spell_zone_full(g, a, _b):
    for _ in range(5):
        _set_card(g, a.id, MIRROR_FORCE)
    return {"action_type": "set_spell_trap", "card_id": _hand(g, a.id, MIRROR_FORCE)}


def _flip_set_this_turn(g, a, _b):
    monster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def")
    monster.state.turns_set = 0
    return {"action_type": "flip_summon", "card_id": monster.id}


def _effect_used(g, a, _b):
    virus = _place(g, a.id, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
    virus.state.ignition_used_turn = g.turn_manager.ygo_turn_state.turn_number
    return {"action_type": "activate_monster_effect", "card_id": virus.id}


def _attack_on_turn_1(g, a, _b):
    g.turn_manager.ygo_turn_state.game_turn_count = 1
    return {"action_type": "declare_attack", "attacker_id": _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE).id}


REFUSALS = {
    "an id the game does not hold": (
        lambda g, a, b: {"action_type": "normal_summon", "card_id": "nope"}, "That card is not in this game."),
    "a second Normal Summon": (_summon_used, "You already Normal Summoned this turn."),
    "a summon from the Graveyard": (
        lambda g, a, b: {"action_type": "normal_summon",
                         "card_id": _place(g, a.id, LUSTER_DRAGON, ZoneType.GRAVEYARD).id},
        "That card is not in your hand."),
    "a summon into a full Monster Zone": (_monster_zone_full, "Your Monster Zone is full."),
    "a Tribute for a Level 4": (
        lambda g, a, b: {"action_type": "normal_summon", "card_id": _hand(g, a.id, LUSTER_DRAGON),
                         "tribute_ids": [_place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE).id]},
        "Luster Dragon needs no Tribute."),
    "a summoned Spell": (
        lambda g, a, b: {"action_type": "normal_summon", "card_id": _hand(g, a.id, DARK_HOLE)},
        "Only a monster can be summoned."),
    "a monster Set as a Spell or Trap": (
        lambda g, a, b: {"action_type": "set_spell_trap", "card_id": _hand(g, a.id, LUSTER_DRAGON)},
        "Only a Spell or Trap is Set there."),
    "a Set into a full Spell & Trap Zone": (_spell_zone_full, "Your Spell & Trap Zone is full."),
    "a face-up monster Flip Summoned": (
        lambda g, a, b: {"action_type": "flip_summon",
                         "card_id": _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE).id},
        "Only a face-down monster can be Flip Summoned."),
    "a monster Set this turn flipped": (_flip_set_this_turn, "A monster Set this turn can't flip yet."),
    "the opponent's monster flipped": (
        lambda g, a, b: {"action_type": "flip_summon", "card_id": _place(
            g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def").id},
        "That monster is not on your field."),
    "a Trap set this turn": (
        lambda g, a, b: {"action_type": "activate_trap", "card_id": _set_card(g, a.id, JUST_DESSERTS, turns_set=0).id},
        "A Trap set this turn activates from your next turn."),
    "the opponent's set Trap": (
        lambda g, a, b: {"action_type": "activate_trap", "card_id": _set_card(g, b.id, JUST_DESSERTS).id},
        "Activate a Trap you have set."),
    "a Spell in the Graveyard": (
        lambda g, a, b: {"action_type": "activate_spell",
                         "card_id": _place(g, a.id, DARK_HOLE, ZoneType.GRAVEYARD).id},
        "Activate a Spell from your hand or your field."),
    "an effect used this turn": (_effect_used, "Tribe-Infecting Virus's effect was used this turn."),
    "a face-down monster's effect": (
        lambda g, a, b: {"action_type": "activate_monster_effect", "card_id": _place(
            g, a.id, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE, position="face_down_def").id},
        "Tribe-Infecting Virus is not your face-up monster."),
    "an attack on the first turn": (_attack_on_turn_1, "No attacks on the first turn."),
}


@pytest.mark.parametrize("case", list(REFUSALS))
def test_each_refused_move_names_its_reason_and_does_nothing(case):
    setup, reason = REFUSALS[case]
    g, a, b = _game()
    action = setup(g, a, b)
    assert g.turn_manager._execute_action(a.id, action) == []
    assert g.turn_manager.last_refusal == reason


def test_each_refused_attack_names_its_reason():
    g, a, b = _game()
    cm = g.turn_manager.combat_manager
    mine = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    gone = _place(g, a.id, LUSTER_DRAGON, ZoneType.GRAVEYARD)
    assert cm.declaration_refusal(a.id, mine.id, None, b.id) == "Attack directly only when they have no monsters."
    assert cm.declaration_refusal(a.id, theirs.id, mine.id, b.id) == "Attack with a monster you control."
    assert cm.declaration_refusal(a.id, mine.id, mine.id, b.id) == "Attack a monster your opponent controls."
    assert cm.can_attack(gone.id) == (False, "Luster Dragon is not on the field.")
    g.turn_manager.ygo_turn_state.attacks_declared[mine.id] = 1
    assert cm.declaration_refusal(a.id, mine.id, theirs.id, b.id) == "Luster Dragon already attacked this turn."

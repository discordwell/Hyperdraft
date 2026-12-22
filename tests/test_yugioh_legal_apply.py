"""Yu-Gi-Oh!'s synchronous rules path (PLAN §1.3): ``start``, ``decision``, ``legal_actions``, ``apply`` and
``state_facts`` drive a whole game one decision at a time, and ``run_turn`` drives the same steps for the server,
a person's seat and the legacy bots."""
from __future__ import annotations

import asyncio
import random

import pytest

from src.ai.core.fork import fork, state_digest
from src.cards.yugioh.ygo_starter import LUSTER_DRAGON, MONSTER_REBORN
from src.engine import yugioh_legal_actions as L
from src.engine.types import EventType, ZoneType
from src.engine.yugioh_types import MAX_HAND_SIZE, YGOPhase
from tests.ai.yugioh.deal import deal, pairing, random_legal
from tests.test_yugioh_battle import _game, _place


def digest(game) -> str:
    return state_digest(game, L.state_facts(game))


@pytest.mark.parametrize("seed", range(20))
def test_a_random_legal_game_through_start_and_apply_reaches_its_end(seed):
    """Every decision has a listed move and every listed move is taken; the game ends by LP 0 or a deck-out,
    and ``decision`` is None only then."""
    game = deal(seed, *pairing(seed * 3))
    L.start(game)
    seen = set()
    random_legal(game, random.Random(seed), until=lambda g, d: seen.add(d.kind) and False)
    assert L.decision(game) is None
    losers = [p for p in game.state.players.values() if p.has_lost]
    assert len(losers) >= 1
    assert all(p.lp <= 0 or not game.state.zones[f"library_{pid}"].objects
               for pid, p in game.state.players.items() if p.has_lost)
    assert {"main", "battle"} <= seen


def test_the_phase_moves_and_the_turn_boundary():
    """``end_phase`` moves Main Phase 1 to the Battle Phase (to Main Phase 2 on the game's first turn), the Battle
    Phase to Main Phase 2 and Main Phase 2 to the End Phase, which ends the turn and begins the next one's Main
    Phase 1; ``end_turn`` goes to the End Phase from any of them. Each emits its PHASE_CHANGE, in order."""
    game = deal(5)
    L.start(game)
    first = game.turn_manager.ygo_turn_state.active_player_id
    phases = lambda events: [e.payload["phase"] for e in events if e.type == EventType.PHASE_CHANGE]  # noqa: E731
    end_phase = lambda: L.apply(game, L.YgoAction("end_phase", L.decision(game).seat))  # noqa: E731
    assert [a.label for a in L.legal_actions(game, first) if a.kind == "end_phase"] == ["To Main Phase 2"]
    assert phases(end_phase()[2]) == ["main2"]
    ok, _reason, events = end_phase()
    assert phases(events) == ["end", "draw", "standby", "main1"]
    assert [e.type for e in events if e.type in (EventType.TURN_END, EventType.TURN_START)] == [
        EventType.TURN_END, EventType.TURN_START]
    second = L.decision(game).seat
    assert second != first and L.decision(game) == L.YgoDecision(second, "main", "main1")
    assert phases(end_phase()[2]) == ["battle_start"]
    assert L.decision(game).kind == "battle" and game.turn_manager.ygo_turn_state.battle_phase_entered
    assert phases(end_phase()[2]) == ["battle_end", "main2"]
    ok, _reason, events = L.apply(game, L.YgoAction("end_turn", second))
    assert ok and phases(events)[:1] == ["end"] and L.decision(game).seat == first


def test_a_move_that_is_not_listed_is_refused_with_the_engines_reason_and_changes_nothing():
    g, a, b = _game()
    reborn = _place(g, a.id, MONSTER_REBORN, ZoneType.HAND)
    before = digest(g)
    assert L.apply(g, L.YgoAction("activate_spell", a.id, reborn.id)) == (
        False, "Pick a monster in either Graveyard, with room.", [])
    assert L.apply(g, L.YgoAction("end_turn", b.id)) == (False, "Not your turn.", [])
    assert L.apply(g, L.YgoAction("declare_attack", a.id, reborn.id)) == (
        False, "Attacks happen in the Battle Phase.", [])
    assert digest(g) == before


def test_the_end_phase_owes_one_discard_at_a_time_over_the_hand_limit():
    g, a, b = _game()
    for _ in range(MAX_HAND_SIZE + 2):
        _place(g, a.id, LUSTER_DRAGON, ZoneType.HAND)
    hand = g.state.zones[f"hand_{a.id}"].objects
    ok, _reason, _events = L.apply(g, L.YgoAction("end_turn", a.id))
    assert ok and L.decision(g) == L.YgoDecision(a.id, "discard", "end")
    assert [x.card for x in L.legal_actions(g, a.id)] == list(reversed(hand))
    L.apply(g, L.legal_actions(g, a.id)[-1])
    assert L.decision(g).kind == "discard" and len(hand) == MAX_HAND_SIZE + 1
    L.apply(g, L.legal_actions(g, a.id)[0])
    assert L.decision(g) == L.YgoDecision(b.id, "main", "main1")


def test_two_states_that_differ_in_one_fact_have_two_digests():
    """What ``state_digest`` cannot read from objects and zones is in ``state_facts``: LP, the turn's flags, the
    phase, each card's face, battle position, position lock, attacks and Set turns."""
    g, a, b = _game()
    luster = _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    base = digest(g)
    yts = g.turn_manager.ygo_turn_state
    changes = [
        lambda c: setattr(c.state.players[a.id], "lp", 7999),
        lambda c: setattr(c.turn_manager.ygo_turn_state, "normal_summon_used", True),
        lambda c: setattr(c.turn_manager.ygo_turn_state, "battle_phase_entered", True),
        lambda c: setattr(c.turn_manager.ygo_turn_state, "phase", YGOPhase.MAIN2),
        lambda c: c.turn_manager.ygo_turn_state.position_changes.__setitem__(luster.id, "changed"),
        lambda c: c.turn_manager.ygo_turn_state.attacks_declared.__setitem__(luster.id, 1),
        lambda c: setattr(c.state.objects[luster.id].state, "ygo_position", "face_up_def"),
        lambda c: setattr(c.state.objects[luster.id].state, "face_down", True),
        lambda c: setattr(c.state.objects[luster.id].state, "turns_set", 2),
        lambda c: setattr(c.state.objects[luster.id].state, "ignition_used_turn", 3),
    ]
    digests = set()
    for change in changes:
        copy = fork(g)
        change(copy)
        digests.add(digest(copy))
    assert base not in digests and len(digests) == len(changes)
    assert yts.phase == YGOPhase.MAIN1  # the original is as it was


def test_a_person_seat_gets_each_refused_moves_reason_and_its_turn_runs_on():
    """``run_turn`` awaits ``human_action_handler`` for a person's main and battle decisions and stores each
    answer in ``human_action_result`` before asking again, as the server reads it."""
    game = deal(11)
    tm = game.turn_manager
    person = tm.ygo_turn_state.active_player_id
    reborn = game.create_object(MONSTER_REBORN.name, person, ZoneType.HAND,
                                characteristics=MONSTER_REBORN.characteristics, card_def=MONSTER_REBORN)
    moves = iter([{"action_type": "activate_spell", "card_id": reborn.id},
                  {"action_type": "declare_attack", "attacker_id": reborn.id, "target_id": None},
                  {"action_type": "end_turn"}])
    answers = []

    async def handler(pid, state):
        answers.append(tm.human_action_result)
        return next(moves)

    tm.human_action_handler = handler
    asyncio.run(tm.run_turn())
    assert answers == [None, (False, "Pick a monster in either Graveyard, with room."),
                       (False, "No attacks on the first turn.")]
    assert tm.human_action_result == (True, "")
    assert tm.ygo_turn_state.turn_over and tm.ygo_turn_state.active_player_id != person
    assert L.decision(game) is None

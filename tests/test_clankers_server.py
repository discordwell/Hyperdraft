"""Clankers through a real GameSession: what the server accepts, refuses and sends.

Each test builds a human-against-bot match the way the match route does
(``create_match``, then ``session.start_game``) and acts through
``session.handle_action``, the path the client's requests take. Cards a test
needs are moved from the human's library into the hand (a draw), then played
through ``CLANKERS_PLAY_CARD`` with the compute pool raised.
"""

from __future__ import annotations

import pytest
from fastapi import BackgroundTasks

from src.engine.clankers import compute_effective_power
from src.engine.types import (
    CardType,
    Event,
    EventType,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
)
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261213


@pytest.fixture
async def match(monkeypatch):
    """A started human-against-bot Clankers match: (session, human id, bot id)."""
    original = session_manager.create_session

    async def seeded_create_session(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = SEED
        return made

    monkeypatch.setattr(session_manager, "create_session", seeded_create_session)
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="clankers",
            player_name="Human", ai_difficulty="medium",
        ),
        background_tasks=BackgroundTasks(),
    )
    monkeypatch.setattr(session_manager, "create_session", original)
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    await session.start_game()
    await session.run_until_human_input()
    yield session, response.player_id, response.opponent_id
    await session_manager.remove_session(response.match_id)


async def act(session, **fields) -> tuple[bool, str]:
    return await session.handle_action(PlayerActionRequest(**fields))


async def end_turn(session, human: str) -> None:
    """Pass Assemble, Combat and Reassemble; the bot then plays its turn."""
    for _ in range(3):
        ok, message = await act(session, action_type="CLANKERS_END_PHASE", player_id=human)
        assert ok, message
    assert not session.is_finished
    assert session.game.state.active_player == human


def draw(state, pid: str, card_type: CardType, n: int, where=lambda obj: True) -> list[str]:
    """``n`` cards of ``card_type`` for which ``where`` holds, in the hand: those
    already there first, then the first ones in the library, moved into the hand."""
    hand = state.zones[f"hand_{pid}"]
    library = state.zones[f"library_{pid}"].objects

    def of_type(ids):
        return [oid for oid in ids
                if card_type in state.objects[oid].characteristics.types and where(state.objects[oid])]

    picked = (of_type(hand.objects) + of_type(library))[:n]
    assert len(picked) == n, f"hand and library hold fewer than {n} {card_type.name}"
    for oid in picked:
        if oid in library:
            library.remove(oid)
            hand.objects.append(oid)
            state.objects[oid].zone = hand.type
    return picked


async def play(session, human: str, card_id: str, **fields) -> None:
    state = session.game.state
    state.clankers_compute_pool[human] = 30
    ok, message = await act(session, action_type="CLANKERS_PLAY_CARD", player_id=human,
                            card_id=card_id, **fields)
    assert ok, message
    assert card_id not in state.zones[f"hand_{human}"].objects


def clankers_state(session, viewer: str) -> dict:
    return session.get_client_state(viewer).clankers


def tap_bot_floor(state, bot: str) -> None:
    """Leave the bot no untapped unit, so nothing blocks."""
    for oid in state.zones[f"clankers_assembly_floor_{bot}"].objects:
        state.objects[oid].state.tapped = True


def power_buff(source_id: str, controller: str, target_id: str, amount: int) -> Interceptor:
    """An effect that adds ``amount`` to ``target_id``'s effective power."""

    def handler(event: Event, _state) -> InterceptorResult:
        payload = dict(event.payload, result=int(event.payload["result"]) + amount)
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=Event(type=event.type, payload=payload, source=event.source,
                                    controller=event.controller, id=event.id),
        )

    return Interceptor(
        id=f"test_buff_{target_id}",
        source=source_id,
        controller=controller,
        priority=InterceptorPriority.TRANSFORM,
        filter=lambda event, _state: (
            event.type == EventType.CLANKERS_QUERY_POWER and event.payload.get("chassis_id") == target_id
        ),
        handler=handler,
    )


async def test_attack_is_refused_outside_combat_and_after_the_first_attack(match):
    session, human, bot = match
    state = session.game.state
    await end_turn(session, human)  # the human's second turn
    first, second = draw(state, human, CardType.CLANKERS_CHASSIS, 2)
    await play(session, human, first)
    await play(session, human, second)
    assert state.clankers_current_phase == "assemble"
    hp = state.clankers_workshop_integrity[bot]

    ok, reason = await act(session, action_type="CLANKERS_DECLARE_ATTACKERS", player_id=human,
                           attacker_ids=[first])
    assert not ok and "Combat" in reason
    assert state.clankers_workshop_integrity[bot] == hp
    for chassis in (first, second):
        assert not state.objects[chassis].state.tapped
        assert not state.objects[chassis].state.damage_marked
    assert state.clankers_current_phase == "assemble"

    ok, message = await act(session, action_type="CLANKERS_END_PHASE", player_id=human)
    assert ok, message
    assert state.clankers_current_phase == "combat"
    ok, message = await act(session, action_type="CLANKERS_DECLARE_ATTACKERS", player_id=human,
                            attacker_ids=[first])
    assert ok, message
    assert state.clankers_current_phase == "reassemble"

    hp = state.clankers_workshop_integrity[bot]
    ok, reason = await act(session, action_type="CLANKERS_DECLARE_ATTACKERS", player_id=human,
                           attacker_ids=[second])
    assert not ok and "Combat" in reason
    assert not state.objects[second].state.tapped
    assert state.clankers_workshop_integrity[bot] == hp


async def test_a_solo_part_hits_for_the_power_the_board_shows(match):
    session, human, bot = match
    state = session.game.state
    await end_turn(session, human)
    (part,) = draw(state, human, CardType.CLANKERS_WEAPON, 1)
    await play(session, human, part)  # no chassis named: it lands solo
    buff = power_buff(part, human, part, 2)
    state.interceptors[buff.id] = buff
    shown = next(p for p in clankers_state(session, human)["player"]["floor"]["solo_parts"]
                 if p["id"] == part)["effective_power"]
    assert shown == compute_effective_power(state, part) >= 3

    tap_bot_floor(state, bot)
    ok, message = await act(session, action_type="CLANKERS_END_PHASE", player_id=human)
    assert ok, message
    hp = state.clankers_workshop_integrity[bot]
    ok, message = await act(session, action_type="CLANKERS_DECLARE_ATTACKERS", player_id=human,
                            attacker_ids=[part])
    assert ok, message
    assert hp - state.clankers_workshop_integrity[bot] == shown


async def test_a_card_the_pool_cannot_pay_for_is_refused_with_its_price(match):
    session, human, _bot = match
    state = session.game.state
    hand = state.zones[f"hand_{human}"].objects
    card = max(hand, key=lambda oid: state.objects[oid].card_def.compute_cost)
    cost = state.objects[card].card_def.compute_cost
    assert cost >= 2
    state.clankers_compute_pool[human] = cost - 1
    log, frames = len(session._game_log), len(session.replay_frames)

    ok, reason = await act(session, action_type="CLANKERS_PLAY_CARD", player_id=human, card_id=card)

    assert not ok
    assert reason == f"Costs {cost} compute, you have {cost - 1}"
    assert card in state.zones[f"hand_{human}"].objects
    assert state.clankers_compute_pool[human] == cost - 1
    assert len(session._game_log) == log
    assert len(session.replay_frames) == frames


async def test_the_first_turn_is_turn_1_with_4_compute(match):
    session, human, _bot = match
    view = clankers_state(session, human)
    assert view["turn_number"] == 1
    assert view["active_player"] == "me"
    assert view["player"]["compute_pool"] == 4


async def test_each_seat_gets_the_compute_its_turn_number_gives(match):
    """The human plays turns 1, 3, 5 and the bot 2, 4, 6; each opens with min(10, 3 + turn)."""
    session, human, bot = match
    # The human only passes; a deep workshop keeps the bot's attacks from ending
    # the game inside three rounds. Integrity plays no part in compute.
    session.game.state.clankers_workshop_integrity[human] = 1000
    human_turns = []
    for _ in range(3):
        view = clankers_state(session, human)
        human_turns.append((view["turn_number"], view["player"]["compute_pool"]))
        await end_turn(session, human)

    log = session.game.state.event_log
    bot_turn_numbers = [ev.payload["turn_number"] for ev in log
                        if ev.type == EventType.TURN_START and ev.payload.get("player") == bot]
    bot_pools = [ev.payload["amount"] for ev in log
                 if ev.type == EventType.CLANKERS_COMPUTE_GAIN and ev.payload.get("player_id") == bot
                 and ev.payload.get("reason") == "boot_refresh"]
    bot_turns = list(zip(bot_turn_numbers, bot_pools))

    assert human_turns == [(1, 4), (3, 6), (5, 8)]
    assert bot_turns == [(2, 5), (4, 7), (6, 9)]
    for turn, pool in human_turns + bot_turns:
        assert pool == min(10, 3 + turn)


async def test_the_board_gets_maximum_integrity_floor_costs_and_structure_kind(match):
    session, human, bot = match
    state = session.game.state
    (chassis,) = draw(state, human, CardType.CLANKERS_CHASSIS, 1)
    # The deal differs from match to match (the shuffle is keyed on the seat's
    # id), so the weapon to attach is one the chassis has room for: a 2-slot
    # weapon played onto a 1-slot chassis lands solo.
    room = state.objects[chassis].card_def.weapon_slots
    (attached,) = draw(state, human, CardType.CLANKERS_WEAPON, 1,
                       where=lambda obj: obj.card_def.weapon_slot_cost <= room)
    (solo,) = draw(state, human, CardType.CLANKERS_WEAPON, 1, where=lambda obj: obj.id != attached)
    (structure,) = draw(state, human, CardType.CLANKERS_STRUCTURE, 1)
    await play(session, human, chassis)
    await play(session, human, attached, target_chassis_id=chassis)
    await play(session, human, solo)
    await play(session, human, structure)
    assert state.objects[attached].state.attached_to == chassis

    view = clankers_state(session, human)
    for seat, pid in (("player", human), ("opponent", bot)):
        core = state.objects[state.clankers_cores[pid]].card_def
        assert view[seat]["workshop_integrity_max"] == core.workshop_integrity
    assert {view["player"]["workshop_integrity_max"], view["opponent"]["workshop_integrity_max"]} <= {22, 23, 25, 27}

    def printed(oid):
        return state.objects[oid].card_def.compute_cost

    floor = view["player"]["floor"]
    (shown_chassis,) = [c for c in floor["chassis"] if c["id"] == chassis]
    (shown_attached,) = [p for p in shown_chassis["attached_parts"] if p["id"] == attached]
    (shown_solo,) = [p for p in floor["solo_parts"] if p["id"] == solo]
    (shown_structure,) = [s for s in view["player"]["structures"] if s["id"] == structure]
    assert shown_chassis["compute_cost"] == printed(chassis)
    assert shown_attached["compute_cost"] == printed(attached)
    assert shown_solo["compute_cost"] == printed(solo)
    assert shown_structure["compute_cost"] == printed(structure)
    assert shown_structure["kind"] == "Structure"
    assert shown_attached["kind"] == shown_solo["kind"] == "Weapon"

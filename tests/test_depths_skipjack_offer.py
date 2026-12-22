"""Skipjack Drone prints "When this is sunk, you may pay {1T} to create a 1/1 Drone token."

Regression (DEP-10 step 1.1): at the wave-6 cut a sunk Skipjack Drone made a 2/1 Drone for free and
asked nothing. Now its controller owes an answer when they hold 1T: ``pay`` spends 1T and makes one
1/1 Drone at Surface; ``decline``, or a person's unanswered prompt, makes nothing; at 0T there is no
offer and no Drone.
"""
from __future__ import annotations

import asyncio
import random

from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from src.engine.depths_combat import AttackerSpec
from src.engine.types import EventType, ZoneType
from tests.test_depths_human_combat import _engine_game, _vessel

PERISCOPE, SURFACE = DepthBand.PERISCOPE, DepthBand.SURFACE


def _drones(game, seat: str) -> list[tuple]:
    """The seat's Drone tokens in play: (power, hull, band)."""
    return [(o.characteristics.power, o.characteristics.toughness, o.state.depth_band)
            for o in game.state.objects.values()
            if o.name == "Drone" and o.controller == seat and o.zone == ZoneType.BATTLEFIELD]


def _sink_skipjacks(torpedo: int, count: int = 1):
    """``count`` Skipjack Drones of seat a at Periscope, sunk by Coastal Raiders of seat b through the
    combat manager's steps, with a holding ``torpedo`` Torpedo charges."""
    game, a, b = _engine_game()
    state = game.state
    state.active_player = b
    state.players[a].tc = torpedo
    skips = [_vessel(game, a, "Skipjack Drone", PERISCOPE) for _ in range(count)]
    raiders = [_vessel(game, b, "Coastal Raider", PERISCOPE) for _ in range(count)]
    cm = game.combat_manager
    cm.reset()
    cm.declare_attackers(state, [AttackerSpec(r.id, s.id, PERISCOPE) for r, s in zip(raiders, skips)])
    cm.resolve_detection(state, a, {})
    cm.declare_interceptors(state, [])
    cm.assign_damage(state)
    return game, a, skips


def test_a_sunk_skipjack_drone_owes_its_controller_an_offer():
    game, a, (skip,) = _sink_skipjacks(3)

    assert skip.zone == ZoneType.GRAVEYARD
    d = A.decision(game)
    assert (d.seat, d.kind) == (a, A.PAY)
    listed = A.legal_actions(game, a)
    assert [(x.kind, x.card, x.disabled_reason, x.label) for x in listed] == [
        ("pay", skip.id, None, "Pay 1T: 1/1 Drone"), ("decline", skip.id, None, "Don't pay")]
    assert A.state_facts(game)["offers"] == [[a, skip.id, "{1T}", "1/1 Drone"]]
    assert _drones(game, a) == [] and game.state.players[a].tc == 3


def test_paying_spends_1t_and_makes_one_1_1_drone_at_surface():
    game, a, (skip,) = _sink_skipjacks(3)
    start = len(game.state.event_log)

    ok, message, _events = A.apply(game, A.DepthsAction("pay", a, skip.id))

    assert (ok, message) == (True, "Paid")
    assert game.state.players[a].tc == 2
    assert _drones(game, a) == [(1, 1, SURFACE)]
    assert [e.type for e in game.state.event_log[start:] if e.type == EventType.OBJECT_CREATED] == [
        EventType.OBJECT_CREATED]
    assert A.decision(game) is None and A.state_facts(game)["offers"] == []


def test_declining_makes_nothing():
    game, a, (skip,) = _sink_skipjacks(3)

    assert A.apply(game, A.DepthsAction("decline", a, skip.id))[:2] == (True, "Declined")
    assert game.state.players[a].tc == 3 and _drones(game, a) == []
    assert A.decision(game) is None


def test_with_no_torpedo_there_is_no_offer_and_no_drone():
    game, a, (skip,) = _sink_skipjacks(0)

    assert skip.zone == ZoneType.GRAVEYARD
    assert A.decision(game) is None and _drones(game, a) == []


def test_a_second_offer_cannot_be_paid_once_the_torpedo_is_spent():
    """Two Skipjacks sunk at once at 1T: two offers; the second's pay is refused with the shortfall."""
    game, a, skips = _sink_skipjacks(1, count=2)
    assert len(A.offers(game.state)) == 2

    assert A.apply(game, A.DepthsAction("pay", a, skips[0].id))[0]
    pay, decline = A.legal_actions(game, a)
    assert pay.disabled_reason is not None and decline.disabled_reason is None
    assert A.apply(game, pay)[:2] == (False, pay.disabled_reason)
    assert A.apply(game, decline)[0]
    assert _drones(game, a) == [(1, 1, SURFACE)] and game.state.players[a].tc == 0


# ---------------------------------------------------------------------------
# A person is asked through the server; the prompt's timeout pays nothing
# ---------------------------------------------------------------------------

def test_a_persons_skipjack_sunk_on_the_bots_turn_is_asked_and_the_timeout_pays_nothing(monkeypatch):
    """A live server session: the person's Skipjack Drone at Surface, the person at 1T on turn 1;
    the bot attacks it with a Coastal Raider on turn 2. The person gets one ``modal`` choice, "Don't
    pay" first; it goes unanswered, so no Drone is made and the person starts turn 3 with 2T (1T
    kept, 1T from the Dive), not 1T."""
    import src.server.modes.depths_mode as depths_mode
    from tests.play.walk import waits_on_person
    from tests.test_depths_turn_server import _end, _put, _running

    monkeypatch.setattr(depths_mode, "HUMAN_ACTION_TIMEOUT_S", 0.05)

    async def run():
        async with _running() as (session, person, bot, loop_task):
            while not waits_on_person(session, person):
                assert not loop_task.done()
                await asyncio.sleep(0.002)
            game = session.game
            state, tm = game.state, game.turn_manager
            assert state.turn_number == 1 and state.active_player == person
            skip = _put(game, person, "Skipjack Drone", ZoneType.BATTLEFIELD)
            raider = _put(game, bot, "Coastal Raider", ZoneType.BATTLEFIELD)
            for vessel in (skip, raider):
                vessel.state.depth_band, vessel.state.summoning_sickness = SURFACE, False
            state.players[person].tc, state.players[person].sc = 1, 0
            adapter = tm._ai_handler(game, bot)
            adapter.choose_attackers = lambda st, pid: [AttackerSpec(raider.id, skip.id, SURFACE)]
            asked, answer = [], tm.human_choice_handler

            async def spy(pid, gs):
                choice = gs.pending_choice
                asked.append((choice.choice_type, choice.player, [o["label"] for o in choice.options]))
                await answer(pid, gs)
            tm.human_choice_handler = spy

            assert await session.handle_action(_end(person)) == (True, "Turn ended")
            while not (waits_on_person(session, person) and state.turn_number == 3) and not session.is_finished:
                assert not loop_task.done() or session.is_finished
                await asyncio.sleep(0.002)
            return asked, skip.zone, _drones(game, person), state.players[person].tc

    asked, zone, drones, torpedo = asyncio.run(asyncio.wait_for(run(), timeout=120))

    assert zone == ZoneType.GRAVEYARD
    assert asked[0] == ("modal", asked[0][1], ["Don't pay", "Pay 1T: 1/1 Drone"])
    assert drones == [] and torpedo == 2


def test_two_persons_skipjacks_sunk_at_1t_ask_once_and_the_second_offer_is_declined_unasked():
    """Regression (the wave-6 closing; DEP-10's verifier): with two of the person's Skipjack Drones sunk in one
    volley at 1T, paying the first made the second ask a modal whose only option was "Don't pay". A choice of one
    is not asked: the second offer, which 0T cannot pay, is declined without a prompt."""
    from tests.play.walk import waits_on_person
    from tests.test_depths_turn_server import _end, _put, _running

    async def run():
        async with _running() as (session, person, bot, loop_task):
            while not waits_on_person(session, person):
                assert not loop_task.done()
                await asyncio.sleep(0.002)
            game = session.game
            state, tm = game.state, game.turn_manager
            skips = [_put(game, person, "Skipjack Drone", ZoneType.BATTLEFIELD) for _ in range(2)]
            raiders = [_put(game, bot, "Coastal Raider", ZoneType.BATTLEFIELD) for _ in range(2)]
            for vessel in skips + raiders:
                vessel.state.depth_band, vessel.state.summoning_sickness = SURFACE, False
            state.players[person].tc, state.players[person].sc = 1, 0
            adapter = tm._ai_handler(game, bot)
            adapter.choose_attackers = lambda st, pid: [AttackerSpec(r.id, s.id, SURFACE) for r, s in zip(raiders, skips)]
            asked = []

            async def pay(pid, gs):
                choice = gs.pending_choice
                asked.append([o["label"] for o in choice.options])
                choice.callback_data["handler"](choice, ["pay"], gs)
            tm.human_choice_handler = pay

            assert await session.handle_action(_end(person)) == (True, "Turn ended")
            while not (waits_on_person(session, person) and state.turn_number == 3) and not session.is_finished:
                assert not loop_task.done() or session.is_finished
                await asyncio.sleep(0.002)
            return asked, [s.zone for s in skips], _drones(game, person)

    asked, zones, drones = asyncio.run(asyncio.wait_for(run(), timeout=120))

    assert zones == [ZoneType.GRAVEYARD, ZoneType.GRAVEYARD]
    assert asked == [["Don't pay", "Pay 1T: 1/1 Drone"]]
    assert drones == [(1, 1, SURFACE)]


# ---------------------------------------------------------------------------
# A legacy game plays on: its bot pays when it can
# ---------------------------------------------------------------------------

def _legacy_carrier_game(seed: int):
    from src.ai.depths_adapter import DepthsAIAdapter
    from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
    from src.engine.game import Game

    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    game.state.rng_seed = seed
    tm = game.turn_manager
    asyncio.run(tm.setup_game(game, SUBS_STARTER_DECKS["SUBS_carrier"](), SUBS_STARTER_DECKS["SUBS_wolfpack"](),
                              make_subs_flagship("A Flagship"), make_subs_flagship("B Flagship")))
    for player in seats:
        tm.set_ai_handler(DepthsAIAdapter("medium"), player.id)
        tm.set_ai_player(player.id)
    paid = []
    real = A._answer_offer

    def spy(game_, turn, a, events, stop):
        paid.append((a.kind, game_.state.players[a.seat].tc))
        return real(game_, turn, a, events, stop)

    A._answer_offer = spy
    try:
        async def run():
            while not game.is_game_over() and game.state.turn_number < 80:
                await tm.run_turn()
        asyncio.run(run())
    finally:
        A._answer_offer = real
    return game, paid


def test_a_legacy_carrier_game_with_a_sunk_skipjack_plays_on_and_pays_when_it_can():
    random.seed(1)
    game, paid = _legacy_carrier_game(SKIPJACK_SEED)

    assert game.is_game_over()
    assert paid, "no Skipjack Drone sank with its controller holding a Torpedo"
    assert all(kind == "pay" for kind, torpedo in paid if torpedo >= 1)


SKIPJACK_SEED = 4  # seed 4 (Carrier against Wolfpack, both medium): a Skipjack sinks with its seat at 1T

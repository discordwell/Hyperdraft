"""The human seat in a Magic game, through the session: a refused move says why
and keeps priority, answering a choice keeps priority, the seat chooses its
attackers and blockers, and the board shows printed keywords (MTG-5).

Each test builds a real ``GameSession`` on an MTG ``Game`` with a person and a
bot, sets the board by hand and runs the engine's own priority loop or combat
step, answering through ``session.handle_action`` and ``session.handle_choice``
as the ``/action`` and ``/choice`` routes do.
"""

import asyncio
import contextlib

import pytest

from src.engine import Event, EventType, Game, make_creature
from src.engine.activated import register_activated_ability
from src.engine.mana import ManaType
from src.engine.turn import Phase, Step
from src.engine.types import CardType, Characteristics, ZoneType
from src.server.models import PlayerActionRequest
from src.server.session import GameSession


# ---------------------------------------------------------------------------
# Harness
# ---------------------------------------------------------------------------


def _session(phase=Phase.PRECOMBAT_MAIN, step=Step.MAIN):
    """A person (active) against a bot, in ``phase``, a turn already begun."""
    game = Game(mode="mtg")
    session = GameSession(id="seat-choices", game=game, mode="human_vs_bot")
    human = session.add_player("Human", is_ai=False)
    bot = session.add_player("Bot", is_ai=True)
    game.turn_manager.turn_order = [human, bot]
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = human, phase, step
    game.state.turn_start_timestamp = game.state.next_timestamp()
    return session, game, human, bot


def _put(game, owner, name, zone=ZoneType.BATTLEFIELD, *, power=2, toughness=2, card_def=None, keywords=None):
    """A creature (or ``card_def``) in ``zone`` that has been there since before this turn."""
    if card_def is not None:
        ch = card_def.characteristics
    else:
        ch = Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness)
        if keywords:
            ch.abilities = [{"keyword": k} for k in keywords]
    obj = game.create_object(name=name, owner_id=owner, zone=zone, characteristics=ch, card_def=card_def)
    obj.entered_zone_at = -1
    obj.state.summoning_sickness = False
    return obj


def _tapper():
    """A creature whose battlefield ability is "{T}: Draw a card."."""
    def setup(obj, state):
        register_activated_ability(
            obj, "{T}", lambda o, st, t: [Event(type=EventType.DRAW, payload={"player": o.controller, "count": 1})],
            description="{T}: Draw a card.")
        return []
    return make_creature(name="Tapper", power=1, toughness=1, mana_cost="{1}",
                         text="{T}: Draw a card.", setup_interceptors=setup)


async def _asked(session, player, task, timeout=5.0):
    """Wait until the server waits on ``player``: "action", "choice", or None
    when the engine task ended first."""
    loop = asyncio.get_running_loop()
    end = loop.time() + timeout
    while loop.time() < end:
        if task.done():
            task.result()
            return None
        f = session._pending_choice_future
        if f is not None and not f.done() and session._pending_choice_player_id == player:
            return "choice"
        f = session._pending_action_future
        if f is not None and not f.done() and session._pending_player_id == player:
            return "action"
        await asyncio.sleep(0.005)
    raise AssertionError("the engine never asked the player")


async def _stop(task):
    task.cancel()
    with contextlib.suppress(asyncio.CancelledError):
        await task


def _act(player, action_type, **fields):
    return PlayerActionRequest(action_type=action_type, player_id=player, **fields)


async def _priority_loop(session, game, human):
    task = asyncio.ensure_future(game.priority_system.run_priority_loop())
    assert await _asked(session, human, task) == "action"
    return task


def _still_theirs(game, player):
    ps = game.priority_system
    return ps.priority_player == player and player not in ps.passed_players


# ---------------------------------------------------------------------------
# A refused move says why and keeps priority
# ---------------------------------------------------------------------------


def test_a_hand_cards_battlefield_ability_is_refused_and_priority_stays():
    """A crafted ``activated:0`` for a card in the hand whose only ability
    works on the battlefield (MTG-3's case) is refused with a reason."""
    async def run():
        session, game, human, bot = _session()
        card = _put(game, human, "Tapper", ZoneType.HAND, card_def=_tapper())
        _tapper().setup_interceptors(card, game.state)
        task = await _priority_loop(session, game, human)
        answer = await session.handle_action(
            _act(human, "ACTIVATE_ABILITY", source_id=card.id, ability_id="activated:0"))
        assert answer == (False, "Tapper's ability can't be activated now")
        assert await _asked(session, human, task) == "action"
        assert _still_theirs(game, human)
        assert not card.state.tapped and not game.stack.items
        await _stop(task)
    asyncio.run(run())


def test_a_cast_the_engine_cannot_carry_out_is_refused_and_priority_stays():
    """Shock with no mana to pay for it is not cast, and the caster still has
    priority (at the base the failed cast passed it)."""
    from src.cards.foundations import SHOCK

    async def run():
        session, game, human, bot = _session()
        shock = _put(game, human, "Shock", ZoneType.HAND, card_def=SHOCK)
        task = await _priority_loop(session, game, human)
        answer = await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id))
        assert answer == (False, "Shock can't be cast now")
        assert await _asked(session, human, task) == "action"
        assert _still_theirs(game, human)
        assert shock.zone == ZoneType.HAND
        await _stop(task)
    asyncio.run(run())


def test_an_offered_move_that_changes_nothing_is_refused_and_priority_stays():
    """A legal cast whose handler does nothing answers "nothing happened"."""
    from src.cards.foundations import SHOCK
    from src.engine.priority import ActionType

    async def run():
        session, game, human, bot = _session()
        shock = _put(game, human, "Shock", ZoneType.HAND, card_def=SHOCK)
        game.mana_system.produce_mana(human, ManaType.RED, 1)

        async def does_nothing(action):
            return []
        game.priority_system._action_handlers[ActionType.CAST_SPELL] = does_nothing
        task = await _priority_loop(session, game, human)
        answer = await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id))
        assert answer == (False, "Shock: nothing happened")
        assert await _asked(session, human, task) == "action"
        assert _still_theirs(game, human)
        await _stop(task)
    asyncio.run(run())


@pytest.mark.parametrize("action_type", ["NOT_A_TYPE", "CATS_KNOCK_OVER"])
def test_an_action_type_the_server_does_not_route_is_refused(action_type):
    async def run():
        session, game, human, bot = _session()
        task = await _priority_loop(session, game, human)
        request = PlayerActionRequest.model_construct(
            action_type=action_type, player_id=human, targets=[], x_value=0)
        answer = await session.handle_action(request)
        assert answer == (False, "Unknown action")
        assert await _asked(session, human, task) == "action"
        assert _still_theirs(game, human)
        await _stop(task)
    asyncio.run(run())


def test_a_move_carried_out_answers_ok():
    async def run():
        session, game, human, bot = _session()
        forest = game.create_object(
            name="Forest", owner_id=human, zone=ZoneType.HAND,
            characteristics=Characteristics(types={CardType.LAND}, subtypes={"Forest"}))
        task = await _priority_loop(session, game, human)
        answer = await session.handle_action(_act(human, "PLAY_LAND", card_id=forest.id))
        assert answer == (True, "")
        assert forest.zone == ZoneType.BATTLEFIELD
        await _stop(task)
    asyncio.run(run())


def _shock_on_main():
    from src.cards.foundations import SHOCK

    session, game, human, bot = _session()
    shock = _put(game, human, "Shock", ZoneType.HAND, card_def=SHOCK)
    game.mana_system.produce_mana(human, ManaType.RED, 1)
    return session, game, human, bot, shock


def test_answering_a_casts_target_keeps_priority():
    """After the caster picks Shock's target, the caster gets priority with
    Shock on the stack (CR 117.3c); the bot is not asked first."""
    async def run():
        session, game, human, bot, shock = _shock_on_main()
        bot_asked = []
        real_ai = game.priority_system.get_ai_action

        def spy(pid, state, legal):
            bot_asked.append(len(game.stack.items))
            return real_ai(pid, state, legal)
        game.priority_system.get_ai_action = spy

        task = await _priority_loop(session, game, human)
        ok, _ = await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id))
        assert ok
        assert await _asked(session, human, task) == "choice"
        choice = game.get_pending_choice()
        assert choice.choice_type == "target"
        ok, message, _events = await session.handle_choice(choice.id, human, [bot])
        assert ok, message
        assert await _asked(session, human, task) == "action"
        assert bot_asked == [], "the bot got priority before the caster"
        assert _still_theirs(game, human)
        assert len(game.stack.items) == 1 and shock.zone == ZoneType.STACK
        await _stop(task)
    asyncio.run(run())


def test_an_action_while_a_choice_is_open_names_the_choice():
    async def run():
        session, game, human, bot, shock = _shock_on_main()
        task = await _priority_loop(session, game, human)
        await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id))
        assert await _asked(session, human, task) == "choice"
        prompt = game.get_pending_choice().prompt
        assert await session.handle_action(_act(human, "PASS")) == (False, f"Choose first: {prompt}")
        await _stop(task)
    asyncio.run(run())


def test_combat_declarations_through_action_point_to_the_choice():
    async def run():
        session, game, human, bot = _session()
        task = await _priority_loop(session, game, human)
        for action_type in ("DECLARE_ATTACKERS", "DECLARE_BLOCKERS"):
            answer = await session.handle_action(_act(human, action_type))
            assert answer == (False, "Choose attackers and blockers when the game asks for them")
        assert _still_theirs(game, human)
        await _stop(task)
    asyncio.run(run())

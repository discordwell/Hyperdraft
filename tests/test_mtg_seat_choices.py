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


# ---------------------------------------------------------------------------
# The human seat declares attacks and blocks
# ---------------------------------------------------------------------------


async def _drive(session, human, task, on_choice):
    """Run ``task`` to its end: pass every priority the person gets, and
    answer each pending choice with ``on_choice(choice)`` (a list of option ids)."""
    while True:
        asked = await _asked(session, human, task)
        if asked is None:
            return
        if asked == "choice":
            choice = session.game.get_pending_choice()
            ok, message, _ = await session.handle_choice(choice.id, human, on_choice(choice))
            assert ok, message
        else:
            ok, message = await session.handle_action(_act(human, "PASS"))
            assert ok, message


def _ids(choice, pairs):
    """The option ids of ``choice`` for (first id, second id) pairs."""
    want = {f"{a}>{b}" for a, b in pairs}
    found = [o["id"] for o in choice.options if o["id"] in want]
    assert len(found) == len(want), (want, [o["id"] for o in choice.options])
    return found


def _bot_attacks_with(session, bot, human, attacker):
    """The bot's attack: ``attacker`` at the person (a seam on the bot only)."""
    from src.engine import AttackDeclaration

    engine = session._get_or_create_ai_engine(bot)
    engine.get_attack_declarations = lambda pid, state, legal: [AttackDeclaration(attacker.id, human)]


def test_the_person_declares_two_of_three_attackers():
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        claw = _put(game, human, "Hired Claw", power=1, toughness=2)
        watcher = _put(game, human, "Watcher", power=2, toughness=2, keywords=["vigilance"])
        stay = _put(game, human, "Stay Home", power=3, toughness=3)
        seen = []

        def answer(choice):
            seen.append(choice)
            return _ids(choice, [(claw.id, bot), (watcher.id, bot)])
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        await _drive(session, human, task, answer)

        assert seen[0].choice_type == "declare_attackers"
        assert seen[0].min_choices == 0 and seen[0].max_choices == 3
        assert sorted(o["label"] for o in seen[0].options) == [
            "Hired Claw → Bot", "Stay Home → Bot", "Watcher → Bot"]
        attackers = game.combat_manager.combat_state.attackers
        assert sorted(d.attacker_id for d in attackers) == sorted([claw.id, watcher.id])
        assert claw.state.tapped and not watcher.state.tapped and not stay.state.tapped
        assert game.state.players[bot].life == 20 - 1 - 2
    asyncio.run(run())


def test_the_persons_block_is_the_one_combat_uses():
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        game.turn_manager.turn_state.active_player_id = bot
        brute = _put(game, bot, "Brute", power=3, toughness=3)
        first = _put(game, human, "First Guard", power=1, toughness=1)
        second = _put(game, human, "Second Guard", power=2, toughness=4)
        _bot_attacks_with(session, bot, human, brute)
        seen = []

        def answer(choice):
            seen.append(choice)
            return _ids(choice, [(second.id, brute.id)])
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        await _drive(session, human, task, answer)

        assert [c.choice_type for c in seen] == ["declare_blockers"]
        assert sorted(o["label"] for o in seen[0].options) == [
            "First Guard blocks Brute", "Second Guard blocks Brute"]
        blocks = game.combat_manager.combat_state.blockers
        assert [(d.blocker_id, d.blocking_attacker_id) for d in blocks] == [(second.id, brute.id)]
        assert second.state.damage == 3 and brute.state.damage == 2 and first.state.damage == 0
        assert game.state.players[human].life == 20
    asyncio.run(run())


def test_a_ground_creature_is_offered_no_block_of_a_flyer_and_an_answer_naming_one_is_refused():
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        game.turn_manager.turn_state.active_player_id = bot
        bird = _put(game, bot, "Storm Bird", power=2, toughness=2, keywords=["flying"])
        brute = _put(game, bot, "Brute", power=3, toughness=3)
        bear = _put(game, human, "Ground Bear", power=2, toughness=2)
        from src.engine import AttackDeclaration
        engine = session._get_or_create_ai_engine(bot)
        engine.get_attack_declarations = lambda pid, state, legal: [
            AttackDeclaration(bird.id, human), AttackDeclaration(brute.id, human)]
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        while await _asked(session, human, task) == "action":
            assert (await session.handle_action(_act(human, "PASS")))[0]
        choice = game.get_pending_choice()
        assert choice.choice_type == "declare_blockers"
        assert [o["label"] for o in choice.options] == ["Ground Bear blocks Brute"]
        assert choice.max_choices == 1
        ok, message, _ = await session.handle_choice(choice.id, human, [f"{bear.id}>{bird.id}"])
        assert (ok, message) == (False, f"Invalid choice: {bear.id}>{bird.id}")
        assert game.get_pending_choice() is choice
        assert await _asked(session, human, task) == "choice"
        await _drive(session, human, task, lambda c: [])
        assert game.combat_manager.combat_state.blockers == []
        assert game.state.players[human].life == 20 - 2 - 3
    asyncio.run(run())


def test_with_no_block_to_offer_the_person_is_not_asked():
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        game.turn_manager.turn_state.active_player_id = bot
        bird = _put(game, bot, "Storm Bird", power=2, toughness=2, keywords=["flying"])
        _put(game, human, "Ground Bear", power=2, toughness=2)
        _bot_attacks_with(session, bot, human, bird)
        seen = []

        def answer(choice):
            seen.append(choice)
            return []
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        await _drive(session, human, task, answer)

        assert seen == []
        assert game.combat_manager.combat_state.blockers == []
        assert game.state.players[human].life == 18
    asyncio.run(run())


def test_the_bot_keeps_its_2_2_home_against_an_untapped_4_4():
    """The medium bot declares through AIEngine, not "attack with everything"."""
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        game.turn_manager.turn_state.active_player_id = bot
        bear = _put(game, bot, "Bot Bear", power=2, toughness=2)
        _put(game, human, "Big Wall", power=4, toughness=4)
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        await _drive(session, human, task, lambda c: [])
        assert game.combat_manager.combat_state.attackers == []
        assert not bear.state.tapped
    asyncio.run(run())


def test_a_person_who_never_answers_the_attack_choice_ends_with_finish_match():
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        _put(game, human, "Idle Bear")
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        assert await _asked(session, human, task) == "choice"
        session.finish_match()
        with pytest.raises(asyncio.CancelledError):
            await asyncio.wait_for(task, timeout=2.0)
        assert session.is_finished
    asyncio.run(run())


# ---------------------------------------------------------------------------
# The board shows printed keywords
# ---------------------------------------------------------------------------


def test_a_creature_that_prints_flying_is_sent_with_flying():
    """Quantum Riddler (served in azorius_simulacrum_netdeck) prints Flying in
    its rules text only; Llanowar Elves prints no keyword."""
    from src.cards import ALL_CARDS

    session, game, human, bot = _session()
    riddler = _put(game, human, "Quantum Riddler", card_def=ALL_CARDS["Quantum Riddler"])
    elves = _put(game, human, "Llanowar Elves", card_def=ALL_CARDS["Llanowar Elves"])
    in_hand = _put(game, human, "Quantum Riddler", ZoneType.HAND, card_def=ALL_CARDS["Quantum Riddler"])
    assert not ALL_CARDS["Quantum Riddler"].characteristics.keywords

    view = session.get_client_state(human)
    sent = {c.id: c.keywords for c in view.battlefield}
    assert sent[riddler.id] == ["flying"]
    assert sent[elves.id] == []
    assert [c.keywords for c in view.hand if c.id == in_hand.id] == [["flying"]]


def test_two_word_keywords_are_sent_with_a_space():
    session, game, human, bot = _session()
    knight = _put(game, human, "Knight", keywords=["first_strike", "vigilance"])
    view = session.get_client_state(human)
    assert [c.keywords for c in view.battlefield if c.id == knight.id] == [["first strike", "vigilance"]]

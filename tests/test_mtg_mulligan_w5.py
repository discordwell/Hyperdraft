"""A Magic player's own mulligan (MTG-9, wave 5).

Before turn 1 a person is asked to keep or mulligan (a ``mulligan`` choice),
and after N mulligans picks the N cards that go to the bottom (a
``mulligan_bottom`` choice), through the session's pending choice as the
``/choice`` route answers it. A bot seat is asked nothing. The engine's London
mulligan awaits a handler that answers with a coroutine.
"""
import asyncio
import contextlib
import random

import pytest
from fastapi import BackgroundTasks

from src.engine import Game
from src.server.models import CreateMatchRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261214


async def _match(seed):
    """A person against a bot, as /match/create makes one, with the game's RNG seeded."""
    original = session_manager.create_session

    async def seeded(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = seed
        return made

    random.seed(seed)
    session_manager.create_session = seeded
    try:
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="mtg", player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
    finally:
        session_manager.create_session = original
    return session_manager.get_session(response.match_id), response.player_id, response.opponent_id


async def _asked(session, player, task, timeout=10.0):
    """The pending choice the server waits on ``player`` for, "action", or None once ``task`` ended."""
    loop = asyncio.get_running_loop()
    end = loop.time() + timeout
    while loop.time() < end:
        if task.done():
            task.result()
            return None
        f = session._pending_choice_future
        if f is not None and not f.done() and session._pending_choice_player_id == player:
            return session.game.get_pending_choice()
        f = session._pending_action_future
        if f is not None and not f.done() and session._pending_player_id == player:
            return "action"
        await asyncio.sleep(0.005)
    raise AssertionError("the server never asked the player")


def _ids(cards):
    return [c.id for c in cards]


def test_a_person_keeps_or_mulligans_and_picks_the_card_that_goes_to_the_bottom():
    async def run():
        session, human, bot = await _match(SEED)
        game = session.game
        made = []
        real = game.create_choice

        def spy(*args, **kwargs):
            made.append((kwargs["player_id"], kwargs["choice_type"], game.state.turn_number))
            return real(*args, **kwargs)

        game.create_choice = spy

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        task = asyncio.ensure_future(play())
        try:
            first = await _asked(session, human, task)
            assert first.choice_type == "mulligan" and game.state.turn_number == 0
            assert [(o["id"], o["label"]) for o in first.options] == [("keep", "Keep 7"), ("mulligan", "Mulligan to 6")]
            assert (first.min_choices, first.max_choices) == (1, 1)
            assert len(game.get_hand(human)) == 7
            sent = session.get_client_state(human)
            assert sent.pending_choice is not None and sent.pending_choice.id == first.id

            ok, message, _ = await session.handle_choice(first.id, human, ["mulligan"])
            assert ok, message
            second = await _asked(session, human, task)
            assert second.choice_type == "mulligan"
            assert [o["label"] for o in second.options] == ["Keep 6", "Mulligan to 5"]
            hand = _ids(game.get_hand(human))
            assert len(hand) == 7 and len(game.state.zones[f"library_{human}"].objects) == 60 - 7

            ok, message, _ = await session.handle_choice(second.id, human, ["keep"])
            assert ok, message
            bottom = await _asked(session, human, task)
            assert bottom.choice_type == "mulligan_bottom"
            assert (bottom.min_choices, bottom.max_choices) == (1, 1)
            assert [o["id"] for o in bottom.options] == hand
            assert [o["label"] for o in bottom.options] == [game.state.objects[i].name for i in hand]

            ok, message, _ = await session.handle_choice(bottom.id, human, [hand[0], hand[1]])
            assert (ok, message) == (False, "Cannot choose more than 1 option(s)")
            assert game.get_pending_choice() is bottom and _ids(game.get_hand(human)) == hand

            ok, message, _ = await session.handle_choice(bottom.id, human, [hand[3]])
            assert ok, message
            assert await _asked(session, human, task) == "action"
            assert game.state.zones[f"library_{human}"].objects[-1] == hand[3]
            assert _ids(game.get_hand(human))[:6] == [i for i in hand if i != hand[3]]
            opening = [c for c in game.get_hand(human) if c.id in hand]
            assert len(opening) == 6
            assert [(p, kind) for p, kind, turn in made if turn == 0] == [
                (human, "mulligan"), (human, "mulligan"), (human, "mulligan_bottom")]
        finally:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
            await session_manager.remove_session(session.id)
    asyncio.run(run())


def test_the_bot_seat_is_asked_nothing_and_keeps_by_its_land_count_rule():
    async def run():
        session, human, bot = await _match(SEED)
        game = session.game
        rule = []
        real = session._get_mulligan_decision

        def spy(player_id, hand, count):
            result = real(player_id, hand, count)
            if player_id == bot:
                rule.append(result)
            return result

        game.set_mulligan_handler(spy)
        made = []
        real_choice = game.create_choice

        def choice_spy(*args, **kwargs):
            made.append((kwargs["player_id"], game.state.turn_number))
            return real_choice(*args, **kwargs)

        game.create_choice = choice_spy

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        task = asyncio.ensure_future(play())
        try:
            choice = await _asked(session, human, task)
            ok, message, _ = await session.handle_choice(choice.id, human, ["keep"])
            assert ok, message
            assert await _asked(session, human, task) == "action"
            assert rule and all(isinstance(r, bool) for r in rule) and rule[-1] is True
            assert [p for p, turn in made if turn == 0] == [human]
        finally:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
            await session_manager.remove_session(session.id)
    asyncio.run(run())


def _deck_game():
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck
    from src.decks.served import ALL_DECKS

    game = Game(mode="mtg")
    a = game.add_player("A")
    game.add_player("B")
    for card in load_deck(ALL_CARDS, ALL_DECKS["mono_red_netdeck"]):
        game.add_card_to_library(a.id, card)
    game.state.rng_seed = SEED
    return game, a


def test_the_engine_awaits_a_mulligan_handler_that_answers_with_a_coroutine():
    """At the base a coroutine was read as a keep (it is truthy), so no one could mulligan."""
    game, a = _deck_game()
    answers = iter([False, True])
    hands = []

    async def decide(pid, hand, count):
        hands.append((count, len(hand)))
        return next(answers)

    async def bottom(pid, count):
        return [game.get_hand(pid)[-1].id]

    game.set_mulligan_handler(decide)
    game.get_mulligan_bottom = bottom
    asyncio.run(game._resolve_mulligans(a.id))

    library = game.state.zones[f"library_{a.id}"].objects
    assert hands == [(0, 7), (1, 7)]
    assert len(game.get_hand(a.id)) == 6 and len(library) == 54
    assert game.state.objects[library[-1]].zone.name == "LIBRARY"


def test_with_no_bottom_handler_the_default_pick_goes_to_the_bottom():
    """A guard (it passes at the base too): a harness that sets only a plain keep handler plays as
    before, and one card of the kept hand goes to the bottom."""
    game, a = _deck_game()
    answers = iter([False, True])
    kept = []

    def decide(pid, hand, count):
        keep = next(answers)
        if keep:
            kept.extend(c.id for c in hand)
        return keep

    game.set_mulligan_handler(decide)
    asyncio.run(game._resolve_mulligans(a.id))

    library = game.state.zones[f"library_{a.id}"].objects
    hand = _ids(game.get_hand(a.id))
    assert len(kept) == 7 and len(hand) == 6 and len(library) == 54
    assert library[-1] in kept and set(hand) == set(kept) - {library[-1]}


def test_a_bottom_card_that_is_not_in_the_hand_is_refused_and_nothing_moves():
    game, a = _deck_game()
    game._mulligan_deal(a.id)
    hand = _ids(game.get_hand(a.id))
    library = game.state.zones[f"library_{a.id}"].objects
    stranger = library[0]
    with pytest.raises(ValueError):
        game._put_hand_cards_on_bottom(a.id, [hand[0], stranger])
    with pytest.raises(ValueError):
        game._put_hand_cards_on_bottom(a.id, [hand[0], hand[0]])
    assert _ids(game.get_hand(a.id)) == hand and library[0] == stranger

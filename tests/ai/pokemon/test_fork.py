"""The core's fork on Pokémon (PLAN §1.3): coherent, independent of the original, cut from a live server session and
played on through the port to its end, its round trip recorded at turns 4, 8 and 12 and read through
``tests.time_bounds`` at turn 8; and the cards beneath an evolved Pokémon stay beneath it in the fork (PKM-5)."""
from __future__ import annotations

import asyncio
import contextlib
import random

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import closure_census, fork
from src.ai.pokemon import registry as R
from src.ai.pokemon.port import PORT, every_seat_decides, in_play
from src.engine.pokemon_stack import cards_beneath
from src.engine.types import ZoneType
from tests.ai.core.test_fork import reachable
from tests.ai.pokemon.seeded import digest
from tests.time_bounds import FORK_LIMIT_MS, assert_fork_is_cheap, fork_cost

TIMED_TURNS = (4, 8, 12)


def legacy_match(seed: int) -> R.Match:
    """The served Hard on both seats: it evolves, so its games hold stacks."""
    return R.build_match(seed, "fire", "water", R.Legacy("hard", seed), R.Legacy("hard", seed + 1))


def play_to(match: R.Match, turn: int) -> None:
    while (d := PORT.decision(match.game)) is not None and not (match.game.state.turn_number >= turn and d.kind == "main"):
        R.step(match)
    assert PORT.decision(match.game) is not None, f"the game ended before turn {turn}"


@pytest.fixture(scope="module")
def played():
    """A seeded legacy game, the fork's round trip measured at turns 4, 8 and 12 and the turn-8 position kept."""
    match = legacy_match(8)
    times, at_8 = {}, None
    for turn in TIMED_TURNS:
        play_to(match, turn)
        times[turn] = fork_cost(match.game, n=15)
        if turn == 8:
            at_8 = fork(match.game)
    return times, at_8


def test_closures_point_only_into_the_fork(played):
    _times, at_8 = played
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0, (to_original, to_copy)
    assert to_copy > 0
    originals = {id(o) for o in (at_8, at_8.state, at_8.turn_manager, at_8.turn_manager.pkm_turn_state,
                                 *at_8.state.objects.values())}
    assert not originals & reachable(copy).keys()


def test_stepping_a_fork_two_turns_through_the_port_leaves_the_original(played):
    g = fork(played[1])
    before = digest(g)
    copy = fork(g)
    assert digest(copy) == before
    bots = {pid: RandomLegal(pid, random.Random(7)) for pid in copy.state.players}
    start = copy.state.turn_number
    while (d := PORT.decision(copy)) is not None and copy.state.turn_number < start + 2:
        assert PORT.apply(copy, bots[d.seat].decide(copy, d, PORT)).ok
    assert copy.state.turn_number >= start + 2 or PORT.decision(copy) is None
    assert digest(copy) != before
    assert digest(g) == before


def test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8(played):
    times, _at_8 = played
    print("\nPokémon fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference machine:",
          {t: tuple(round(x, 2) for x in cost) for t, cost in times.items()})
    assert sorted(times) == list(TIMED_TURNS)
    assert times[8].fork_reference_ms <= FORK_LIMIT_MS, times[8]


def test_the_fork_is_cheap_at_turn_8(played):
    """PLAN §5: at turn 8 a fork is no slower than a deep copy of the same game and costs at most 15 ms of CPU on
    the reference machine."""
    times, _at_8 = played
    assert_fork_is_cheap(times[8])


def _stacks(game) -> list[tuple[str, list[str]]]:
    return [(p.name, [b.name for b in cards_beneath(game.state, p)])
            for pid in game.state.players for p in in_play(game, pid) if cards_beneath(game.state, p)]


def test_a_fork_keeps_the_cards_beneath_each_evolved_pokemon_and_a_knockout_moves_the_fork_s_stack_alone():
    """Regression test (PKM-5): the cards beneath a Pokémon are in no zone list, reached by ``evolved_from_id``.
    A fork keeps each one beneath its Pokémon, by name and link, and the port's facts name them; the fork's evolved
    Pokémon knocked out puts its whole stack in the fork's discard pile and nowhere in the original's."""
    for seed in range(8, 20):
        match = legacy_match(seed)
        while (d := PORT.decision(match.game)) is not None and not (_stacks(match.game) and d.kind == "main"):
            R.step(match)
        if d is not None:
            break
    else:
        pytest.fail("no seeded legacy game evolved a Pokémon")
    game = match.game
    copy = fork(game)
    assert _stacks(copy) == _stacks(game)
    in_lists = {oid for zone in copy.state.zones.values() for oid in zone.objects}
    for pid in copy.state.players:
        for pokemon, original, facts in zip(in_play(copy, pid), in_play(game, pid), PORT.facts(copy)["pokemon"][pid]):
            beneath = cards_beneath(copy.state, pokemon)
            assert facts["name"] == pokemon.name
            assert facts["beneath"] == [card.name for card in beneath] == [c.name for c in cards_beneath(game.state, original)]
            for card in beneath:
                assert card.zone == ZoneType.BATTLEFIELD and card.id not in in_lists
                assert card is copy.state.objects[card.id] and card is not game.state.objects[card.id]

    evolved = next(p for pid in copy.state.players for p in in_play(copy, pid) if cards_beneath(copy.state, p))
    owner, names = evolved.owner, [evolved.name, *(c.name for c in cards_beneath(copy.state, evolved))]
    before = digest(game)
    discard_before = [game.state.objects[i].name for i in game.state.zones[f"graveyard_{owner}"].objects]
    evolved.state.damage_counters = evolved.card_def.hp // 10
    with every_seat_decides(copy):
        copy.combat_manager.check_knockouts()
    discard = [copy.state.objects[i].name for i in copy.state.zones[f"graveyard_{owner}"].objects]
    assert discard[:len(discard_before)] == discard_before and discard[-len(names):] == names
    assert digest(game) == before
    assert [game.state.objects[i].name for i in game.state.zones[f"graveyard_{owner}"].objects] == discard_before


def test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session_and_plays_on_to_its_end():
    """The server's ``PokemonSeatBots`` lives in ``src.server``, which the fork cuts, so the fork's bot seat has no
    handler. Through the port its choices are its decisions, answered by the port's caller (PKM-3)."""
    import cloudpickle

    from src.server.session import GameSession, session_manager
    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    async def run():
        session, human, bot = await new_match("pokemon")

        async def loop():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(loop())
        try:
            await wait_for_human_turn(session, human, loop_task)
            game = session.game
            pending = session._pending_action_future
            d = PORT.decision(game)
            assert (d.seat, d.kind) == (human, "main")
            tm = game.turn_manager
            assert tm.pokemon_ai_handler is not None and tm.human_action_handler is not None
            with pytest.raises(TypeError, match="pickle"):
                cloudpickle.dumps(game)

            copy = fork(game)

            held = reachable(copy).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            handlers = [copy.turn_manager.pokemon_ai_handler, copy.turn_manager.human_action_handler,
                        copy.turn_manager.human_choice_handler]
            assert handlers == [None] * 3 and bot in copy.turn_manager.ai_players
            assert PORT.decision(copy) == d and digest(copy) == digest(game)

            bots = {pid: RandomLegal(pid, random.Random(5)) for pid in copy.state.players}
            decided = {pid: [] for pid in copy.state.players}
            while (step := PORT.decision(copy)) is not None:
                decided[step.seat].append(step.kind)
                assert PORT.apply(copy, bots[step.seat].decide(copy, step, PORT)).ok
                assert len(decided[human]) + len(decided[bot]) < 5000
            assert PORT.outcome(copy) is not None
            assert "choice" in decided[bot], decided[bot]
            assert session.game is game and session._pending_action_future is pending and not pending.done()
            assert PORT.decision(game) == d
        finally:
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
            await session_manager.remove_session(session.id)

    asyncio.run(run())

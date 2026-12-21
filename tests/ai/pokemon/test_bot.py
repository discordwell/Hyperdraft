"""Pokémon's planner bot: one view, one choice; a game with it on both seats plays to its end through
``bench.play_port``; Regular and Hard differ only in their budget; and the legacy bot's faults are gone by
construction: it sends no refused action and retreats only to a Pokémon on its Bench (PKM-3)."""
from __future__ import annotations

import pytest

from src.ai.core import bench
from src.ai.core.bench import Meter
from src.ai.core.fork import fork
from src.ai.core.seeds import bot_rng
from src.ai.pokemon import registry as R
from src.ai.pokemon.bot import BUDGETS, Bot
from src.ai.pokemon.port import PORT
from tests.ai.pokemon.puzzle_setup import build, load_positions
from tests.ai.pokemon.seeded import digest, new_game, step
from tests.ai.pokemon.test_redeal import _swap


def _same_view_pairs(game, seat):
    """Fork pairs of ``game`` that ``seat`` cannot tell apart: the other hand differs, then its own Prizes."""
    other = next(pid for pid in game.state.players if pid != seat)
    for differ in ((f"hand_{other}", f"library_{other}"), (f"prize_cards_{seat}", f"library_{seat}")):
        b = fork(game)
        _swap(b, *differ)
        assert digest(b) != digest(game) and PORT.view(b, seat) == PORT.view(game, seat)
        yield b


@pytest.mark.parametrize("tier", ["hard", "regular"])
def test_two_true_states_with_one_view_get_one_main_action(tier):
    game, bots = new_game(4)
    for _ in range(30):
        step(game, bots)
    while PORT.decision(game).kind != "main":
        step(game, bots)
    seat = PORT.decision(game).seat
    for twin in _same_view_pairs(game, seat):
        for seed in range(3):
            chosen = [Bot(seat, tier, bot_rng(seed)).decide(g, PORT.decision(g), PORT) for g in (game, twin)]
            assert chosen[0] == chosen[1], (seed, chosen)


def test_two_true_states_with_one_view_get_one_choice():
    [position] = [p for p in load_positions() if p["id"] == "pokemon-promote-one-prize"]
    built = build(position)
    seat = built.seat
    assert PORT.decision(built.game).kind == "choice"
    for twin in _same_view_pairs(built.game, seat):
        for seed in range(3):
            chosen = [Bot(seat, "hard", bot_rng(seed)).decide(g, PORT.decision(g), PORT) for g in (built.game, twin)]
            assert chosen[0] == chosen[1], (seed, chosen)


def test_a_game_with_the_bot_on_both_seats_plays_to_its_end_through_play_port():
    match = R.build_match(9, "water", "fire", R.BOTS["hard"](1, "water"), R.BOTS["regular"](2, "fire"))
    played = bench.play_port(match.game, PORT, match.bots, R.CAPS, Meter(["a", "b"], {"a": [], "b": []}))
    outcome = PORT.outcome(match.game)
    assert outcome is not None and played.cause == outcome.cause in ("prizes", "no_pokemon", "deck_out")


def test_regular_and_hard_differ_only_in_their_budget():
    regular, hard = Bot("p", "regular", bot_rng(1)).planner, Bot("p", "hard", bot_rng(1)).planner
    assert (regular.budget, hard.budget) == (BUDGETS["regular"], BUDGETS["hard"])
    assert regular.budget != hard.budget
    same = ("seat", "evaluate", "threat", "prior", "solvers", "turn", "clock")
    assert [getattr(regular, k) for k in same] == [getattr(hard, k) for k in same]


@pytest.mark.slow
def test_over_20_games_against_legacy_hard_sends_no_refused_action_and_retreats_to_its_bench_only(monkeypatch):
    """Regression (PKM-3): the legacy bot asked 16 times in 20 seeded games of its own to retreat to a Pokémon no
    longer on its Bench and sent a refused move again 27 times in one turn (PKM-8's step 0 probe). The bench counts
    a refused action as an error (``RefusedAction``)."""
    real_apply, real_build = PORT.apply, R.build_match
    seats, games, retreats, stale = set(), set(), [], []

    def build(seed, deck_a, deck_b, bot_a, bot_b):
        match = real_build(seed, deck_a, deck_b, bot_a, bot_b)
        seats.update(pid for pid, bot in match.bots.items() if isinstance(bot, Bot))
        games.add(id(match.game))
        return match

    def apply(self, game, action):
        """The true game's moves only: the bot's search applies its own on forks."""
        if id(game) in games and action.kind == "retreat" and PORT.decision(game).seat in seats:
            retreats.append(action)
            if action.targets[0] not in game.state.zones[f"bench_{PORT.decision(game).seat}"].objects:
                stale.append(action)
        return real_apply(game, action)

    monkeypatch.setattr(R, "build_match", build)
    monkeypatch.setattr(type(PORT), "apply", apply)
    out = bench.run(R, "hard", "legacy", 10, run_seed=7)
    errors = [g["error"] for g in out["games"] if g["error"]]
    print(f"\n20 games: Hard {out['outcomes']}, its retreats {len(retreats)}, to a Pokémon off its Bench {len(stale)}")
    assert len(out["games"]) == 20 and not errors, errors[:1]
    assert stale == []

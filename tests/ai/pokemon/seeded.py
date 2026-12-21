"""Seeded Pokémon games for the port's tests: dealt by the registry, played by random-legal bots through the port."""
from __future__ import annotations

from src.ai.core.fork import state_digest
from src.ai.pokemon import registry as R
from src.ai.pokemon.port import PORT


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def new_game(seed: int, decks: tuple[str, str] = ("fire", "water")):
    """A served deal of ``seed`` with a random-legal bot on each seat: ``(game, bots by seat)``."""
    random_bot = R.BOTS["random"]
    match = R.build_match(seed, *decks, random_bot(seed, ""), random_bot(seed + 1, ""))
    return match.game, match.bots


def step(game, bots) -> None:
    d = PORT.decision(game)
    action = bots[d.seat].decide(game, d, PORT)
    result = PORT.apply(game, action)
    assert result.ok, (action, result)


def play_to(game, bots, turn: int) -> None:
    """Random-legal play until the first ``main`` decision of game turn ``turn``."""
    while (d := PORT.decision(game)) is not None and not (game.state.turn_number >= turn and d.kind == "main"):
        step(game, bots)
    assert PORT.decision(game) is not None, f"the game ended before turn {turn}"

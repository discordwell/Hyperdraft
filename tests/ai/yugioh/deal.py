"""Seeded Yu-Gi-Oh! games for the rules-path tests: two seats, A and B, dealt by the turn manager's
``setup_game`` from ``state.rng_seed``, as the server deals a match."""
from __future__ import annotations

import asyncio

from src.cards.yugioh.decks import YGO_DECKS
from src.engine.game import Game

DECKS = tuple(YGO_DECKS)


def deal(seed: int, deck_a: str = "goat_control", deck_b: str = "dragon_beatdown") -> Game:
    """A game dealt with ``state.rng_seed = seed``: libraries shuffled, five cards each, the first player
    chosen. No turn has begun; ``yugioh_legal_actions.start`` begins the first."""
    game = Game(mode="yugioh")
    for name, key in (("A", deck_a), ("B", deck_b)):
        player = game.add_player(name)
        game.setup_yugioh_player(player, YGO_DECKS[key].main, YGO_DECKS[key].extra)
    game.state.rng_seed = seed
    asyncio.run(game.turn_manager.setup_game())
    return game


def pairing(i: int) -> tuple[str, str]:
    """The ``i``-th ordered pairing of the served decks (64 of them), as the bot censuses number them."""
    return DECKS[(i // len(DECKS)) % len(DECKS)], DECKS[i % len(DECKS)]


def dealt(game: Game) -> tuple:
    """Each seat's hand and library by card name, in order, and the first player's seat index."""
    state = game.state
    seats = list(state.players)
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects]  # noqa: E731
    return ([names(f"hand_{pid}") for pid in seats], [names(f"library_{pid}") for pid in seats],
            seats.index(game.turn_manager.ygo_turn_state.first_player_id))


def random_legal(game, rng, *, until=None) -> int:
    """Play ``game`` through ``yugioh_legal_actions.apply`` with a random legal move at each decision, until it
    ends or ``until(game, decision)`` holds at a decision; return the decisions answered. Every move must be
    taken."""
    from src.engine import yugioh_legal_actions as L

    answered = 0
    while (d := L.decision(game)) is not None and not (until and until(game, d)):
        action = rng.choice(L.legal_actions(game, d.seat))
        ok, reason, _events = L.apply(game, action)
        assert ok, (action, reason)
        answered += 1
    return answered

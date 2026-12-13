"""No Cats card draw is skipped.

Regression: ``_process_cats_effect_events`` kept a game-long set of ``id(ev)``
values and skipped any DRAW whose address was in it. The engine drops each
event list once a call returns, so CPython reuses a freed DRAW's address for a
later one, and that later draw was dropped with no error (CATS-1's report).
"""

from __future__ import annotations

import asyncio

from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats import (
    CATS_PILE_CAPS,
    begin_round,
    check_game_over,
    claim_pile,
    end_round,
    play_card_to_trick,
    resolve_trick,
    setup_cats_player,
)
from src.engine.types import EventType, GameState, Player
from tests.test_cats_softlock import GAMES, _play_game

ENGINE_GAMES = 200
DECKS = list(CATS_DECKS)
SEATS = ("p1", "p2")


def _first_pile_with_room(state, player_id: str) -> str:
    piles = state.cats_piles[player_id]
    for name in ("pile_territory", "pile_nap", "pile_snack"):
        if len(piles[name]) + 2 <= CATS_PILE_CAPS[name]:
            return name
    return "pile_attention"


def _drawable(state, player_id: str) -> int:
    """Cards a draw can still take: the library, then the discard reshuffled."""
    return sum(len(state.zones[f"{zone}_{player_id}"].objects) for zone in ("LIBRARY", "GRAVEYARD"))


def _short_draws(state, call, *args) -> tuple[bool, list[str]]:
    """Run one engine call; say whether it returned a DRAW and which players drew fewer than asked."""
    before = {pid: _drawable(state, pid) for pid in SEATS}
    events = call(state, *args)
    asked = dict.fromkeys(SEATS, 0)
    returned_draw = False
    for ev in events:
        if ev.type != EventType.DRAW:
            continue
        returned_draw = True
        pid = ev.payload.get("player") or ev.payload.get("controller")
        if pid is None and ev.source in state.objects:
            pid = state.objects[ev.source].controller
        asked[pid] += int(ev.payload.get("amount", 1) or 1)
    del events  # the server drops each list too, which frees the events
    short = [
        f"{pid} asked {asked[pid]}, drew {before[pid] - _drawable(state, pid)}"
        for pid in SEATS
        if before[pid] - _drawable(state, pid) < min(asked[pid], before[pid])
    ]
    return returned_draw, short


def _engine_game(seed: int) -> tuple[int, list[str]]:
    """One engine-only game: each seat plays its first card, the winner claims its first pile with room."""
    state = GameState()
    state.rng_seed = seed
    for pid in SEATS:
        state.players[pid] = Player(id=pid, name=pid)
    for pid, deck in zip(SEATS, (DECKS[seed % len(DECKS)], DECKS[(seed // len(DECKS)) % len(DECKS)])):
        commander, cards = CATS_DECKS[deck]
        setup_cats_player(state, pid, cards, commander=commander)
    state.cats_lead_player = SEATS[0]

    draw_calls = 0
    faults: list[str] = []
    while not check_game_over(state):
        begin_round(state)
        lead = state.cats_lead_player
        follower = SEATS[1] if lead == SEATS[0] else SEATS[0]
        play_card_to_trick(state, follower, state.zones[f"HAND_{follower}"].objects[0], role="pounce")
        play_card_to_trick(state, lead, state.zones[f"HAND_{lead}"].objects[0], role="counter")
        steps = (
            ("resolve_trick", resolve_trick, ()),
            ("claim_pile", claim_pile, None),
        )
        for name, call, args in steps:
            if args is None:
                winner = state.cats_current_trick["winner"]
                args = (winner, _first_pile_with_room(state, winner))
            returned_draw, short = _short_draws(state, call, *args)
            draw_calls += returned_draw
            faults += [f"seed {seed} round {state.cats_round_number} {name}: {s}" for s in short]
        end_round(state)
    return draw_calls, faults


def test_every_draw_the_engine_returns_has_drawn():
    draw_calls = 0
    faults: list[str] = []
    for seed in range(ENGINE_GAMES):
        calls, game_faults = _engine_game(seed)
        draw_calls += calls
        faults += game_faults
    assert draw_calls > 0
    assert not faults, f"{len(faults)} of {draw_calls} calls that returned a DRAW drew fewer: {faults[:6]}"


def test_200_human_vs_bot_games_replay_identically_in_one_process():
    """The second pass starts from a different heap, which is what exposes a reused address."""

    async def _run():
        return [(await _play_game(seed))["digest"] for seed in range(GAMES)]

    first = asyncio.run(_run())
    second = asyncio.run(_run())
    differ = [seed for seed, (a, b) in enumerate(zip(first, second)) if a != b]
    assert not differ, f"{len(differ)} of {GAMES} seeds replayed differently: {differ[:10]}"

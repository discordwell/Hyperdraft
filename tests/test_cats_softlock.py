"""Every Cats game reaches round 9.

Regression for the softlock (docs/draft-door/games/cats.md §1 and §6,
cats.play.md break 1): hands refilled only when both were empty, so a draw
effect left one player with no card while the other still held one, and the
server waited forever for a card that could not come.
"""

from __future__ import annotations

import asyncio
import itertools
import random
from collections import Counter
from unittest import mock

from fastapi import BackgroundTasks

import src.engine.cats as cats_engine
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats import (
    CATS_HAND_SIZE,
    CATS_PILE_CAPS,
    CATS_TOTAL_ROUNDS,
    begin_round,
    check_game_over,
    claim_pile,
    end_round,
    play_card_to_trick,
    resolve_trick,
    setup_cats_player,
)
from src.engine.types import EventType, GameState, Player
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

GAMES = 200
DECKS = list(CATS_DECKS)
DIFFICULTIES = ("easy", "medium", "hard")


# ---------------------------------------------------------------------------
# Scripted human: plays its first card, claims its first pile with room.
# ---------------------------------------------------------------------------

def _first_legal_pile(state, player_id: str) -> str:
    piles = state.cats_piles[player_id]
    for name in ("pile_territory", "pile_nap", "pile_snack"):
        if len(piles[name]) + 2 <= CATS_PILE_CAPS[name]:
            return name
    return "pile_attention"


def _human_action(state, human: str):
    """The human's next action, or None when the game waits on nothing it can do."""
    trick = state.cats_current_trick
    winner = trick.get("winner")
    if winner is not None:
        if winner != human:
            return None
        return PlayerActionRequest(
            action_type="CATS_CHOOSE_PILE",
            player_id=human,
            pile_name=_first_legal_pile(state, human),
        )
    hand = state.zones[f"HAND_{human}"].objects
    human_leads = state.cats_lead_player == human
    my_pounce = trick.get("pounce_card") is None and not human_leads
    my_counter = (
        trick.get("pounce_card") is not None
        and trick.get("counter_card") is None
        and human_leads
    )
    if hand and (my_pounce or my_counter):
        return PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=hand[0])
    return None


def _waiting_on(state, human: str) -> str:
    trick = state.cats_current_trick
    hands = sorted(len(state.zones[f"HAND_{pid}"].objects) for pid in state.players)
    if trick.get("winner") is not None:
        return f"waiting on the bot's claim, hands {hands}"
    who = "human" if (trick.get("pounce_card") is None) != (state.cats_lead_player == human) else "bot"
    return f"waiting on the {who}'s card, hands {hands}"


def _digest(state, seats) -> list:
    """Per seat, in seat order: pile card names in order, hand card names in order,
    library size and final scores. Names, not ids, so two runs compare."""
    def names(ids):
        return [state.objects[cid].name for cid in ids]

    return [
        {
            "piles": {pile: names(cards) for pile, cards in state.cats_piles[pid].items()},
            "hand": names(state.zones[f"HAND_{pid}"].objects),
            "library": len(state.zones[f"LIBRARY_{pid}"].objects),
            "scores": state.cats_final_scores.get(pid),
        }
        for pid in seats
    ]


async def _play_game(seed: int, *, empty_bot_library: bool = False, difficulty: str | None = None) -> dict:
    """One human-vs-bot game on the server path: create, start, then handle_action until done.

    The seed fixes the shuffles and the easy bot's picks; card ids (random by
    default) are numbered so the medium and hard bots, which break ties by id,
    replay the same game too, every run (``test_cats_draws``). ``difficulty``
    overrides the level the seed picks.
    """
    random.seed(seed)
    ids = (f"c{n:04d}" for n in itertools.count())
    with mock.patch.object(cats_engine, "new_id", lambda: next(ids)):
        return await _play_seeded_game(seed, empty_bot_library, difficulty)


async def _play_seeded_game(seed: int, empty_bot_library: bool, difficulty: str | None) -> dict:
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot",
            game_mode="cats",
            ai_difficulty=difficulty or DIFFICULTIES[(seed // (len(DECKS) ** 2)) % len(DIFFICULTIES)],
            player_name="Scripted",
            player_deck_id=DECKS[seed % len(DECKS)],
            ai_deck_id=DECKS[(seed // len(DECKS)) % len(DECKS)],
        ),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    human = response.player_id
    state = session.game.state
    try:
        if empty_bot_library:
            bot = next(pid for pid in session.player_ids if pid != human)
            state.zones[f"LIBRARY_{bot}"].objects.clear()
        await session.start_game()
        await session.run_until_human_input()
        for _ in range(4 * CATS_TOTAL_ROUNDS):
            if session.is_finished:
                break
            request = _human_action(state, human)
            if request is None:
                break
            ok, msg = await session.handle_action(request)
            assert ok, f"seed {seed}: {request.action_type} refused: {msg}"
        return {
            "seed": seed,
            "finished": session.is_finished and state.cats_game_over,
            "rounds_played": state.cats_round_number - 1,
            "cards_claimed": sum(len(cards) for piles in state.cats_piles.values() for cards in piles.values()),
            "waiting": "" if session.is_finished else _waiting_on(state, human),
            "bot_logic": {pid: ai.difficulty for pid, ai in session._cats_ai_adapters.items()},
            "digest": _digest(state, session.player_ids),
        }
    finally:
        await session_manager.remove_session(response.match_id)


def test_200_human_vs_bot_games_reach_round_9():
    async def _run():
        return [await _play_game(seed) for seed in range(GAMES)]

    results = asyncio.run(_run())
    stuck = [r for r in results if not r["finished"] or r["rounds_played"] != CATS_TOTAL_ROUNDS]
    stuck_rounds = Counter(r["rounds_played"] + 1 for r in stuck)
    assert not stuck, (
        f"{len(stuck)} of {GAMES} games stuck; at round: {dict(sorted(stuck_rounds.items()))}; "
        f"first: {stuck[:3]}"
    )
    # Thirty-card decks never run dry in nine rounds: every round was a real trick.
    assert {r["cards_claimed"] for r in results} == {2 * CATS_TOTAL_ROUNDS}


def test_bot_with_no_card_loses_the_trick_and_the_game_ends():
    """The bot plays its last card in round 5; rounds 6-9 go to the human with no card moved."""
    result = asyncio.run(_play_game(7, empty_bot_library=True))
    assert result["finished"], result
    assert result["rounds_played"] == CATS_TOTAL_ROUNDS
    assert result["cards_claimed"] == 2 * 5


# ---------------------------------------------------------------------------
# Engine: end_round refills each empty hand; a player with no card forfeits.
# ---------------------------------------------------------------------------

def _two_player_state(p1_deck_size: int) -> GameState:
    commander, deck = CATS_DECKS["Couch Empire"]
    state = GameState()
    state.rng_seed = 3
    for pid in ("p1", "p2"):
        state.players[pid] = Player(id=pid, name=pid)
    setup_cats_player(state, "p1", deck[:p1_deck_size])
    setup_cats_player(state, "p2", deck)
    state.cats_lead_player = "p1"
    begin_round(state)
    return state


def _play_round(state) -> None:
    lead = state.cats_lead_player
    follower = "p2" if lead == "p1" else "p1"
    play_card_to_trick(state, follower, state.zones[f"HAND_{follower}"].objects[0], role="pounce")
    play_card_to_trick(state, lead, state.zones[f"HAND_{lead}"].objects[0], role="counter")
    resolve_trick(state)
    claim_pile(state, state.cats_current_trick["winner"], "pile_attention")


def test_end_round_refills_one_empty_hand_while_the_other_holds_cards():
    state = _two_player_state(30)
    state.zones["HAND_p1"].objects[:] = state.zones["HAND_p1"].objects[:1]
    _play_round(state)
    assert state.zones["HAND_p1"].objects == []
    p2_hand = list(state.zones["HAND_p2"].objects)

    end_round(state)

    assert len(state.zones["HAND_p1"].objects) == CATS_HAND_SIZE
    assert state.zones["HAND_p2"].objects == p2_hand
    assert state.cats_round_number == 2


def test_player_with_no_card_at_all_loses_each_remaining_trick():
    state = _two_player_state(1)  # p1 holds one card and has nothing to draw
    _play_round(state)
    p2_hand = list(state.zones["HAND_p2"].objects)

    events = end_round(state)

    forfeits = [e for e in events if e.type == EventType.CATS_TRICK_RESOLVE]
    assert [e.payload["winner"] for e in forfeits] == ["p2"] * (CATS_TOTAL_ROUNDS - 1)
    assert all(e.payload["forfeit"] and e.payload["cards"] == [] for e in forfeits)
    assert check_game_over(state)
    assert state.zones["HAND_p2"].objects == p2_hand

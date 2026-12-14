"""Every Cats game reaches round 9.

Regression for the softlock (docs/draft-door/games/cats.md §1 and §6,
cats.play.md break 1): hands refilled only when both were empty, so a draw
effect left one player with no card while the other still held one, and the
server waited forever for a card that could not come.
"""

from __future__ import annotations

import asyncio
import contextlib
import random
from collections import Counter
from dataclasses import replace

from fastapi import BackgroundTasks

import src.engine.cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats import (
    CATS_HAND_SIZE,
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
from src.server.modes.cats import cats_state
from src.server.routes.match import create_match
from src.server.session import session_manager

GAMES = 200
DECKS = list(CATS_DECKS)
DIFFICULTIES = ("easy", "medium", "hard")
PILES = ("pile_territory", "pile_nap", "pile_snack", "pile_attention")


# ---------------------------------------------------------------------------
# Scripted human: offers its hand cards in hand order, or each pile in turn when
# it won the trick, and the server takes the first it accepts.
# ---------------------------------------------------------------------------

def _human_requests(cats: dict, human: str) -> list[PlayerActionRequest]:
    """The human's candidate requests, in the order it tries them; none when it owes no move."""
    if cats["game_over"]:
        return []
    if cats["phase"] == "claim":
        if cats["current_trick"]["winner"] != "me":
            return []
        return [PlayerActionRequest(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=p) for p in PILES]
    if (cats["phase"] == "pounce") != (cats["lead_player"] == "opponent"):
        return []
    return [PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=c["id"])
            for c in cats["player"]["hand"]]


async def _human_moves(session, human: str) -> bool:
    """The human makes its move; False when it owes none or the server takes none of its requests."""
    for request in _human_requests(session.get_client_state(human).cats, human):
        ok, _ = await session.handle_action(request)
        if ok:
            return True
    return False


def _waiting_on(cats: dict) -> str:
    hands = sorted((cats["player"]["hand_size"], cats["opponent"]["hand_size"]))
    if cats["phase"] == "claim":
        return f"waiting on the {cats['current_trick']['winner']}'s claim, hands {hands}"
    who = "me" if (cats["phase"] == "pounce") == (cats["lead_player"] == "opponent") else "opponent"
    return f"waiting on the {who}'s card, hands {hands}"


def round_outcomes(session) -> list[str]:
    """Per round 1 to 9, from the game log: "claimed", "forfeit" (no card, or no winner) or "nothing"."""
    out = []
    for r in range(1, CATS_TOTAL_ROUNDS + 1):
        lines = [line for line in session._game_log if line.turn == r]
        tricks = [line for line in lines if line.event_type == "TrickResolved"]
        if any(line.event_type == "Claimed" for line in lines):
            out.append("claimed")
        elif len(tricks) == 1 and (tricks[0].player is None or len(tricks[0].card_ids) < 2):
            out.append("forfeit")
        else:
            out.append("nothing")
    return out


def digest(session) -> dict:
    """The core state as JSON values and the log's lines: no engine ids, so two runs compare."""
    return {"state": C.to_json(cats_state(session)), "log": [(line.turn, line.icon, line.text)
                                                              for line in session._game_log]}


@contextlib.contextmanager
def _bot_library_empty():
    """Deal games whose seat 1 (the bot against a person) has its 5 cards and no library."""
    real = C.new_game

    def dealt(decks, seed):
        state = real(decks, seed)
        return replace(state, seats=(state.seats[0], replace(state.seats[1], library=())))

    C.new_game = dealt
    try:
        yield
    finally:
        C.new_game = real


async def _play_game(seed: int, *, empty_bot_library: bool = False, difficulty: str | None = None) -> dict:
    """One human-vs-bot game on the server path: create, start, then handle_action until done.

    The seed fixes the deal (one draw from the global ``random``) and the easy
    bot's picks. ``difficulty`` overrides the level the seed picks.
    """
    random.seed(seed)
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
    try:
        with _bot_library_empty() if empty_bot_library else contextlib.nullcontext():
            await session.start_game()
        await session.run_until_human_input()
        for _ in range(4 * CATS_TOTAL_ROUNDS):
            if session.is_finished or not await _human_moves(session, human):
                break
        state = cats_state(session)
        return {
            "seed": seed,
            "human": human,
            "finished": session.is_finished and state.phase == C.OVER,
            "rounds_played": state.round - 1,
            "rounds": round_outcomes(session),
            "tricks": [line for line in session._game_log if line.event_type == "TrickResolved"],
            "waiting": "" if session.is_finished else _waiting_on(session.get_client_state(human).cats),
            "bot_logic": {pid: ai.difficulty for pid, ai in session._cats_ai_adapters.items()},
            "digest": digest(session),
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
        f"first: {[(r['seed'], r['waiting']) for r in stuck[:3]]}"
    )
    # Every round claimed its trick or forfeited it.
    empty = [(r["seed"], r["rounds"]) for r in results if "nothing" in r["rounds"]]
    assert not empty, f"rounds with neither a claim nor a forfeit: {empty[:3]}"


def test_bot_with_no_card_loses_the_trick_and_the_game_ends():
    """The bot plays its last card in round 5; rounds 6-9 go to the human with no card moved."""
    result = asyncio.run(_play_game(7, empty_bot_library=True))
    assert result["finished"], result["waiting"]
    assert result["rounds_played"] == CATS_TOTAL_ROUNDS
    assert result["rounds"][5:] == ["forfeit"] * 4
    assert [(t.player, t.card_ids) for t in result["tricks"][5:]] == [(result["human"], [])] * 4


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

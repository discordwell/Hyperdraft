"""A Cats request the game does not offer is refused, with a reason, and changes nothing.

Regression (PLAN 4.9 item 3, PUZ-cats): ``CATS_CHOOSE_PILE`` took any of the
four pile names, and the engine moved the claim where it fitted. A claim into a
Snack of 4 cards landed at 6, which scores 6 where it scored 12; a claim into
Attention went there while Territory and Nap had room.

Written against the wire alone (``create_match``, the start the route runs,
``handle_action`` and ``get_client_state``), so it runs on any engine behind the
server. The scripted human reads its hand and piles from ``state.cats``, plays
to win tricks, and claims Snack on its free claims while Snack has room for 2.
Seeds are searched until the human wins a two-card trick, not with its own
Snack, while its Snack holds 4 cards and Territory or Nap has room.
"""

from __future__ import annotations

import random
import re

import pytest
from fastapi import BackgroundTasks

from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

DECKS = ("Couch Empire", "Naptime Tyrants", "Snack Rush", "Shadow Cats", "Greg's Diary", "Naptime Denial")
CAPS = {"territory": 8, "nap": 6, "snack": 5}
SEEDS = range(300)


def _mine(cats: dict) -> dict | None:
    """The card the human put in the current trick."""
    trick = cats["current_trick"]
    return trick["counter_card"] if cats["lead_player"] == "me" else trick["pounce_card"]


def _sizes(cats: dict) -> dict[str, int]:
    return {pile: len(cards) for pile, cards in cats["player"]["piles"].items()}


def _is_target(cats: dict) -> bool:
    """A free two-card claim of the human's, its Snack at 4, Territory or Nap with room."""
    if cats["game_over"] or cats["phase"] != "claim" or cats["current_trick"]["winner"] != "me":
        return False
    trick = cats["current_trick"]
    cards = [trick["pounce_card"], trick["counter_card"]]
    if any(c is None or c["card_type"] == "Trinket" for c in cards) or _mine(cats)["card_type"] == "Snack":
        return False
    size = _sizes(cats)
    return size["snack"] == 4 and any(size[p] + 2 <= CAPS[p] for p in ("territory", "nap"))


def _claim(cats: dict) -> str:
    size = _sizes(cats)
    if _mine(cats)["card_type"] == "Snack" or size["snack"] + 2 <= 4:
        return "pile_snack"
    for pile in ("territory", "nap", "snack"):
        if size[pile] + 2 <= CAPS[pile]:
            return f"pile_{pile}"
    return "pile_attention"


def _card(cats: dict) -> str:
    """Pounce with the highest card that is not Scrappy; Counter to win under the rule shown."""
    hand = cats["player"]["hand"]
    if cats["phase"] == "counter_pounce" and cats["current_trick"]["installed_rule"] == "Scrappy":
        return min(hand, key=lambda c: (c["value"], c["name"]))["id"]
    pool = [c for c in hand if c.get("category") != "Scrappy"] or hand
    return max(pool, key=lambda c: (c["value"], c["name"]))["id"]


def _next_request(cats: dict, human: str) -> PlayerActionRequest | None:
    if cats["game_over"]:
        return None
    if cats["phase"] == "claim":
        if cats["current_trick"]["winner"] != "me":
            return None
        return PlayerActionRequest(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=_claim(cats))
    mine = (cats["phase"] == "pounce") == (cats["lead_player"] == "opponent")
    if not mine or not cats["player"]["hand"]:
        return None
    return PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=_card(cats))


async def _play_to_target(seed: int):
    random.seed(seed)
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="cats", ai_difficulty="easy", player_name="Scripted",
            player_deck_id=DECKS[seed % len(DECKS)], ai_deck_id=DECKS[(seed // len(DECKS)) % len(DECKS)],
        ),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    human = response.player_id
    await session.start_game()
    await session.run_until_human_input()
    for _ in range(40):
        cats = session.get_client_state(human).cats
        if _is_target(cats):
            return session, human, response.opponent_id
        request = _next_request(cats, human)
        if request is None:
            break
        ok, reason = await session.handle_action(request)
        assert ok, f"seed {seed}: {request.action_type} {request.card_id or request.pile_name} refused: {reason}"
    await session_manager.remove_session(response.match_id)
    return None


@pytest.fixture
async def at_snack_four():
    """A session waiting on the human's free claim, its Snack at 4 and another pile with room."""
    for seed in SEEDS:
        found = await _play_to_target(seed)
        if found is not None:
            session = found[0]
            yield found
            await session_manager.remove_session(session.id)
            return
    pytest.fail(f"no seed in {SEEDS} reached a free claim with the human's Snack at 4")


async def _refused(session, request: PlayerActionRequest) -> str:
    """Send ``request``; assert it is refused with a reason and that no seat's view changed."""
    before = {pid: session.get_client_state(pid).model_dump() for pid in session.player_ids}
    ok, reason = await session.handle_action(request)
    after = {pid: session.get_client_state(pid).model_dump() for pid in session.player_ids}
    assert not ok, f"{request.action_type} {request.pile_name or request.card_id} was taken"
    assert reason
    assert after == before
    return reason


async def test_a_claim_into_a_snack_of_4_is_refused_and_names_snack(at_snack_four):
    session, human, _ = at_snack_four
    reason = await _refused(session, PlayerActionRequest(
        action_type="CATS_CHOOSE_PILE", player_id=human, pile_name="pile_snack"))
    assert "Snack" in reason


async def test_a_claim_into_attention_while_another_pile_has_room_is_refused(at_snack_four):
    session, human, _ = at_snack_four
    reason = await _refused(session, PlayerActionRequest(
        action_type="CATS_CHOOSE_PILE", player_id=human, pile_name="pile_attention"))
    assert "Attention" in reason


async def test_a_claim_into_a_name_that_is_not_a_pile_is_refused(at_snack_four):
    session, human, _ = at_snack_four
    reason = await _refused(session, PlayerActionRequest(
        action_type="CATS_CHOOSE_PILE", player_id=human, pile_name="pile_couch"))
    assert "pile_couch" in reason


async def test_a_request_from_the_seat_that_does_not_owe_the_move_names_no_seat_number(at_snack_four):
    session, human, bot = at_snack_four
    hand = session.get_client_state(bot).cats["player"]["hand"]
    card_id = hand[0]["id"] if hand else "s1c00"
    reason = await _refused(session, PlayerActionRequest(
        action_type="CATS_PLAY_CARD", player_id=bot, card_id=card_id))
    assert not re.search(r"\d", reason), reason

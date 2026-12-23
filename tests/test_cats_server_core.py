"""The Cats server plays the core: what it sends, what it logs, and how a game ends.

Whole games are played on the server path (``create_match``, the start the
route runs, ``handle_action``, ``get_client_state``) by the scripted human of
``test_cats_softlock``. A position test deals a ``cats_core.position`` instead
of a shuffled game, from the decks the match chose, so its card ids name the
same cards.
"""

from __future__ import annotations

import json
import random
import re

import pytest
from fastapi import BackgroundTasks

import src.engine.cats_core as C
import src.server.modes.cats as cats_mode
from src.cards.cats.CATS.decks import CATS_DECKS
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes.base import fits_log_line
from src.server.modes.cats import cats_state, seat_of
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_cats_softlock import _human_moves

DECKS = list(CATS_DECKS)
EVENTS = (C.CardPlayed, C.TrinketPlayed, C.TrickResolved, C.Claimed, C.Drew, C.Shuffled, C.Marked,
          C.Scored, C.Peeked, C.RoundEnded, C.GameEnded)
# Core event types that get no log line: none.
NO_LINE: set[type] = set()


async def _new_match(seed: int, deck0: str, deck1: str, difficulty: str = "medium"):
    random.seed(seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty=difficulty,
                                   player_name="Scripted", player_deck_id=deck0, ai_deck_id=deck1),
        background_tasks=BackgroundTasks(),
    )
    return session_manager.get_session(response.match_id), response.player_id, response.opponent_id


@pytest.fixture
def recorded(monkeypatch):
    """Play whole seeded games; keep every client state of each viewer and every taken core step."""
    sessions = []

    async def play(seed: int, deck0: str, deck1: str):
        steps: list = []  # (state before, step, log length before its lines)
        real = cats_mode._take

        def take(session, action):  # every taken move goes through _take; a bot's what-ifs call C.apply too
            before, start = session._cats_state, len(session._game_log)
            real(session, action)
            steps.append((before, C.apply(before, action), start))

        session, human, bot = await _new_match(seed, deck0, deck1)
        sessions.append(session)
        monkeypatch.setattr(cats_mode, "_take", take)
        views: list = []

        def snap():
            for viewer in (human, bot, None):
                views.append((viewer, cats_state(session), session.get_client_state(viewer).model_dump()))

        await session.start_game()
        await session.run_until_human_input()
        snap()
        for _ in range(4 * C.ROUNDS):
            if session.is_finished or not await _human_moves(session, human):
                break
            snap()
        snap()
        monkeypatch.setattr(cats_mode, "_take", real)
        return session, human, bot, views, steps

    yield play
    for session in sessions:
        session_manager.sessions.pop(session.id, None)


def _games():
    return [(seed, DECKS[seed % 6], DECKS[(seed // 6) % 6]) for seed in range(36)]


async def test_every_log_line_fits_and_names_no_hidden_or_drawn_card(recorded):
    seen: set[type] = set()
    for seed, deck0, deck1 in _games():
        session, human, bot, views, steps = await recorded(seed, deck0, deck1)
        log = session._game_log
        assert session.is_finished and cats_state(session).phase == C.OVER
        for line in log:
            where = f"seed {seed}: {line.text!r}"
            assert fits_log_line(line.text), where
            assert line.amount is None or str(line.amount) not in line.text, where
            assert line.icon, where
            assert "+-" not in line.text, where  # a claim that costs points reads "-4"
        ends = [index for _, _, index in steps[1:]] + [len(log)]
        for (before, step, start), end in zip(steps, ends):
            lines = log[start:end]
            types = [type(e) for e in step.events if type(e) not in NO_LINE]
            assert [line.event_type for line in lines] == [t.__name__ for t in types], f"seed {seed}"
            seen.update(types)
            held = {cid for s in before.seats for cid in s.hand}
            drawn = {cid for s in step.state.seats for cid in s.hand} - held
            for event, line in zip([e for e in step.events if type(e) not in NO_LINE], lines):
                assert not drawn & set(line.card_ids), f"seed {seed}: {line.text!r} names a drawn card"
                if isinstance(event, C.Drew):
                    names = {step.state.spec(cid).name for cid in drawn} - {event.cause}
                    assert not any(n in line.text for n in names), f"seed {seed}: {line.text!r}"
                if isinstance(event, C.Peeked):
                    assert set(line.card_ids) <= {event.card}, f"seed {seed}: {line.text!r}"
    # The games met every event type but the rare reshuffle.
    assert seen >= set(EVENTS) - {C.Shuffled}, sorted(t.__name__ for t in set(EVENTS) - seen)


def _hidden_ids(state: C.CatsState, viewer_seat: int) -> set[str]:
    me = state.seats[viewer_seat]
    return set(state.seats[1 - viewer_seat].hand) - set(me.known)


async def test_no_client_state_holds_the_id_of_a_card_the_viewer_cannot_see(recorded):
    for seed, deck0, deck1 in _games()[:12]:
        session, human, bot, views, _ = await recorded(seed, deck0, deck1)
        for viewer, state, payload in views:
            seat = seat_of(session, viewer)
            text = json.dumps(payload)
            for cid in _hidden_ids(state, 0 if seat is None else seat):
                assert f'"{cid}"' not in text, f"seed {seed}: viewer {seat} sees {cid}"
            opponent = payload["cats"]["opponent"]
            assert len(opponent["hand"]) == opponent["hand_size"]


# ── The payload's shape: the keys and value types games/catsView.ts declares ──

_CATEGORIES = {"Sleek", "Fluffy", "Scrappy", "Sneaky"}
_CARD_TYPES = {"Cat", "Mood", "Snack", "Trinket", "Commander"}
_PHASES = {"stretch", "pounce", "counter_pounce", "resolve", "claim", "curl_up"}
_SEATS = {"me", "opponent"}


def _check_card(card, *, visible: bool = True) -> None:
    assert isinstance(card["id"], str) and isinstance(card["name"], str)
    assert type(card["value"]) is int and card["card_type"] in _CARD_TYPES
    assert card.get("category") in _CATEGORIES | {None}
    assert isinstance(card.get("text", ""), str) and isinstance(card.get("tapped", False), bool)
    if visible:
        assert isinstance(card["flavor"], str) and (card["sneaky"] is None or type(card["sneaky"]) is int)


def _check_cats(cats: dict) -> None:
    assert type(cats["round_number"]) is int and 1 <= cats["round_number"] <= C.ROUNDS
    assert cats["phase"] in _PHASES and cats["lead_player"] in _SEATS
    trick = cats["current_trick"]
    for key in ("pounce_card", "counter_card"):
        if trick[key] is not None:
            _check_card(trick[key])
    assert trick["winner"] in _SEATS | {None} and trick["installed_rule"] in _CATEGORIES | {None}
    for side in ("player", "opponent"):
        seat = cats[side]
        for card in seat["hand"]:
            _check_card(card, visible=side == "player" or not card["id"].startswith("hidden-"))
        assert set(seat["piles"]) == {"territory", "nap", "snack", "attention"}
        for cards in seat["piles"].values():
            for card in cards:
                _check_card(card)
        if seat["commander"] is not None:
            _check_card(seat["commander"])
            assert seat["commander"]["card_type"] == "Commander"
    assert type(cats["game_over"]) is bool
    if "final_scores" in cats:
        for side in ("me", "opponent"):
            score = cats["final_scores"][side]
            assert all(type(score[k]) is int for k in ("territory", "nap", "snack", "attention", "total"))


async def test_every_state_of_a_whole_game_has_the_payload_the_client_reads(recorded):
    for seed, deck0, deck1 in _games()[:6]:
        _, _, _, views, _ = await recorded(seed, deck0, deck1)
        for _, _, payload in views:
            _check_cats(payload["cats"])
        assert views[-1][2]["cats"]["game_over"] and "final_scores" in views[-1][2]["cats"]


async def test_the_game_ends_with_the_cores_winner_and_its_scores(recorded):
    results = set()
    for seed, deck0, deck1 in _games()[:12]:
        session, human, bot, views, _ = await recorded(seed, deck0, deck1)
        state = cats_state(session)
        winner = C.outcome(state).winner
        results.add(winner)
        assert session.is_finished
        assert session.winner_id == (None if winner is None else session.player_ids[winner])
        view = session.get_client_state(human)
        assert view.is_game_over and view.winner == session.winner_id
        for side, seat in (("me", 0), ("opponent", 1)):
            score = C.score(state, seat)
            assert view.cats["final_scores"][side] == {
                "territory": score.territory, "nap": score.nap, "snack": score.snack,
                "attention": score.attention, "total": score.total, "bonus": score.bonus}
        assert sum(p.has_lost for p in session.game.state.players.values()) == (winner is not None)
    assert results & {0, 1}


# ── Positions: a dealt state, played on the server path ──

def _dealt(monkeypatch, seats) -> None:
    """The next match deals ``position(decks, seats=seats)`` from the decks it chose: round 1, the bot to Pounce."""
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, seats=seats, seed=seed))


async def _position_match(monkeypatch, human_hand, bot_hand):
    _dealt(monkeypatch, ({"hand": human_hand}, {"hand": bot_hand}))
    session, human, bot = await _new_match(1, "Snack Rush", "Snack Rush")
    await session.start_game()
    await session.run_until_human_input()
    return session, human, bot


def _play(human: str, card_name: str, session) -> PlayerActionRequest:
    hand = session.get_client_state(human).cats["player"]["hand"]
    card = next(c for c in hand if c["name"] == card_name)
    return PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=card["id"])


async def test_after_a_trick_the_bot_won_last_trick_names_both_cards_the_rule_and_the_claim(monkeypatch):
    session, human, _ = await _position_match(monkeypatch, ["Crumpet", "Tabitha"], ["The Brigadier"])
    try:
        assert session.get_client_state(human).mode_state["last_trick"] is None
        ok, reason = await session.handle_action(_play(human, "Crumpet", session))
        assert ok, reason
        last = session.get_client_state(human).mode_state["last_trick"]
        assert (last["pounce"]["seat"], last["pounce"]["card"]["name"]) == ("opponent", "The Brigadier")
        assert (last["counter"]["seat"], last["counter"]["card"]["name"]) == ("me", "Crumpet")
        assert (last["rule"], last["set_by"], last["values"], last["tie"]) == ("Sleek", "Sleek", [9, 4], None)
        assert (last["winner"], last["forfeit"], last["round"]) == ("opponent", False, 1)
        # Medium claims Snack: 2 cards at 3, and Princess Mayhem the Third adds 1 a card.
        assert (last["pile"], last["points"], last["forced"]) == ("snack", 8, None)
        assert session.get_client_state(human).cats["round_number"] == 2
        bot_view = session.get_client_state(session.player_ids[1]).mode_state["last_trick"]
        assert (bot_view["winner"], bot_view["pounce"]["seat"]) == ("me", "me")
    finally:
        await session_manager.remove_session(session.id)


async def test_a_sneaky_tricks_values_are_the_hidden_ones(monkeypatch):
    session, human, _ = await _position_match(monkeypatch, ["The Penumbra Twin", "Tabitha"], ["Whispertoes"])
    try:
        ok, reason = await session.handle_action(_play(human, "The Penumbra Twin", session))
        assert ok, reason
        last = session.get_client_state(human).mode_state["last_trick"]
        # Whispertoes prints 2 and hides 9; The Penumbra Twin prints 6 and hides 7.
        assert (last["rule"], last["values"], last["winner"]) == ("Sneaky", [9, 7], "opponent")
        assert (last["pounce"]["card"]["value"], last["pounce"]["card"]["sneaky"]) == (2, 9)
    finally:
        await session_manager.remove_session(session.id)


async def test_a_countered_mood_is_named_as_what_set_the_rule(monkeypatch):
    session, human, _ = await _position_match(
        monkeypatch, ["Knocking Things Off Tables", "Tabitha"], ["The Brigadier"])
    try:
        ok, reason = await session.handle_action(_play(human, "Knocking Things Off Tables", session))
        assert ok, reason
        view = session.get_client_state(human)
        last = view.mode_state["last_trick"]
        assert (last["rule"], last["set_by"], last["values"]) == ("lowest", "Knocking Things Off Tables", [9, 0])
        assert (last["winner"], last["pile"], last["points"]) == ("me", None, None)
        assert view.cats["phase"] == "claim" and view.cats["current_trick"]["installed_rule"] == "Sleek"
        ok, reason = await session.handle_action(PlayerActionRequest(
            action_type="CATS_CHOOSE_PILE", player_id=human, pile_name="pile_nap"))
        assert ok, reason
        last = session.get_client_state(human).mode_state["last_trick"]
        assert (last["pile"], last["points"], last["forced"]) == ("nap", 4, None)
    finally:
        await session_manager.remove_session(session.id)


async def test_a_win_with_your_own_snack_is_claimed_without_asking_and_says_why(monkeypatch):
    session, human, _ = await _position_match(monkeypatch, ["The Whole Roast Chicken", "Crumpet"], ["Tabitha"])
    try:
        ok, reason = await session.handle_action(_play(human, "The Whole Roast Chicken", session))
        assert ok, reason
        view = session.get_client_state(human)
        assert view.cats["round_number"] == 2 and view.cats["phase"] == "pounce"
        last = view.mode_state["last_trick"]
        assert (last["winner"], last["pile"], last["forced"]) == ("me", "snack", C.FORCED_BY_SNACK)
        claim = next(line for line in reversed(session._game_log) if line.event_type == "Claimed")
        assert claim.text == "Own Snack forced Scripted into Snack: +8."
        assert claim.icon == "claim" and claim.turn == 1
    finally:
        await session_manager.remove_session(session.id)


async def test_after_mister_whiskers_wins_the_cards_it_saw_are_sent_face_up_while_they_stay(monkeypatch):
    session, human, _ = await _position_match(
        monkeypatch, ["Mister Whiskers", "Tabitha", "Crumpet"],
        ["Crumpet", "Tabitha", "The Disputed Slice of Cheese", "Catnip Mouse"])
    try:
        before = session.get_client_state(human).cats["opponent"]["hand"]
        assert [c["id"] for c in before] == ["hidden-0", "hidden-1", "hidden-2"]
        ok, reason = await session.handle_action(_play(human, "Mister Whiskers", session))
        assert ok, reason
        state = cats_state(session)
        seen = session.get_client_state(human).cats["opponent"]["hand"]
        assert [c["name"] for c in seen] == [state.spec(cid).name for cid in state.seats[1].hand] and len(seen) == 3
        assert all(re.fullmatch(r"s1c\d\d", c["id"]) and "flavor" in c for c in seen)
        peek = next(line for line in session._game_log if line.event_type == "Peeked")
        assert peek.text == "Scripted looked at AI Opponent's hand." and peek.icon == "peek"

        ok, reason = await session.handle_action(PlayerActionRequest(
            action_type="CATS_CHOOSE_PILE", player_id=human, pile_name="pile_territory"))
        assert ok, reason
        ok, reason = await session.handle_action(_play(human, "Tabitha", session))
        assert ok, reason
        # Round 2 is played and the bot has Pounced in round 3. Each card seen that the bot still holds stays
        # face up; a card it drew since is hidden.
        state = cats_state(session)
        hand, known = state.seats[1].hand, state.seats[0].known
        left = session.get_client_state(human).cats["opponent"]["hand"]
        assert [c["id"] for c in left] == [cid if cid in known else f"hidden-{i}" for i, cid in enumerate(hand)]
        assert set(known) & set(hand) and {cid for cid in known if cid in hand} <= {c["id"] for c in seen}
    finally:
        await session_manager.remove_session(session.id)


# ── Replay: the game's randomness is the shared game's seed ──

_DIGEST_GAME = """
import asyncio, hashlib, json, sys
from fastapi import BackgroundTasks
from src.server.models import CreateMatchRequest
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_cats_softlock import _human_moves

def view(session, pid):
    state = session.get_client_state(pid)
    log = [(e.turn, e.icon, e.text, e.card_ids) for e in state.game_log]
    return {"cats": state.cats, "mode_state": state.mode_state, "log": log}

async def main(rng_seed):
    response = await create_match(request=CreateMatchRequest(
        mode="human_vs_bot", game_mode="cats", ai_difficulty="medium", player_name="Scripted"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    session.game.state.rng_seed = rng_seed
    await session.start_game()
    await session.run_until_human_input()
    views = [view(session, pid) for pid in session.player_ids]
    while not session.is_finished and await _human_moves(session, response.player_id):
        views += [view(session, pid) for pid in session.player_ids]
    return views

views = asyncio.run(main(int(sys.argv[1])))
print(len(views), hashlib.sha256(json.dumps(views, sort_keys=True).encode()).hexdigest())
"""


async def _views_with_only_rng_seed(rng_seed: int, global_seed: int) -> list:
    random.seed(global_seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty="medium",
                                   player_name="Scripted"),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.game.state.rng_seed = rng_seed
    try:
        await session.start_game()
        await session.run_until_human_input()
        views = [session.get_client_state(response.player_id).cats]
        while not session.is_finished and await _human_moves(session, response.player_id):
            views.append(session.get_client_state(response.player_id).cats)
        return views + [[line.text for line in session._game_log]]
    finally:
        await session_manager.remove_session(response.match_id)


async def test_a_match_that_sets_only_rng_seed_replays_its_game():
    """The global random is seeded differently each run; the shared game's seed alone decides the deal."""
    first = await _views_with_only_rng_seed(11, global_seed=1)
    again = await _views_with_only_rng_seed(11, global_seed=2)
    other = await _views_with_only_rng_seed(12, global_seed=1)
    assert first == again
    assert first != other


def test_one_seeded_match_sends_the_same_states_under_two_hash_seeds():
    import os
    import subprocess
    import sys
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    digests = []
    for hash_seed in ("1", "2"):
        env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(root))
        run = subprocess.run([sys.executable, "-c", _DIGEST_GAME, "11"], cwd=root, env=env,
                             capture_output=True, text=True, timeout=300)
        assert run.returncode == 0, run.stderr[-2000:]
        digests.append(run.stdout.strip().splitlines()[-1])
    assert digests[0] == digests[1], digests

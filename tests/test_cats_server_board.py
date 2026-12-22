"""The Cats board's numbers on the server path: the running score, the attached Trinkets, the
Attention marks, the claim preview and each card's effects (``mode_state`` and ``cats``).

Whole seeded games are played through ``create_match``, the start the route runs,
``handle_action`` and ``get_client_state``, by a person who picks a seeded random card or
offered pile at each of its decisions. A position test deals a ``cats_core.position`` from
the decks the match chose, as ``test_cats_server_core`` does.
"""

from __future__ import annotations

import json
import random

import pytest
from fastapi import BackgroundTasks

import src.engine.cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes.cats import cats_state, seat_of
from src.server.routes.match import create_match
from src.server.session import session_manager

DECKS = list(CATS_DECKS)
NEW_FIELDS = ("scores", "trinkets", "marks", "claim")


async def _new_match(seed: int, deck0: str, deck1: str):
    random.seed(seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty="medium",
                                   player_name="Person", player_deck_id=deck0, ai_deck_id=deck1),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.game.state.rng_seed = seed
    await session.start_game()
    await session.run_until_human_input()
    return session, response.player_id, response.opponent_id


def _view(session, viewer):
    return session.get_client_state(viewer).model_dump()


def _seats(session, viewer) -> dict[str, int]:
    me = seat_of(session, viewer)
    me = 0 if me is None else me
    return {"me": me, "opponent": 1 - me}


def _effect(data: dict):
    """The core effect a sent effect dict names, rebuilt from its fields."""
    fields = {k: tuple(v) if isinstance(v, list) else v for k, v in data.items() if k != "type"}
    return getattr(C, data["type"])(**fields)


def _cards(payload: dict):
    """Every card dict in a client state's ``cats`` and ``mode_state``, with where it sits."""
    cats, mode = payload["cats"], payload["mode_state"]
    for side in ("player", "opponent"):
        seat = cats[side]
        for card in seat["hand"]:
            yield card
        for cards in seat["piles"].values():
            yield from cards
        if seat["commander"] is not None:
            yield seat["commander"]
    trick = cats["current_trick"]
    yield from (c for c in (trick["pounce_card"], trick["counter_card"]) if c is not None)
    last = mode["last_trick"]
    if last is not None:
        yield from (p["card"] for p in (last["pounce"], last["counter"]) if p is not None)
    for side in ("me", "opponent"):
        for cards in mode["trinkets"][side]["piles"].values():
            yield from cards


def _check_numbers(session, viewer, payload: dict) -> None:
    """``scores``, ``trinkets`` and ``marks`` are the core's numbers for both seats, as the viewer sees them."""
    state = cats_state(session)
    mode = payload["mode_state"]
    for side, seat in _seats(session, viewer).items():
        score = C.score(state, seat)
        assert mode["scores"][side] == {
            **{p: {"points": getattr(score, p), "cap": C.cap(state, seat, p)} for p in C.SCORING_PILES},
            "bonus": score.bonus, "attention": score.attention, "total": score.total,
        }
        trinkets = mode["trinkets"][side]
        assert trinkets["cap"] == C.trinket_cap(state, seat)
        assert {p: [c["id"] for c in cards] for p, cards in trinkets["piles"].items()} == {
            p: list(state.seats[seat].trinkets(p)) for p in C.PILES}
        assert mode["marks"][side] == state.seats[seat].marks


def _check_effects(session, payload: dict) -> int:
    """Every visible card's ``effects`` rebuild its spec's effects, and a Trinket's ``attaches`` is its pile;
    a hidden card sends none. Returns the count checked."""
    state = cats_state(session)
    checked = 0
    for card in _cards(payload):
        if card["id"].startswith("hidden-"):
            assert "effects" not in card
            continue
        if card["id"].startswith("commander-"):
            spec = state.seats[int(card["id"].split("-")[1])].commander
        else:
            spec = state.spec(card["id"])
        assert tuple(_effect(e) for e in card["effects"]) == spec.effects, card["name"]
        assert card.get("attaches") == spec.pile and (spec.pile is None) == (spec.kind != C.TRINKET)
        checked += 1
    return checked


def _hidden_ids(state: C.CatsState, viewer_seat: int) -> set[str]:
    return set(state.seats[1 - viewer_seat].hand) - set(state.seats[viewer_seat].known)


def _check_no_hidden_id(session, viewer, payload: dict) -> None:
    state = cats_state(session)
    text = json.dumps({k: payload["mode_state"][k] for k in NEW_FIELDS})
    for cid in _hidden_ids(state, _seats(session, viewer)["me"]):
        assert f'"{cid}"' not in text, f"{cid} is hidden from {viewer}"


def _check_all(session, person: str, bot: str) -> None:
    for viewer in (person, bot, None):
        payload = _view(session, viewer)
        _check_numbers(session, viewer, payload)
        _check_effects(session, payload)
        _check_no_hidden_id(session, viewer, payload)


def _claim(person: str, pile: str) -> PlayerActionRequest:
    return PlayerActionRequest(action_type="CATS_CHOOSE_PILE", player_id=person, pile_name=f"pile_{pile}")


async def _person_claims(session, person: str, bot: str, rng: random.Random) -> int:
    """At the person's claim: each disabled pile is refused with its preview reason and changes nothing,
    and the claim of an offered pile adds its preview's points to the person's total. Returns the
    number of piles the preview disabled."""
    view = _view(session, person)
    preview = view["mode_state"]["claim"]
    assert preview is not None and preview["forced"] is None
    piles = preview["piles"]
    assert list(piles) == list(C.PILES)
    offered = [p for p, entry in piles.items() if entry["reason"] is None]
    assert offered == list(C.claim_piles(cats_state(session))[0]) and len(offered) >= 2
    for pile, entry in piles.items():
        assert (entry["points"] is None) == (entry["reason"] is not None), (pile, entry)
        if entry["reason"] is None:
            continue
        before = cats_state(session)
        views = [_view(session, v) for v in (person, bot)]
        ok, reason = await session.handle_action(_claim(person, pile))
        assert (ok, reason) == (False, entry["reason"])
        assert cats_state(session) is before
        assert [_view(session, v) for v in (person, bot)] == views
    pile = rng.choice(offered)
    total = view["mode_state"]["scores"]["me"]["total"]
    ok, reason = await session.handle_action(_claim(person, pile))
    assert ok, reason
    after = _view(session, person)["mode_state"]["scores"]["me"]["total"]
    assert after == total + piles[pile]["points"], (pile, piles)
    return len(C.PILES) - len(offered)


async def _person_plays(session, person: str, rng: random.Random) -> None:
    view = _view(session, person)
    hand = view["cats"]["player"]["hand"]
    forced = (view["mode_state"]["claim"] or {}).get("forced") or {}
    snacks = {c["id"] for c in hand if c["card_type"] == "Snack"}
    assert set(forced) == snacks
    card = rng.choice(hand)
    ok, reason = await session.handle_action(
        PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=person, card_id=card["id"]))
    assert ok, reason
    last = _view(session, person)["mode_state"]["last_trick"]
    # A win with an own Snack is claimed where the preview said.
    if card["id"] in forced and last["winner"] == "me" and not last["forfeit"]:
        assert last["forced"] is not None and last["pile"] == forced[card["id"]]["pile"]


def _games():
    return [(seed, DECKS[seed % 6], DECKS[(seed + seed // 6 + 1) % 6]) for seed in range(18)]


async def test_every_state_sends_the_cores_numbers_and_each_claim_scores_its_preview():
    claims = disabled = 0
    for seed, deck0, deck1 in _games():
        session, person, bot = await _new_match(seed, deck0, deck1)
        rng = random.Random(seed)
        try:
            _check_all(session, person, bot)
            for _ in range(4 * C.ROUNDS):
                if session.is_finished:
                    break
                turn = C.to_move(cats_state(session))
                assert turn is not None and turn[0] == 0, "the person owes every move the server waits on"
                if turn[1] == C.CLAIM:
                    disabled += await _person_claims(session, person, bot, rng)
                    claims += 1
                else:
                    await _person_plays(session, person, rng)
                _check_all(session, person, bot)
            assert session.is_finished and cats_state(session).phase == C.OVER
            assert _view(session, person)["mode_state"]["claim"] is None
        finally:
            await session_manager.remove_session(session.id)
    # The 18 games met 62 of the person's claims, with 66 disabled piles among them.
    assert claims >= 20 and disabled >= 20, (claims, disabled)


async def test_sir_reginald_loafingtons_seat_has_a_nap_cap_of_8():
    session, person, bot = await _new_match(1, "Naptime Tyrants", "Couch Empire")
    try:
        mine = _view(session, person)["mode_state"]
        assert [mine["scores"][side]["nap"]["cap"] for side in ("me", "opponent")] == [8, 6]
        assert [mine["trinkets"][side]["cap"] for side in ("me", "opponent")] == [2, 3]  # Karen: 3
        theirs = _view(session, bot)["mode_state"]
        assert [theirs["scores"][side]["nap"]["cap"] for side in ("me", "opponent")] == [6, 8]
        watched = _view(session, None)["mode_state"]
        assert watched["scores"] == mine["scores"]
    finally:
        await session_manager.remove_session(session.id)


async def test_the_forced_snack_preview_names_the_pile_and_the_points_the_claim_scores(monkeypatch):
    """The person Counters with its own Snack into a Snack pile of 4: the claim is forced and costs 6."""
    seats = ({"hand": ["The Whole Roast Chicken", "Crumpet"],
              "snack": ["Tabitha", "The Brigadier", "Biscuit", "Sergeant Snuggles"]},
             {"hand": ["Tabitha"]})
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, seats=seats, seed=seed))
    session, person, bot = await _new_match(1, "Couch Empire", "Couch Empire")
    try:
        view = _view(session, person)
        assert view["cats"]["phase"] == "counter_pounce" and view["cats"]["lead_player"] == "me"
        chicken = next(c for c in view["cats"]["player"]["hand"] if c["name"] == "The Whole Roast Chicken")
        preview = view["mode_state"]["claim"]
        assert preview == {"piles": None, "forced": {chicken["id"]: {"pile": "snack", "points": -6}}}
        assert view["mode_state"]["scores"]["me"]["snack"] == {"points": 12, "cap": 5}
        ok, reason = await session.handle_action(
            PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=person, card_id=chicken["id"]))
        assert ok, reason
        after = _view(session, person)["mode_state"]
        last = after["last_trick"]
        assert (last["winner"], last["pile"], last["points"], last["forced"]) == ("me", "snack", -6, C.FORCED_BY_SNACK)
        assert after["scores"]["me"]["snack"]["points"] == 6
        assert after["scores"]["me"]["total"] == view["mode_state"]["scores"]["me"]["total"] - 6
    finally:
        await session_manager.remove_session(session.id)


async def test_after_a_trinket_pounce_the_forced_preview_claims_the_snack_alone(monkeypatch):
    """A Trinket Pounce forfeits, so the Snack is claimed alone: Snack 4 -> 5 cards scores 5, not 12."""
    seats = ({"hand": ["The Whole Roast Chicken", "Crumpet"],
              "snack": ["Tabitha", "The Brigadier", "Biscuit", "Sergeant Snuggles"]},
             {"hand": ["Window Perch"]})
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, seats=seats, seed=seed))
    session, person, bot = await _new_match(1, "Couch Empire", "Couch Empire")
    try:
        view = _view(session, person)
        chicken = next(c for c in view["cats"]["player"]["hand"] if c["name"] == "The Whole Roast Chicken")
        assert view["mode_state"]["claim"]["forced"][chicken["id"]] == {"pile": "snack", "points": -7}
        ok, reason = await session.handle_action(
            PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=person, card_id=chicken["id"]))
        assert ok, reason
        last = _view(session, person)["mode_state"]["last_trick"]
        assert (last["forfeit"], last["pile"], last["points"]) == (True, "snack", -7)
    finally:
        await session_manager.remove_session(session.id)


async def test_at_a_pounce_the_forced_preview_counts_two_copies_of_the_snack(monkeypatch):
    """Round 2: the person Pounces, so the Counter card is unknown; Snack at 1 takes 2 more for +6."""
    seats = ({"hand": ["Crumpet", "The Whole Roast Chicken"], "snack": ["Tabitha"]},
             {"hand": ["Tabitha", "Crumpet"]})
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, round=2, seats=seats, seed=seed))
    session, person, bot = await _new_match(1, "Couch Empire", "Couch Empire")
    try:
        view = _view(session, person)
        assert view["cats"]["phase"] == "pounce" and view["cats"]["lead_player"] == "opponent"
        chicken = next(c for c in view["cats"]["player"]["hand"] if c["name"] == "The Whole Roast Chicken")
        assert view["mode_state"]["claim"]["forced"] == {chicken["id"]: {"pile": "snack", "points": 6}}
    finally:
        await session_manager.remove_session(session.id)


async def test_a_full_snack_pile_forces_the_preview_into_attention(monkeypatch):
    seats = ({"hand": ["The Whole Roast Chicken", "Crumpet"],
              "snack": ["Tabitha", "The Brigadier", "Biscuit", "Sergeant Snuggles", "Lord Tufts"]},
             {"hand": ["Tabitha"]})
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, seats=seats, seed=seed))
    session, person, bot = await _new_match(1, "Couch Empire", "Couch Empire")
    try:
        preview = _view(session, person)["mode_state"]["claim"]
        assert [(f["pile"], f["points"]) for f in preview["forced"].values()] == [("attention", 0)]
    finally:
        await session_manager.remove_session(session.id)


async def test_attached_trinkets_and_marks_are_sent_for_their_seat(monkeypatch):
    """The person attaches Window Perch to Territory; the bot's Stolen Hair Tie (on Attention) is the bot's."""
    seats = ({"hand": ["Window Perch", "Crumpet"], "attached": {"attention": ["The Stolen Hair Tie"]},
              "marks": 2},
             {"hand": ["Tabitha", "Biscuit"], "attached": {"nap": ["The Heated Blanket"]}})
    monkeypatch.setattr(C, "new_game", lambda decks, seed: C.position(decks, seats=seats, seed=seed))
    session, person, bot = await _new_match(1, "Couch Empire", "Couch Empire")
    try:
        view = _view(session, person)
        perch = next(c for c in view["cats"]["player"]["hand"] if c["name"] == "Window Perch")
        ok, reason = await session.handle_action(
            PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=person, card_id=perch["id"]))
        assert ok, reason
        mode = _view(session, person)["mode_state"]
        names = {side: {p: [c["name"] for c in cards] for p, cards in mode["trinkets"][side]["piles"].items() if cards}
                 for side in ("me", "opponent")}
        assert names == {"me": {"territory": ["Window Perch"], "attention": ["The Stolen Hair Tie"]},
                         "opponent": {"nap": ["The Heated Blanket"]}}
        assert mode["marks"] == {"me": 2, "opponent": 0}
        assert _view(session, bot)["mode_state"]["marks"] == {"me": 0, "opponent": 2}
        _check_all(session, person, bot)
    finally:
        await session_manager.remove_session(session.id)


@pytest.mark.parametrize("viewer", ["person", "bot", "spectator"])
async def test_every_visible_card_sends_its_effects_and_a_hidden_card_none(viewer):
    session, person, bot = await _new_match(3, "Naptime Tyrants", "Snack Rush")
    try:
        who = {"person": person, "bot": bot, "spectator": None}[viewer]
        payload = _view(session, who)
        assert _check_effects(session, payload) >= 7  # a hand of 5 and two Commanders
        hidden = payload["cats"]["opponent"]["hand"]
        assert hidden and all(c["id"].startswith("hidden-") and "effects" not in c for c in hidden)
        commander = payload["cats"]["player"]["commander"]
        assert commander["effects"] and all("type" in e for e in commander["effects"])
    finally:
        await session_manager.remove_session(session.id)

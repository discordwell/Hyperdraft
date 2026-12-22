"""Who sits where in a served SCP match (scp.play.md break 4, SCP-8 step 1).

A person sits in the faction of the deck they pick and the bot in the other; a pick of two decks of one
faction is refused at ``/create`` with its reason, and no pick is replaced without a word. Each match is
made through the match route's ``create_match`` and started as ``/start`` starts it (``session.start_game``).
"""
from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks, HTTPException

from src.engine import scp
from src.server.models import CreateMatchRequest
from src.server.modes import scp as scp_mode
from src.server.routes import match as match_routes
from src.server.routes.match import create_match
from src.server.session import session_manager


@pytest.fixture(autouse=True)
def _quiet_server(monkeypatch):
    async def _noop(**_kwargs):
        return True
    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _noop)
    monkeypatch.setattr(scp_mode, "BOT_ACTION_PAUSE_S", 0)


def _request(**fields) -> CreateMatchRequest:
    return CreateMatchRequest(mode="human_vs_bot", game_mode="scp", ai_difficulty="medium", player_name="Person",
                              **fields)


async def _started(request: CreateMatchRequest, seed: int = 2024):
    response = await create_match(request=request, background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(seed)
    session.game.state.rng_seed = seed
    await session.start_game()
    person = response.player_id
    bot = next(p for p in session.player_ids if p != person)
    return session, person, bot


def test_a_person_who_picks_an_insurgency_deck_plays_the_insurgency_after_the_bot_foundations_first_turn():
    """Regression (scp.play.md break 4): the person sat in seat 0 as the Foundation, with the first Foundation
    deck in place of their pick, and the bot held the first Insurgency deck."""
    async def run():
        session, person, bot = await _started(_request(player_deck_id="SCP_black_lodge_cell",
                                                       ai_deck_id="SCP_site19_containment"))
        state = session.game.state
        assert scp.faction_of(state, person) == scp.INSURGENCY
        assert scp.faction_of(state, bot) == scp.FOUNDATION
        assert session.deck_id_by_player == {person: "SCP_black_lodge_cell", bot: "SCP_site19_containment"}
        assert state.objects[scp.ensure_scp_state(state, person)["identity"]].name == "Black Lodge Cell"
        assert session.game.turn_manager.turn_order == [bot, person], "the person sits in seat 1, after the Foundation"
        # The bot Foundation's first turn is over before the person is sent a state.
        assert state.turn_number == 2 and state.active_player == person
        first = session.get_client_state(person).scp
        assert first["your_turn"] and first["viewer_faction"] == scp.INSURGENCY
        assert {o["kind"] for o in first["legal"]} >= {"gain", "draw", "infiltrate", "end_turn"}
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_person_with_no_bot_pick_gets_the_other_factions_first_deck():
    async def run():
        session, person, bot = await _started(_request(player_deck_id="SCP_discordwell_gambit"))
        assert session.deck_id_by_player == {person: "SCP_discordwell_gambit", bot: "SCP_site19_containment"}
        assert scp.faction_of(session.game.state, person) == scp.INSURGENCY
        await session_manager.remove_session(session.id)
        session, person, bot = await _started(_request(player_deck_id="SCP_dr_light"))
        assert session.deck_id_by_player == {person: "SCP_dr_light", bot: "SCP_black_queen_cell"}
        assert scp.faction_of(session.game.state, person) == scp.FOUNDATION
        assert session.game.state.active_player == person and session.game.state.turn_number == 1
        await session_manager.remove_session(session.id)

    asyncio.run(run())


@pytest.mark.parametrize("person, bot, reason", [
    ("SCP_site19_containment", "SCP_blackfile_bait", "Pick the bot an Insurgency deck: you play the Foundation"),
    ("SCP_black_queen_cell", "SCP_discordwell_gambit", "Pick the bot a Foundation deck: you play the Insurgency"),
])
def test_two_decks_of_one_faction_are_refused_with_the_reason_and_leave_no_session(person, bot, reason):
    async def run():
        before = set(session_manager.sessions)
        with pytest.raises(HTTPException) as refused:
            await create_match(request=_request(player_deck_id=person, ai_deck_id=bot),
                               background_tasks=BackgroundTasks())
        assert (refused.value.status_code, refused.value.detail) == (400, reason)
        assert len(reason.split()) <= 12
        assert set(session_manager.sessions) == before

    asyncio.run(run())


def test_rematch_replays_the_persons_faction_and_both_decks():
    async def run():
        session, person, bot = await _started(_request(player_deck_id="SCP_containment_breach",
                                                       ai_deck_id="SCP_sentry_aggro"))
        again, person2, bot2 = await _started(session.match_config.model_copy(deep=True), seed=7)
        assert scp.faction_of(again.game.state, person2) == scp.INSURGENCY
        assert again.deck_id_by_player == {person2: "SCP_containment_breach", bot2: "SCP_sentry_aggro"}
        for s in (session, again):
            await session_manager.remove_session(s.id)

    asyncio.run(run())

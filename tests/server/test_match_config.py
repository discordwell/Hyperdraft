"""Rematch replays the same match, and an Ultra request that no agent can play
starts none.

Pokemon, Minecraft and Hearthstone rematched at Medium with default decks and
hero class, because the client state carried nothing of the match. Now it
carries ``match_config``, the create request as received; posting it back
makes the same match. An SCP Ultra request started an agent briefed with a
retired game, and a Cats Ultra request started one with no brief at all.
"""

from __future__ import annotations

import asyncio
import json
from collections import Counter
from unittest import mock

import pytest
from fastapi import BackgroundTasks, HTTPException

from src.server.models import CreateMatchRequest
from src.server.routes import match as match_routes
from src.server.session import session_manager


async def _no_agent(**kwargs):
    raise AssertionError(f"an Ultra agent was started: {kwargs}")


def _create(request: CreateMatchRequest):
    async def run():
        response = await match_routes.create_match(request=request, background_tasks=BackgroundTasks())
        return session_manager.get_session(response.match_id), response

    with mock.patch.object(match_routes, "_spawn_ultra_subprocess", _no_agent):
        return asyncio.run(run())


def _posted_back(session) -> CreateMatchRequest:
    """The client's view of match_config, as it would post it to /create."""
    state = json.loads(session.get_client_state(session.player_ids[0]).model_dump_json())
    return CreateMatchRequest.model_validate(state["match_config"])


def _decks(session) -> list[Counter]:
    return [Counter(cd.name for cd in session.deck_card_defs_by_player.get(pid, [])) for pid in session.player_ids]


def _hero_names(session) -> list[str]:
    players = session.game.state.players
    return [session.game.state.objects[players[pid].hero_id].name for pid in session.player_ids]


MINECRAFT = CreateMatchRequest(
    mode="human_vs_bot", game_mode="minecraft", player_name="Steve", ai_difficulty="hard",
    player_deck_id="miner", ai_deck_id="trial_chambers",
)
HEARTHSTONE = CreateMatchRequest(
    mode="human_vs_bot", game_mode="hearthstone", player_name="Jaina", ai_difficulty="hard",
    variant="stormrift", hero_class="Cryomancer",
)


@pytest.mark.parametrize("request_", [MINECRAFT, HEARTHSTONE], ids=["minecraft", "hearthstone"])
def test_match_config_is_the_request(request_):
    session, _ = _create(request_)
    assert session.get_client_state(session.player_ids[0]).match_config == request_
    assert _posted_back(session) == request_


def test_posting_match_config_back_makes_the_same_minecraft_match():
    from src.cards.minecraft import MINECRAFT_STARTER_DECKS

    first, _ = _create(MINECRAFT)
    second, _ = _create(_posted_back(first))
    assert second.ai_difficulty == first.ai_difficulty == "hard"
    requested = [Counter(cd.name for cd in MINECRAFT_STARTER_DECKS[deck]()) for deck in ("miner", "trial_chambers")]
    assert _decks(second) == _decks(first) == requested


def test_posting_match_config_back_makes_the_same_hearthstone_match():
    first, _ = _create(HEARTHSTONE)
    second, _ = _create(_posted_back(first))
    assert second.ai_difficulty == first.ai_difficulty == "hard"
    assert _hero_names(second) == _hero_names(first)
    assert _decks(second) == _decks(first)
    assert second.display_variant == "stormrift"


@pytest.mark.parametrize("mode", ["human_vs_bot", "bot_vs_bot"])
def test_an_scp_ultra_request_is_refused_before_anything_starts(mode):
    sessions_before = set(session_manager.sessions)
    with pytest.raises(HTTPException) as refused:
        _create(CreateMatchRequest(mode=mode, game_mode="scp", ai_difficulty="ultra"))
    assert refused.value.status_code == 400
    assert "Ultra" in refused.value.detail
    assert set(session_manager.sessions) == sessions_before


def test_a_cats_ultra_request_starts_no_agent():
    session, response = _create(CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty="ultra"))
    assert session.player_names[response.opponent_id] == "AI Opponent"
    assert session.ai_difficulty == "ultra"


def test_sessions_made_elsewhere_send_no_match_config():
    from src.engine import Game
    from src.server.session import GameSession

    session = GameSession(id="elsewhere", game=Game(mode="mtg"), mode="human_vs_bot")
    pid = session.add_player("Human")
    assert session.get_client_state(pid).match_config is None

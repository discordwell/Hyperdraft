"""A visitor's request starts no AI agent on the site's own login (found and turned off 2026-12-22: three of them did)."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server import agents, auto_repair
from src.server.routes import bot_game, match, spectate

ASKS = {
    "an Ultra opponent": ("/match/create", {"game_mode": "mtg", "mode": "human_vs_bot", "ai_difficulty": "ultra", "player_name": "A"}),
    "the watch page's start": ("/spectate/start", {}),
    "a Claude bot game": ("/bot-game/start", {"bot1_brain": "claude_code", "bot2_brain": "heuristic"}),
    "a bot game with an Ultra seat": ("/bot-game/start", {"bot2_difficulty": "ultra"}),
}


@pytest.fixture
def site(monkeypatch):
    """The site as it stands with nothing set, and a list of every process its server tries to start."""
    started: list = []

    async def start(*args, **kwargs):
        started.append((args, kwargs))

    monkeypatch.delenv("HYPERDRAFT_SERVER_AGENTS", raising=False)
    monkeypatch.setattr("subprocess.Popen", lambda *a, **k: started.append((a, k)))
    monkeypatch.setattr("asyncio.create_subprocess_exec", start)
    app = FastAPI()
    for routes in (match, spectate, bot_game):
        app.include_router(routes.router)
    with TestClient(app) as browser:
        yield browser, started


@pytest.mark.parametrize("who", ASKS)
def test_no_visitor_starts_an_agent(site, who):
    browser, started = site
    address, body = ASKS[who]
    answer = browser.post(address, json=body)
    assert (answer.status_code, answer.json()["detail"]) == (403, agents.REFUSED)
    assert started == []


def test_an_ordinary_opponent_is_still_served(site):
    browser, _ = site
    answer = browser.post("/match/create", json={"game_mode": "cats", "mode": "human_vs_bot", "ai_difficulty": "hard", "player_name": "A"})
    assert answer.status_code == 200, answer.text


def test_a_crash_starts_no_repair_agent_either(monkeypatch):
    monkeypatch.setenv("REPAIR_ENABLED", "true")
    monkeypatch.delenv("HYPERDRAFT_SERVER_AGENTS", raising=False)
    assert not auto_repair.is_enabled()
    monkeypatch.setenv("HYPERDRAFT_SERVER_AGENTS", "on")
    assert auto_repair.is_enabled()

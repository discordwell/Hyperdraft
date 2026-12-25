"""What a visitor can still open of the time before the table: an old match, the replays, the deck builder. And two lists that
only the server's own machine may read."""
from __future__ import annotations

import asyncio

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx import ASGITransport, AsyncClient

from src.server import replay_archive
from src.server.routes import admin, deckbuilder, match
from src.server.services import game_registry
from src.server.session import session_manager
from src.server.services.deck_storage import DeckStorageService


@pytest.fixture
def site(tmp_path, monkeypatch):
    monkeypatch.setattr(replay_archive, "ARCHIVE_DIR", tmp_path)
    monkeypatch.setattr(replay_archive, "INDEX_PATH", tmp_path / "index.json")
    app = FastAPI()
    for routes in (match, deckbuilder, admin):
        app.include_router(routes.router, prefix="/api")
    return app


@pytest.mark.parametrize("mode", ["mtg", "hearthstone", "pokemon", "yugioh", "cats", "clankers", "depths", "finance", "minecraft", "scp"])
async def test_an_old_game_opens_and_can_be_given_up(site, mode):
    """`/game/:id`, for every game."""
    async with AsyncClient(transport=ASGITransport(app=site), base_url="http://site/api/match") as browser:
        made = (await browser.post("/create", json={"game_mode": mode, "ai_difficulty": "easy", "player_name": "A"})).json()
        ident, me = made["match_id"], {"player_id": made["player_id"]}
        going = asyncio.create_task(browser.post(f"/{ident}/start"))    # for most games it answers when the match is over
        async with asyncio.timeout(20):
            while not session_manager.sessions[ident].is_started:
                await asyncio.sleep(0.005)
        state = (await browser.get(f"/{ident}/state", params=me)).json()
        assert (state["game_mode"], state["is_game_over"]) == (mode, False)
        assert (await browser.post(f"/{ident}/concede", params=me)).json()["winner"] not in (None, me["player_id"])
        assert not going.done() or going.result().status_code == 200
        going.cancel()


def test_the_replay_of_a_match_that_is_gone_opens(site):
    """`/replays` and `/replay/:id`: a finished match is read from its file."""
    site = TestClient(site)
    frames = [{"turn": n, "phase": "main", "step": "", "action": None, "state": {"turn_number": n}, "timestamp": 1.0 + n} for n in range(4)]
    replay_archive.archive_match("gone", {"game_id": "gone", "match_id": "gone", "game_mode": "pokemon", "winner": "p1", "total_turns": 4, "frames": frames})
    assert [entry["match_id"] for entry in site.get("/api/match/replays/list").json()["replays"]] == ["gone"]
    told = site.get("/api/match/gone/replay", params={"since": 1, "limit": 2}).json()
    assert told["winner"] == "p1" and [frame["turn"] for frame in told["frames"]] == [1, 2]
    assert site.get("/api/match/gone/replay/manifest").status_code == 200
    assert site.get("/api/match/never/replay").status_code == 404


def test_the_deck_builder_finds_cards_and_keeps_a_deck_for_each_game(site, tmp_path, monkeypatch):
    """`/deckbuilder`."""
    site = TestClient(site)
    monkeypatch.setattr(deckbuilder, "deck_storage", DeckStorageService(data_dir=str(tmp_path)))
    for game in game_registry.GAMES:
        card = site.get("/api/deckbuilder/cards/all", params={"game": game, "limit": 1}).json()["cards"][0]["name"]
        found = site.post("/api/deckbuilder/cards/search", json={"game": game, "query": card, "limit": 200}).json()["cards"]
        assert card in [c["name"] for c in found], game
        deck = {"game": game, "name": f"My {game}", "archetype": "", "colors": [], "description": "", "mainboard": [{"card": card, "qty": 1}], "sideboard": []}
        kept = site.post("/api/deckbuilder/decks", json=deck).json()
        assert [d["name"] for d in site.get("/api/deckbuilder/decks", params={"game": game}).json()["decks"]] == [f"My {game}"]
        assert site.get(f"/api/deckbuilder/decks/{kept['id']}").json()["mainboard"][0]["card"] == card


def test_nobody_outside_reads_who_plays_or_starts_a_training(site, monkeypatch):
    """The first list told every match and player id to whoever asked."""
    site = TestClient(site)
    train = {"game": "mtg", "iterations": 1}
    for secret in (None, "the real one"):
        for name in ("HYPERDRAFT_INTERNAL_SECRET", "HYPERDRAFT_ADMIN_SECRET"):
            monkeypatch.setenv(name, secret) if secret else monkeypatch.delenv(name, raising=False)
        for sent in ({}, {"x-internal-auth": "wrong", "x-admin-auth": "wrong"}):
            assert site.get("/api/match/ultra-pending", headers=sent).status_code == 404
            assert site.get("/api/match/codex-pending", headers=sent).status_code == 404
            assert site.post("/api/admin/train", params=train, headers=sent).status_code == 404
    assert site.get("/api/match/ultra-pending", headers={"x-internal-auth": "the real one"}).status_code == 200

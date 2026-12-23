"""Bot against bot in the old matches (``src/server/bot_room.py``): found 2026-12-22 by somebody who tried the running
server. Such a game was computed in the server's own loop, and every other page waited for it, up to 53 seconds."""
from __future__ import annotations

import asyncio
import threading

import httpx
import pytest
from fastapi import FastAPI

from src.ai import AIEngine
from src.engine import ActionType, PlayerAction
from src.server import bot_room, replay_archive
from src.server.routes import bot_game, match
from src.server.session import GameSession

MAGIC = {"game_mode": "mtg", "mode": "bot_vs_bot", "player_name": "A"}


@pytest.fixture
async def site(monkeypatch):
    monkeypatch.setattr(replay_archive, "archive_match", lambda *a: None)
    app = FastAPI()
    app.include_router(match.router)
    app.include_router(bot_game.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as browser:
        yield browser


class Thinker:
    """Every bot's thinking: the first thought lasts until ``go`` is set, and tells whether that came while it lasted."""

    def __init__(self, monkeypatch):
        self.begun, self.go, self.in_time = threading.Event(), threading.Event(), None

        def get_action(engine, player_id, state, legal_actions):
            if not self.begun.is_set():
                self.begun.set()
                self.in_time = self.go.wait(5)
            return PlayerAction(type=ActionType.PASS, player_id=player_id)

        monkeypatch.setattr(AIEngine, "get_action", get_action)


async def _until(ready) -> None:
    async with asyncio.timeout(30):
        while not ready():
            await asyncio.sleep(0.01)


async def _start(site, way: str) -> tuple[asyncio.Task, str]:
    """Set a game going by one of the two ways in; the task ends when the game does. And its address."""
    if way == "bot-game":
        known = set(bot_game.active_bot_games)
        going = asyncio.create_task(site.post("/bot-game/start", json={"delay_ms": 0}))
        await _until(lambda: going.done() or set(bot_game.active_bot_games) - known)
        return going, "/bot-game/" + "".join(set(bot_game.active_bot_games) - known)
    made = (await site.post("/match/create", json=MAGIC)).json()["match_id"]
    return asyncio.create_task(site.post(f"/match/{made}/start")), f"/match/{made}"


async def _stop(site, address: str) -> None:
    if address.startswith("/match"):
        await site.post(address + "/concede", params={"player_id": ""})
    else:
        await site.delete(address)


@pytest.mark.parametrize("way", ["bot-game", "match"])
async def test_a_page_is_answered_while_two_bots_think(site, monkeypatch, way):
    bots = Thinker(monkeypatch)
    threads, real = set(), GameSession.get_client_state

    def seen(session, player_id=None):
        threads.add(threading.get_ident())
        return real(session, player_id)

    monkeypatch.setattr(GameSession, "get_client_state", seen)
    going, address = await _start(site, way)
    await _until(bots.begun.is_set)
    looking = asyncio.create_task(site.get(address + "/state"))
    assert (await site.get("/bot-game/list")).status_code == 200
    bots.go.set()
    assert (await looking).status_code == 200
    await _stop(site, address)
    assert (await asyncio.wait_for(going, 30)).status_code == 200
    assert bots.in_time, "the page was answered only after the bot had thought"
    assert len(threads) == 1 and threading.get_ident() not in threads, "two threads read one game"


async def test_only_a_few_bot_games_run_at_a_time(site, monkeypatch):
    bots = Thinker(monkeypatch)
    games = [await _start(site, way) for way in ["bot-game", "match"] * (bot_room.AT_ONCE // 2)]
    await _until(lambda: bots.begun.is_set() and len(bot_room._playing) == bot_room.AT_ONCE)
    for way in ("bot-game", "match"):
        refused = await (await _start(site, way))[0]
        assert (refused.status_code, refused.json()["detail"]) == (429, bot_room.FULL)
    bots.go.set()
    for going, address in games:
        await _stop(site, address)
        await asyncio.wait_for(going, 30)
    going, address = await _start(site, "bot-game")
    await _stop(site, address)
    assert (await asyncio.wait_for(going, 30)).status_code == 200


@pytest.mark.parametrize("way", ["bot-game", "match"])
async def test_a_bot_game_gives_its_place_back_after_the_longest_time(site, monkeypatch, way):
    """Found 2026-12-22: four matches between two decks of 5000 lands held all four places for hours."""
    async def never_ends(session):
        await asyncio.sleep(3600)

    monkeypatch.setattr(bot_room, "LONGEST", 0.2)
    monkeypatch.setattr(GameSession, "start_game", never_ends)
    going, address = await _start(site, way)
    assert (await asyncio.wait_for(going, 30)).status_code == 200
    assert not bot_room._playing
    assert (await site.get(address + "/state")).json()["is_game_over"]


@pytest.mark.parametrize("game", ["mtg", "hearthstone"])
async def test_a_bot_match_ends_after_its_most_turns(site, monkeypatch, game):
    """Found 2026-12-22: a match between two decks of lands had no last turn, and the server's memory grew by a gigabyte
    a minute."""
    monkeypatch.setattr(bot_room, "MOST_TURNS", 2)
    made = (await site.post("/match/create", json={**MAGIC, "game_mode": game})).json()["match_id"]
    assert (await site.post(f"/match/{made}/start")).status_code == 200
    state = (await site.get(f"/match/{made}/state")).json()
    assert (state["is_game_over"], state["winner"], state["turn_number"]) == (True, None, 3)


async def test_only_the_last_bot_games_stay_in_memory(site, monkeypatch):
    """Found 2026-12-22: every bot game stayed with its whole replay until the server ended."""
    async def over_at_once(session):
        session.is_finished = True

    monkeypatch.setattr(bot_room, "KEPT", 2)
    monkeypatch.setattr(GameSession, "start_game", over_at_once)
    played = []
    for way in ("bot-game", "match", "bot-game", "match"):
        going, address = await _start(site, way)
        await asyncio.wait_for(going, 30)
        played.append(address)
    assert [(await site.get(a + "/state")).status_code for a in played] == [404, 404, 200, 200]


@pytest.mark.parametrize("address, asked", [
    ("/match/create", {**MAGIC, "player_deck": ["Forest"] * 5000}),
    ("/match/create", {**MAGIC, "player_name": "x" * 100_000}),
    ("/bot-game/start", {"bot1_deck": ["Forest"] * 5000}),
    ("/bot-game/start", {"mode": "cats", "bot1_name": "x" * 100_000}),
])
async def test_an_endless_deck_or_name_is_refused(site, address, asked):
    assert (await site.post(address, json=asked)).status_code == 422


@pytest.mark.parametrize("deck, ending", [(["Lightning Bolt"], "action"), ([], "concede")])
async def test_a_match_that_ends_at_the_opening_hand_ends_its_start_request_well(site, deck, ending):
    """The start request runs the match behind its answer: when it failed, the visitor's connection was closed under their
    next request. A deck of one card loses at the first draw; a whole one is conceded there."""
    made = (await site.post("/match/create", json={**MAGIC, "mode": "human_vs_bot", "player_deck": deck})).json()
    here, me = f"/match/{made['match_id']}", made["player_id"]
    going = asyncio.create_task(site.post(here + "/start"))
    async with asyncio.timeout(30):
        while (await site.get(here + "/choice", params={"player_id": me})).json()["pending_choice"] is None:
            await asyncio.sleep(0.01)
    if ending == "action":
        late = await site.post(here + "/action", json={"action_type": "PASS", "player_id": me})
        assert (late.status_code, late.json()["detail"]) == (400, "Game is finished")
    else:
        assert (await site.post(here + "/concede", params={"player_id": me})).status_code == 200
    assert (await asyncio.wait_for(going, 30)).status_code == 200

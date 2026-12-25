"""One visitor cannot make the site stand still for everybody else. The old boards (``/api/match``, ``/api/bot-game``) can still be asked for, by anybody.
Each test names its bug; all were found on 22 December 2026 by somebody who tried the running server."""
from __future__ import annotations

import asyncio
import json
import subprocess
import sys
import threading
from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI

from src.ai import AIEngine
from src.engine import ActionType, PlayerAction
from src.server import bot_room, replay_archive, session
from src.server.routes import bot_game, match, table
from src.server.session import GameSession
from src.table import store

MAGIC = {"game_mode": "mtg", "mode": "bot_vs_bot", "player_name": "A"}
WAYS = ["bot-game", "match"]  # the two ways to set two bots going


@pytest.fixture
async def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(replay_archive, "archive_match", lambda *a: None)
    monkeypatch.setattr(session.session_manager, "sessions", {})
    monkeypatch.setattr(table, "_seated", {})
    app = FastAPI()
    for routes in (match, bot_game, table):
        app.include_router(routes.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as browser:
        yield browser


class Thinker:
    """Every bot's thinking: the first thought lasts until ``go`` is set."""

    def __init__(self, monkeypatch):
        self.begun, self.go = threading.Event(), threading.Event()

        def get_action(engine, player_id, state, legal_actions):
            if not self.begun.is_set():
                self.begun.set()
                self.go.wait(10)
            return PlayerAction(type=ActionType.PASS, player_id=player_id)
        monkeypatch.setattr(AIEngine, "get_action", get_action)


async def until(ready) -> None:
    async with asyncio.timeout(30):
        while not ready():
            await asyncio.sleep(0.005)


async def start(site, way: str) -> tuple[asyncio.Task, str]:
    """Set a game going by one of the two ways in; the task ends when the game does. And its address."""
    if way == "bot-game":
        known = set(bot_game.active_bot_games)
        going = asyncio.create_task(site.post("/bot-game/start", json={"delay_ms": 0}))
        await until(lambda: going.done() or set(bot_game.active_bot_games) - known)
        return going, "/bot-game/" + "".join(set(bot_game.active_bot_games) - known)
    made = (await site.post("/match/create", json=MAGIC)).json()["match_id"]
    return asyncio.create_task(site.post(f"/match/{made}/start")), f"/match/{made}"


async def stop(site, going: asyncio.Task, address: str) -> None:
    await (site.post(address + "/concede", params={"player_id": ""}) if address.startswith("/match") else site.delete(address))
    assert (await asyncio.wait_for(going, 30)).status_code == 200


# A game of two bots was computed in the server's own loop, and every other page waited for it, up to 53 seconds.
async def test_a_page_is_answered_while_two_bots_think_and_only_a_few_such_games_run(site, monkeypatch):
    bots = Thinker(monkeypatch)
    games = [await start(site, way) for way in WAYS * (bot_room.AT_ONCE // 2)]
    await until(lambda: bots.begun.is_set() and len(bot_room._playing) == bot_room.AT_ONCE)
    assert (await site.get("/bot-game/list")).status_code == 200 and not bots.go.is_set()
    for way in WAYS:
        assert (await (await start(site, way))[0]).status_code == 429
    bots.go.set()
    for going, address in games:
        assert (await site.get(address + "/state")).status_code == 200
        await stop(site, going, address)
    await stop(site, *await start(site, "bot-game"))


# Four matches between two decks of 5000 lands held all four places for hours; and one had no last turn, while the memory grew by a gigabyte a minute.
@pytest.mark.parametrize("way", WAYS)
async def test_a_bot_game_ends_after_its_longest_time_and_after_its_most_turns(site, monkeypatch, way):
    if way == "match":
        monkeypatch.setattr(bot_room, "MOST_TURNS", 2)
    else:
        async def never_ends(_):
            await asyncio.sleep(3600)
        monkeypatch.setattr(bot_room, "LONGEST", 0.1)
        monkeypatch.setattr(GameSession, "start_game", never_ends)
    going, address = await start(site, way)
    assert (await asyncio.wait_for(going, 30)).status_code == 200
    state = (await site.get(address + "/state")).json()
    assert state["is_game_over"] and state["winner"] is None and not bot_room._playing


# Every bot game stayed with its whole replay until the server ended, and so did every old match, played or not.
async def test_only_the_last_old_matches_and_bot_games_stay_in_memory(site, monkeypatch):
    async def over_at_once(one):
        one.is_finished = True
    monkeypatch.setattr(session, "SESSIONS_MOST", 3)
    monkeypatch.setattr(bot_room, "KEPT", 2)
    with monkeypatch.context() as now:
        now.setattr(GameSession, "start_game", over_at_once)
        played = []
        for way in WAYS * 2:
            going, address = await start(site, way)
            await asyncio.wait_for(going, 30)
            played.append(address)
        assert [(await site.get(a + "/state")).status_code for a in played] == [404, 404, 200, 200]
    session.session_manager.sessions.clear()

    async def made() -> str:
        return (await site.post("/match/create", json={"game_mode": "hearthstone"})).json()["match_id"]
    first = await made()
    going = asyncio.create_task(site.post(f"/match/{first}/start"))
    await until(lambda: session.session_manager.sessions[first].is_started)
    waiting = [await made() for _ in range(4)]
    assert list(session.session_manager.sessions) == [first, *waiting[-2:]], "those being played go last"
    session.session_manager.sessions[first].finish_match()
    await asyncio.wait_for(going, 30)


# Every match on the table stayed for an hour, so a visitor who went on asking for new ones filled the memory within minutes.
async def test_quiet_matches_on_the_table_leave_memory_and_open_again_from_the_disk(site, monkeypatch):
    monkeypatch.setattr(table, "SEATED_MOST", 2)

    async def opened() -> str:
        return (await site.post("/table", json={"game": "cats"})).json()["id"]
    ids = [await opened() for _ in range(4)]
    assert len(table._seated) == 4, "a match somebody has just asked about stays, however many there are"
    for one in ids:
        table._seated[one].asked -= table.QUIET_S + 1
        if (driver := table._seated[one].driver) is not None:
            await driver
    ids.append(await opened())
    assert list(table._seated) == ids[2:]
    assert (await site.get(f"/table/{ids[0]}")).json()["id"] == ids[0]


@pytest.mark.parametrize("address, asked", [("/match/create", {**MAGIC, "player_deck": ["Forest"] * 5000}), ("/bot-game/start", {"mode": "cats", "bot1_name": "x" * 100_000})])
async def test_an_endless_deck_or_name_is_refused(site, address, asked):
    assert (await site.post(address, json=asked)).status_code == 422


# The server took two minutes to come up when it read every card set first; and Clankers read its cards for the first with no lock, so whoever came
# second found half of them.
START = """
import json, os, sys, threading
import src.server.main
big = [n for n, m in sys.modules.items() if n.startswith("src.cards.") and not n.endswith("interceptor_helpers") and getattr(m, "__file__", "") and
       (os.path.getsize(m.__file__) > 100_000 or n.startswith("src.cards.mtg"))]
from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match
broke = []
def first(game, ready):
    ready.wait()
    try:
        rules = table_game(game)
        decks = rules.first_match()
        seat = rules.seat_for(decks[0]) or 0
        Match("0" * 16, Setup(game, decks if seat == 0 else decks[::-1], seat, "regular", 1))
    except Exception as e:
        broke.append(f"{game}: {e!r}")
for game in GAME_IDS:
    ready = threading.Barrier(4)
    several = [threading.Thread(target=first, args=(game, ready)) for _ in range(4)]
    for one in several: one.start()
    for one in several: one.join()
print("SEEN " + json.dumps([big, broke]))
"""


def test_the_server_starts_without_reading_a_card_and_several_may_be_the_first_to_open_a_game():
    run = subprocess.run([sys.executable, "-c", START], cwd=Path(__file__).resolve().parents[2], capture_output=True, text=True, timeout=300)
    assert run.returncode == 0, run.stderr[-3000:]
    assert json.loads(run.stdout.split("SEEN ", 1)[1]) == [[], []]

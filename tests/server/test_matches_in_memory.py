"""How many matches the server holds in memory. Found 2026-12-22: every old match somebody made, played or not, stayed
until the server ended, and every match on the table for an hour, so a visitor who went on asking for new ones filled the
memory within minutes."""
from __future__ import annotations

import asyncio

import httpx
import pytest
from fastapi import FastAPI

from src.server import replay_archive, session
from src.server.routes import match, table
from src.table import store


@pytest.fixture
async def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(replay_archive, "archive_match", lambda *a: None)
    monkeypatch.setattr(session.session_manager, "sessions", {})
    monkeypatch.setattr(table, "_seated", {})
    app = FastAPI()
    app.include_router(match.router)
    app.include_router(table.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as browser:
        yield browser


async def test_old_matches_make_room_and_those_being_played_go_last(site, monkeypatch):
    monkeypatch.setattr(session, "SESSIONS_MOST", 3)

    async def made() -> str:
        return (await site.post("/match/create", json={"game_mode": "hearthstone"})).json()["match_id"]

    async def played() -> tuple[str, asyncio.Task]:
        one = await made()
        going = asyncio.create_task(site.post(f"/match/{one}/start"))
        async with asyncio.timeout(30):
            while not session.session_manager.sessions[one].is_started:
                await asyncio.sleep(0.01)
        return one, going

    first, going = await played()
    waiting = [await made() for _ in range(4)]
    assert list(session.session_manager.sessions) == [first, *waiting[-2:]]
    others = [await played() for _ in range(3)]
    assert list(session.session_manager.sessions) == [one for one, _ in others]
    assert (await asyncio.wait_for(going, 30)).status_code == 200, "the forgotten match's game still runs"
    for one in session.session_manager.sessions.values():
        one.finish_match()
    await asyncio.wait_for(asyncio.gather(*(task for _, task in others)), 30)


async def test_quiet_matches_on_the_table_leave_memory_and_open_again_from_the_disk(site, monkeypatch):
    monkeypatch.setattr(table, "SEATED_MOST", 2)
    ids = [(await site.post("/table", json={"game": "cats"})).json()["id"] for _ in range(4)]
    assert len(table._seated) == 4, "a match somebody has just asked about stays, however many there are"
    for one in ids:
        table._seated[one].asked -= table.QUIET_S + 1
        if (driver := table._seated[one].driver) is not None:
            await driver
    ids.append((await site.post("/table", json={"game": "cats"})).json()["id"])
    assert list(table._seated) == ids[2:]
    assert (await site.get(f"/table/{ids[0]}")).json()["id"] == ids[0]

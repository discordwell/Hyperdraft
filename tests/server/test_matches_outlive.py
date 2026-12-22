"""The site is put up anew many times a day while people play: a match goes on from the board they saw."""
from __future__ import annotations

import random

import httpx
import pytest
from fastapi import FastAPI

from src.server.routes import table
from src.table import store
from tests.table.test_match import GAMES


@pytest.fixture
async def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(table, "_seated", {})
    app = FastAPI()
    app.include_router(table.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as browser:
        yield browser


def possible(page: dict) -> list[str]:
    return [m["id"] for m in page["moves"] if not m["why_not"]]


@pytest.mark.parametrize("game", GAMES)
async def test_what_the_page_was_told_is_there_after_a_restart(site, game):
    """The bot's turn was written down only when it was over: a server that ended in the middle of it forgot moves
    somebody had watched, and the bot then thought of others (2026-12-22)."""
    page, rng, told = (await site.post("/table", json={"game": game, "level": "regular", "seed": 4})).json(), random.Random(4), []
    for _ in range(25):
        told += page["steps"]
        kept, _ = store.load(page["id"])
        assert [(s.n, s.label, s.kind) for s in kept.steps[:len(told)]] == [(s["n"], s["label"], s["kind"]) for s in told]
        if page["over"]:
            break
        page = (await site.get(f"/table/{page['id']}", params={"since": page["last"], "wait": 20}) if page["turn"] == "foe" else
                await site.post(f"/table/{page['id']}/move", json={"move": rng.choice(possible(page)), "at": page["last"]})).json()

"""The site is put up anew many times a day while people play: a match goes on from the board they saw."""
from __future__ import annotations

import asyncio
import random
import time

import httpx
import pytest
from fastapi import FastAPI

from src.server.routes import table
from src.table import store
from src.table.match import Match, Stale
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


@pytest.mark.parametrize("game", GAMES)
async def test_a_match_that_cannot_go_on_says_so_and_its_decks_are_dealt_again(site, game, monkeypatch):
    page = (await site.post("/table", json={"game": game, "level": "regular", "seed": 6})).json()
    if (driver := table._seated[page["id"]].driver) is not None:
        await driver
    table._seated.clear()

    def refused(*_a, **_k):
        raise Stale("other rules")
    with monkeypatch.context() as changed:
        changed.setattr(Match, "replay", refused)
        changed.setattr(Match, "stood", refused)
        assert (await site.get(f"/table/{page['id']}")).status_code == 410
    anew = (await site.post(f"/table/{page['id']}/again", json={})).json()
    assert anew["id"] != page["id"] and anew["decks"] == page["decks"] and anew["level"] == page["level"]


async def test_many_who_ask_at_once_for_a_match_that_is_being_taken_up_get_the_same_one(site, monkeypatch):
    """A page asks again after twenty seconds without an answer, and a long match of Magic takes a while to play again."""
    page = (await site.post("/table", json={"game": "cats", "seed": 2})).json()
    if (driver := table._seated[page["id"]].driver) is not None:
        await driver
    table._seated.clear()
    loads, load = [], store.load
    monkeypatch.setattr(store, "load", lambda *a: (loads.append(a), time.sleep(0.2), load(*a))[2])
    pages = [answer.json() for answer in await asyncio.gather(*(site.get(f"/table/{page['id']}") for _ in range(5)))]
    assert len(loads) == 1 and all(p["last"] == pages[0]["last"] for p in pages)

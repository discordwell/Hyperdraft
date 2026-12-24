"""The site is put up anew many times a day while people play: a match goes on from the board they saw."""
from __future__ import annotations

import asyncio
import json
import random
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI

from src.server import guests, openings
from src.server.routes import table
from src.table import store
from src.table.match import UPDATED, Match, Stale
from tests.table.test_match import GAMES, begin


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


def test_a_match_of_before_positions_were_kept_says_that_the_game_was_updated(tmp_path):
    """Its moves are all there is, and under other cards they lead to another board: those of Depths did, without a word
    (2026-12-22)."""
    match = begin("depths", 4)
    match.id = "3" * 16
    match.act(next(a.id for a in match.legal() if not a.disabled_reason))
    store.save(match, tmp_path)
    path = tmp_path / f"{match.id}.json"
    record = json.loads(path.read_text())
    path.write_text(json.dumps({k: record[k] for k in ("id", "setup", "log", "guest", "faults", "over")}))
    kept, _ = store.load(match.id, tmp_path)
    assert [s.label for s in kept.steps] == [*(s.label for s in match.steps), UPDATED]
    assert kept.board() == match.board() and kept.undo_refusal == match.undo_refusal
    store.save(kept, tmp_path)
    again, _ = store.load(match.id, tmp_path)
    assert [s.label for s in again.steps] == [s.label for s in kept.steps] and again.board() == match.board()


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


async def test_of_two_saves_at_once_the_newer_is_what_the_page_is_told(monkeypatch):
    """Where the bot's step added nothing to read, the older of two saves that came back last was told: the page said "their
    turn" on the person's own (2026-12-22)."""
    match = begin("hearthstone", 3)
    seated, older = table.Seated(match), match.now
    with match._hand_on:
        match._publish()  # as after a step with nothing to read
    came = iter([(0.3, older), (0.0, match.now)])

    def save(*_):
        after, standing = next(came)
        time.sleep(after)
        return standing
    monkeypatch.setattr(store, "save", save)
    first = asyncio.create_task(seated.save())
    await asyncio.sleep(0.05)
    await seated.save()
    await first
    assert seated.now is match.now


def test_a_long_move_in_one_match_holds_up_the_saving_of_no_other(tmp_path):
    slow, quick = begin("cats", 1), begin("hearthstone", 1)
    slow.id, quick.id = "0" * 16, "1" * 16
    with ThreadPoolExecutor(2) as pool:
        with slow._hand_on:
            waits = pool.submit(store.save, slow, tmp_path)
            time.sleep(0.1)
            assert pool.submit(store.save, quick, tmp_path).result(timeout=20) is quick.now
            assert not waits.done()
        waits.result(timeout=20)


def test_a_disk_that_was_full_for_a_moment_spoils_no_file(tmp_path, monkeypatch):
    """The file that says which match a guest's code sits in stayed behind empty, and the code never worked again."""
    match, guest = begin("hearthstone", 2), {"code": "ABCD-1234"}
    match.id = "2" * 16
    write = Path.write_text

    def full(path, text, *a, **k):
        write(path, text[:20], *a, **k)
        raise OSError("No space left on device")
    for stem in (guest["code"], match.id):  # what cannot be written
        with monkeypatch.context() as now:
            now.setattr(Path, "write_text", lambda path, *a, **k: (full if path.stem == stem else write)(path, *a, **k))
            with pytest.raises(OSError):
                store.save(match, tmp_path, guest)
        assert store.sits_at(guest["code"], tmp_path) == {}
    store.save(match, tmp_path, guest)
    assert store.sits_at(guest["code"], tmp_path) == {"match": match.id}
    kept, _ = store.load(match.id, tmp_path)
    assert [s.label for s in kept.steps] == [s.label for s in match.steps]


async def test_a_visiting_ai_and_the_person_go_on_after_a_deploy_that_changed_the_cards(site, monkeypatch):
    page = (await site.post("/table", json={"game": "hearthstone", "guest": "foe", "level": "regular", "seed": 4})).json()
    code, match = page["guest"]["code"], page["id"]
    await guests.sit(code, "Claude")
    for turn in range(3):
        with monkeypatch.context() as changed:
            if turn:  # the server comes back under other rules
                table._seated.clear()
                changed.setattr(Match, "replay", lambda *_a, **_k: (_ for _ in ()).throw(Stale("other rules")))
            page = (await site.get(f"/table/{match}")).json()
            while page["turn"] == "you":
                last = [m for m in page["moves"] if not m["why_not"]][-1]["id"]
                page = (await site.post(f"/table/{match}/move", json={"move": last, "at": page["last"]})).json()
            assert page["guest"]["name"] == "Claude" and page["guest"]["code"] is None  # it opens the seat, and is told until somebody sits
            chair = table._seated[match].guest
            assert "YOUR MOVE" in await guests.look(code)
            while chair.mine:
                left = [m for m in chair.match.legal(chair.seat) if not m.disabled_reason]
                assert chair.match.act(left[-1].id, chair.seat) is None
            await table._seated[match].save()


@pytest.mark.parametrize("text", ("", '{"id":"2222', "[]", "7", '{"name":"another program"}', '{"setup":{"game":"cats"},"log":[]}'))
async def test_a_file_that_is_no_match_of_ours_is_told_in_words(site, text, tmp_path):
    """The page, "Deal the same decks again" and a visiting AI got a bare 500 (2026-12-22)."""
    match, code = "2" * 16, "BCDF-2345"
    (tmp_path / f"{match}.json").write_text(text)
    assert (await site.get(f"/table/{match}")).status_code == 410
    again = await site.post(f"/table/{match}/again", json={})
    assert again.status_code == 404 and again.json()["detail"]
    store.sit(code, match=match)
    assert "changed too much" in await guests.look(code)
    (tmp_path / f"{code}.json").write_text(text)
    assert "No seat has that code" in await guests.look(code)


async def test_one_address_opens_only_so_many_matches_in_an_hour(site, monkeypatch):
    monkeypatch.setattr(openings, "AN_HOUR", 2)
    monkeypatch.setattr(openings, "_opened", Counter())
    ours = {"game": "cats", "level": "regular"}

    async def opened(**headers) -> int:
        return (await site.post("/table", json=ours, headers=headers)).status_code
    one = {"X-Forwarded-For": "9.9.9.9, 192.0.2.1"}  # what a visitor writes there himself stands before what the proxy adds
    assert [await opened(**one), await opened(**{"X-Forwarded-For": "192.0.2.1"}), await opened(**one)] == [200, 200, 429]
    assert await opened(**{"X-Forwarded-For": "192.0.2.2"}) == 200
    assert [await opened() for _ in range(3)] == [200] * 3, "a robot on the machine itself"

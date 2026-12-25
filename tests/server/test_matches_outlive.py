"""The site is put up anew many times a day while people play: a match goes on from the board they saw (the owner, ADDENDUM 11). Asked by the address a
page asks; what a match keeps on the disk is tests/table/test_a_match_outlives_an_update.py. Each test names its bug (December 2026)."""
from __future__ import annotations

import asyncio
import json
import random
import threading
from concurrent.futures import ThreadPoolExecutor

import httpx
import pytest
from fastapi import FastAPI

from src.server import guests
from src.server.routes import table
from src.table import store
from src.table.match import UPDATED, Match, Stale
from tests.table.matches import GAMES, _Random, begin, enabled


@pytest.fixture
async def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(table, "_seated", {})
    monkeypatch.setattr("src.table.match.on_the_clock", lambda bot, clock: _Random(1))  # nobody thinks here
    app = FastAPI()
    app.include_router(table.router)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://site", timeout=60) as browser:
        yield browser


def possible(page: dict) -> list[str]:
    return [m["id"] for m in page["moves"] if not m["why_not"]]


async def restarted(match_id: str) -> None:
    if (driver := table._seated[match_id].driver) is not None:
        await driver
    table._seated.clear()


# 22: the bot's turn was written down only when it was over: a server that ended in the middle of it forgot moves somebody had watched, and the bot then
# thought of others.
@pytest.mark.parametrize("game", GAMES)
async def test_what_the_page_was_told_is_there_after_a_restart(site, game):
    page, rng, told = (await site.post("/table", json={"game": game, "level": "regular", "seed": 4})).json(), random.Random(4), []
    for _ in range(15):
        told += page["steps"]
        kept, _ = store.load(page["id"])
        assert [(s.n, s.label, s.kind) for s in kept.steps[:len(told)]] == [(s["n"], s["label"], s["kind"]) for s in told]
        if page["over"]:
            break
        page = (await site.get(f"/table/{page['id']}", params={"since": page["last"], "wait": 20}) if page["turn"] == "foe" else
                await site.post(f"/table/{page['id']}/move", json={"move": rng.choice(possible(page)), "at": page["last"]})).json()


# 22: of a match written down before positions were kept its moves are all there is, and under other cards they lead to another board: those of Depths did,
# without a word.
def test_a_match_of_before_positions_were_kept_says_that_the_game_was_updated(tmp_path):
    match = begin("depths", 4)
    match.act(enabled(match)[0].id)
    store.save(match, tmp_path)
    path = tmp_path / f"{match.id}.json"
    record = json.loads(path.read_text())
    path.write_text(json.dumps({k: record[k] for k in ("id", "setup", "log", "guest", "faults", "over")}))
    kept, _ = store.load(match.id, tmp_path)
    assert [s.label for s in kept.steps] == [*(s.label for s in match.steps), UPDATED] and kept.board() == match.board()


# A match that cannot go on says so, and its decks can be dealt again. 22: over a file that was cut off the page, "Deal the same decks again" and a
# visiting AI got a bare 500.
@pytest.mark.parametrize("game", GAMES)
async def test_a_match_that_cannot_go_on_says_so_and_its_decks_are_dealt_again(site, game, monkeypatch):
    page = (await site.post("/table", json={"game": game, "level": "regular", "seed": 6})).json()
    await restarted(page["id"])

    def refused(*_a, **_k):
        raise Stale("other rules")
    with monkeypatch.context() as changed:
        changed.setattr(Match, "replay", refused)
        changed.setattr(Match, "stood", refused)
        assert (await site.get(f"/table/{page['id']}")).status_code == 410
    anew = (await site.post(f"/table/{page['id']}/again", json={})).json()
    assert anew["id"] != page["id"] and anew["decks"] == page["decks"] and anew["level"] == page["level"]


@pytest.mark.parametrize("text", ("", '{"id":"2222', "[]", '{"name":"another program"}', '{"setup":{"game":"cats"},"log":[]}'))
async def test_a_file_that_is_no_match_of_ours_is_told_in_words(site, text, tmp_path):
    match, code = "2" * 16, "BCDF-2345"
    (tmp_path / f"{match}.json").write_text(text)
    assert (await site.get(f"/table/{match}")).status_code == 410
    again = await site.post(f"/table/{match}/again", json={})
    assert again.status_code == 404 and again.json()["detail"]
    store.sit(code, match=match)
    assert "changed too much" in await guests.look(code)
    (tmp_path / f"{code}.json").write_text(text)
    assert "No seat has that code" in await guests.look(code)


# A page asks again after twenty seconds without an answer, and a long match of Magic takes a while to be taken up: all get the same match.
async def test_many_who_ask_at_once_for_a_match_that_is_being_taken_up_get_the_same_one(site):
    page = (await site.post("/table", json={"game": "cats", "seed": 2})).json()
    await restarted(page["id"])
    assert len({id(seated) for seated in await asyncio.gather(*(table._at(page["id"]) for _ in range(5)))}) == 1


# 22: where the bot's step added nothing to read, the older of two saves that came back last was told: the page said "their turn" on the person's own.
async def test_of_two_saves_at_once_the_newer_is_what_the_page_is_told(monkeypatch):
    match, newer_is_told = begin("hearthstone", 3), threading.Event()
    seated, older = table.Seated(match), match.now
    with match._hand_on:
        match._publish()  # as after a step with nothing to read
    came = iter([lambda: newer_is_told.wait(20) and older, lambda: match.now])
    monkeypatch.setattr(store, "save", lambda *_: next(came)())
    first = asyncio.create_task(seated.save())
    await asyncio.sleep(0.02)
    await seated.save()
    newer_is_told.set()
    await first
    assert seated.now is match.now


# A long move in one match holds up the saving of no other.
def test_a_long_move_in_one_match_holds_up_the_saving_of_no_other(tmp_path):
    slow, quick = begin("cats", 1), begin("hearthstone", 1)
    slow.id, quick.id = "0" * 16, "1" * 16
    with ThreadPoolExecutor(2) as pool:
        with slow._hand_on:
            waits = pool.submit(store.save, slow, tmp_path)
            assert pool.submit(store.save, quick, tmp_path).result(timeout=20) is quick.now and not waits.done()
        waits.result(timeout=20)


# A visiting AI and the person across from it go on after a deploy that changed the cards.
async def test_a_visiting_ai_and_the_person_go_on_after_a_deploy_that_changed_the_cards(site, monkeypatch):
    page = (await site.post("/table", json={"game": "hearthstone", "guest": "foe", "level": "regular", "seed": 4})).json()
    code, match = page["guest"]["code"], page["id"]
    monkeypatch.setattr(guests, "GLANCE_S", 0.1)
    await guests.sit(code, "Claude")
    for turn in range(2):
        with monkeypatch.context() as changed:
            if turn:  # the server comes back under other rules
                table._seated.clear()
                changed.setattr(Match, "replay", lambda *_a, **_k: (_ for _ in ()).throw(Stale("other rules")))
            page = (await site.get(f"/table/{match}")).json()
            while page["turn"] == "you":
                page = (await site.post(f"/table/{match}/move", json={"move": possible(page)[-1], "at": page["last"]})).json()
            assert page["guest"]["name"] == "Claude" and page["guest"]["code"] is None  # it opens the seat, and is told until somebody sits
            chair = table._seated[match].guest
            assert "YOUR MOVE" in await guests.look(code)
            while chair.mine:
                assert chair.match.act(enabled(chair.match, chair.seat)[-1].id, chair.seat) is None
            await table._seated[match].save()

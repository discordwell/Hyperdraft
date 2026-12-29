"""A whole draft over HTTP: packs, deck, three matches and the record. Nothing of it is lost when the server starts anew."""
from __future__ import annotations

import shutil
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from src.ai.draft import run as runs
from src.cards.cube import BENCH
from src.server import guests
from src.server.main import app
from src.server.routes import draft, table
from src.table import drafting, store


@pytest.fixture(scope="module")
def site():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def client(site, tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "GLANCE_S", 0.0)
    monkeypatch.setattr(guests, "WAIT_S", 0.2)
    restart()
    return site


def restart():
    draft.kept.open.clear()
    table._seated.clear()


def first(page: dict) -> dict:
    """What the page sends when the first cards of the pack are taken."""
    return {"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}


@pytest.fixture(scope="module")
def picked(site, tmp_path_factory):
    """A draft whose packs are empty, as it lies on the disk."""
    folder, was = tmp_path_factory.mktemp("picked"), store.FOLDER
    store.FOLDER = folder
    page = site.post("/api/draft", json={"seed": 5}).json()
    while page["phase"] == "pick":
        page = site.post(f"/api/draft/{page['id']}/pick", json=first(page)).json()
    store.FOLDER = was
    return page, folder


@pytest.fixture
def run(client, picked, tmp_path):
    """(the page, its address) of that draft."""
    shutil.copytree(picked[1], tmp_path, dirs_exist_ok=True)
    return picked[0], f"/api/draft/{picked[0]['id']}"


def end(c: TestClient, match: str, won: bool | None) -> None:
    """The match is won, lost, or it broke."""
    seat = c.portal.call(table._at, match)
    if won is None:
        seat.match.break_off()
    else:
        seat.match.concede(next(s for s in seat.match.seats if (s != seat.match.you) == won))
    c.portal.call(seat.save)


def test_the_packs_go_on_after_a_restart_and_a_second_tap_takes_nothing(client):
    page = client.post("/api/draft", json={"seed": 5}).json()
    address, held = f"/api/draft/{page['id']}", []
    while page["phase"] == "pick" and page["picks"]["made"] < 14:
        again = len(held) % 7 >= 4      # a pack comes back after four picks: what the three took out of it is told
        assert sorted(page["gone"]) == sorted(set(held[-4][0]) - set(held[-4][1]) - set(page["pack"]) if again else [])
        ask = first(page)
        held.append((page["pack"], ask["cards"]))
        after = client.post(f"{address}/pick", json=ask).json()
        assert after["pool"] == page["pool"] + ask["cards"] and client.post(f"{address}/pick", json=ask).json() == after
        page = after
    restart()
    assert client.get(address).json() == page


def test_three_matches_with_a_prize_and_a_record_whenever_the_server_starts_anew(client, run):
    page, address = run
    assert client.post(f"{address}/deck", json={"spells": ["Black Lotus"], "lands": {}}).status_code == 409
    client.post(f"{address}/deck", json={"spells": page["pool"][:20], "lands": {"W": 9}})
    assert client.post(f"{address}/play").status_code == 409, "too small"
    client.post(f"{address}/deck", json={**page["deck"], "by_hand": True})
    for n, won in enumerate((True, False, True)):
        page = client.post(f"{address}/play").json()
        match = page["match"]
        assert client.post(f"{address}/play").json()["match"] == match, "a second press deals no second match"
        restart()
        # Its prizes came back from the disk as a list, and the compiled rules would not deal with that (2026-12-22).
        board = client.portal.call(table._at, match).match.board()
        prizes = [page["prize"], next(row["prize"] for row in page["table"] if row["seat"] == page["matches"][-1]["foe"])]
        for side, prize in zip((board["you"], board["foe"]), prizes):
            assert side["hand_size"] == 7 + (prize is not None), "both see the card the other won last"
        end(client, match, won)
        page = client.get(address).json()
        if n == 0:      # a card of the deck that lost, once
            card = page["spoils"]["cards"][0]
            assert client.post(f"{address}/take", json={"card": "Black Lotus"}).status_code == 409
            page = client.post(f"{address}/take", json={"card": card}).json()
            assert page["prize"] == card and client.post(f"{address}/take", json={"card": card}).status_code == 409
            assert page["deck"]["by_hand"], "lands set by hand were shared out anew after the first match (a player, 2026-12-27)"
    assert page["phase"] == "over" and page["record"] == [2, 1] and len({m["foe"] for m in page["matches"]}) == 3


# The packs and what the others took were worked out from the seed at every start: with one card more in the cube the draft was
# over, and with another rating a pack came round without cards the person had seen in it (2026-12-22).
def test_a_draft_goes_on_from_the_same_pack_after_a_deploy(client, monkeypatch):
    page = client.post("/api/draft", json={"seed": 5}).json()
    address = f"/api/draft/{page['id']}"
    while page["picks"]["made"] < 5:
        page = client.post(f"{address}/pick", json=first(page)).json()
    monkeypatch.setattr(runs, "CUBE", (*runs.CUBE[3:], BENCH[0]))
    monkeypatch.setitem(runs.EYES, "regular", runs.EYES["hard"])
    path = draft.kept.folder / f"{page['id']}.json"
    path.write_text(path.read_text().replace('{"id"', '{"a_field_of_another_build": 1, "id"'))
    restart()
    assert client.get(address).json() == page
    assert client.post(f"{address}/pick", json=first(page)).json()["picks"]["made"] == 6


# A draft begun before the packs changed answered 500 at every look, and the page asked the person to try again for ever: a card on
# the bench is played on, and one that is gone altogether is said to be gone.
def test_a_draft_with_a_card_that_left_the_packs(client, run):
    page, address = run
    path = draft.kept.folder / f"{page['id']}.json"
    path.write_text(path.read_text().replace(page["deck"]["spells"][0], BENCH[0]))
    assert BENCH[0] in client.get(address).json()["pool"] and client.post(f"{address}/play").status_code == 200
    path.write_text(path.read_text().replace(BENCH[0], "A Card of Last Month"))
    restart()
    assert client.get(address).status_code == 410


# The match was given up for good, though its file was only out of reach for a moment (2026-12-22).
def test_a_draft_keeps_its_match_when_the_disk_does_not_answer(client, run, monkeypatch):
    page, address = run
    match, read = client.post(f"{address}/play").json()["match"], Path.read_text
    for away in (page["id"], match):
        def reading(path, *a, **k):
            if path.stem == away:
                raise OSError(24, "Too many open files")
            return read(path, *a, **k)
        restart()
        with monkeypatch.context() as now:
            now.setattr(Path, "read_text", reading)
            assert client.get(address).status_code == client.post(f"{address}/play").status_code == 503
        restart()
        assert client.post(f"{address}/play").json()["match"] == match


def test_a_match_that_broke_is_no_loss(client, run):
    _, address = run
    match = client.post(f"{address}/play").json()["match"]
    end(client, match, None)
    page = client.get(address).json()
    assert page["phase"] == "build" and page["record"] == [0, 0] and client.post(f"{address}/play").json()["match"] != match


# Six thousand drafts opened and never looked at again held 294 MB (2026-12-22); and one put away between a guest's call and its
# pick came back as a second copy, which wrote over the pick.
def test_drafts_nobody_goes_on_with_leave_memory_and_the_others_stay(client, monkeypatch):
    monkeypatch.setattr(draft.kept, "most", 3)
    page = client.post("/api/draft", json={"seed": 1, "guest": True}).json()
    here = client.portal.call(draft.seated, page["id"])
    for seed in range(2, 6):
        client.post("/api/draft", json={"seed": seed})
    assert client.portal.call(draft.seated, page["id"]).drafting is here.drafting
    for drafting_ in draft.kept.open.values():
        drafting_.asked -= table.QUIET_S + 1
    client.post("/api/draft", json={"seed": 6})
    assert len(draft.kept.open) <= 3
    restart()
    assert client.get(f"/api/draft/{page['id']}").json()["pack"] == page["pack"], "and it is there when somebody comes back"


# ---------------------------------------------------------------- somebody's own AI at the seat (GUESTS.md)

@pytest.fixture
def guest(client):
    """(call a tool, the draft's address, its code)."""
    page = client.post("/api/draft", json={"seed": 5, "guest": True}).json()
    code = page["guest"]["code"]

    def call(tool: str, **given) -> str:
        said = client.post("/mcp", headers={"accept": "application/json, text/event-stream"}, json={
            "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": {"code": code, **given}}}).json()
        return said["result"]["content"][0]["text"]
    return call, f"/api/draft/{page['id']}", code


# With one code from the packs through the matches. Nobody at the page moves for it, the code is told no more once it plays (with it
# one could play its seat), it is not told what the others drafted, and what it noted is kept when a match breaks off.
def test_an_ai_drafts_and_plays_with_one_code(client, guest):
    call, address, code = guest
    while (page := client.get(address).json())["phase"] == "pick":
        if page["picks"]["made"] == 1:
            assert page["guest"]["code"] is None
            assert client.post(f"{address}/pick", json=first(page)).status_code == 409
            assert "not in this pack" in call("play", moves=["Black Lotus", page["pack"][0]])
            call("sit", name="Claude"), restart()
            assert "Pack " in call("look") and client.get(address).json()["guest"]["name"] == "Claude"
        call("play", moves=page["pack"][:page["take"]])
    said = call("play", moves=["begin"]) + call("look")
    match = client.get(address).json()["matches"][-1]["match"]
    assert "Turn 1" in said and code not in client.get(address).text + client.get(f"/api/table/{match}").text
    setup = client.portal.call(table._at, match).match.setup
    mine, theirs = (setup.options["lists"][k] for k in (setup.guest, 1 - setup.guest))
    assert not [n for n in set(theirs) - set(mine) if n in said]
    call("note", text="They hold a sweeper")
    end(client, match, None)
    restart()
    assert "They hold a sweeper" in call("look") and client.get(address).json()["phase"] == "build"


def test_a_line_of_names_without_end_is_cut(guest, monkeypatch):
    call, _, _ = guest
    looked, found = [], drafting.found
    monkeypatch.setattr(drafting, "found", lambda word, names: looked.append(word) or found(word, names))
    call("try_moves", moves=["Black Lotus"] * 300)
    assert 0 < len(looked) <= 60


# Reported by a player, 2026-12-29: the tag said "Life" of eight cards of which one had to do with life.
def test_a_plan_is_named_only_with_the_cards_it_is_made_of():
    pool = ["Typhoid Rats", "Luminarch Aspirant", "Baleful Strix", "Blade Splicer", "Hypnotic Specter", "Dauthi Marauder", "Doom Blade", "Kokusho, the Evening Star"]
    assert runs.plan_of(pool) is None, "one card that gains life is no plan"
    plan = runs.plan_of([*pool, "Ajani's Pridemate"])
    assert (plan["name"], plan["cards"]) == ("Lifegain", ["Kokusho, the Evening Star", "Ajani's Pridemate"])

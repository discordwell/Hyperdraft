"""A whole draft over HTTP: packs, deck, three matches, the record, with a restart of the server at every stage."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.cards.cube import BENCH
from src.server.routes import draft, table
from src.table import store


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    app = FastAPI()
    app.include_router(table.router, prefix="/api")
    app.include_router(draft.router, prefix="/api")
    with TestClient(app) as c:
        yield c


def restart():
    draft._open.clear()
    table._seated.clear()


def begins_with_its_prize(match, page):
    """Both sides see the card the other won last: an eighth card in the first hand."""
    prizes = {row["seat"]: row["prize"] for row in page["table"]}
    board = match.board()
    for side, prize in ((board["you"], page["prize"]), (board["foe"], prizes[page["matches"][-1]["foe"]])):
        held = [board["cards"][i]["name"] for i in side["hand"]]
        assert side["hand_size"] == 7 + (prize is not None) and (prize is None or prize in held)


def test_a_run_goes_on_after_a_restart_and_ends_with_a_record(client):
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    held = []       # (the pack as it lay there, what the person took)
    while page["phase"] == "pick":
        assert len(page["pack"]) >= page["take"] and all(n in page["cards"] for n in page["pack"])
        ask = {"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}
        again = len(held) % 7 >= 4      # a pack comes back after four picks: what the three took out of it is told
        assert sorted(page["gone"]) == sorted(set(held[-4][0]) - set(held[-4][1]) - set(page["pack"]) if again else [])
        held.append((page["pack"], ask["cards"]))
        after = client.post(f"{run}/pick", json=ask).json()
        assert after["pool"] == page["pool"] + ask["cards"]
        assert client.post(f"{run}/pick", json=ask).json() == after      # a second tap picks nothing
        page = after
        if page["picks"]["made"] % 5 == 0:
            restart()
            assert client.get(run).json() == page
    assert page["size"] == 40 and len(page["pool"]) == 42 and len(page["deck"]["spells"]) >= 18
    assert client.post(f"{run}/deck", json={"spells": ["Black Lotus"], "lands": {}}).status_code == 409
    small = client.post(f"{run}/deck", json={"spells": page["pool"][:20], "lands": {"W": 9}}).json()
    assert small["size"] == 29 and client.post(f"{run}/play").status_code == 409
    client.post(f"{run}/deck", json=page["deck"])
    for n, won in enumerate((True, False, True)):
        page = client.post(f"{run}/play").json()
        assert page["phase"] == "play" and client.post(f"{run}/play").json()["match"] == page["match"]
        dealt = client.portal.call(table._at, page["match"]).match.setup
        restart()
        # Its prizes came back from the disk as a list, and the compiled rules would not deal with that (2026-12-22).
        assert store.setup_of(page["match"]) == dealt
        match = client.get(f"/api/table/{page['match']}").json()
        assert match["run"] == page["id"] and match["level"] == "regular"
        seated = client.portal.call(table._at, page["match"])
        begins_with_its_prize(seated.match, page)
        seated.match.concede(next(s for s in seated.match.seats if (s != seated.match.you) == won))
        client.portal.call(seated.save)
        page = client.get(run).json()
        if n == 0:      # a card of the deck that lost, once
            assert page["phase"] == "spoils" and client.post(f"{run}/play").status_code == 409
            assert client.post(f"{run}/take", json={"card": "Black Lotus"}).status_code == 409
            card = page["spoils"]["cards"][0]
            page = client.post(f"{run}/take", json={"card": card}).json()
            assert page["prize"] == card and page["won"] == [card] and card in page["cards"]
            assert card not in page["pool"] and client.post(f"{run}/deck", json={"spells": [card], "lands": {}}).status_code == 409
            assert client.post(f"{run}/take", json={"card": card}).status_code == 409
        assert page["phase"] == ("over" if n == 2 else "build")
    assert page["record"] == [2, 1] and len({m["foe"] for m in page["matches"]}) == 3
    assert [row["won"] + row["lost"] for row in page["table"]] == [3] * 4 and len(page["decks"]) == 3
    assert client.post(f"{run}/play").status_code == 409


def test_a_draft_goes_on_with_a_card_that_went_to_the_bench(client):
    """A draft begun before the packs changed answered 500: nobody had a rating for the card any more."""
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["phase"] == "pick":
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    path = draft._folder() / f"{page['id']}.json"
    path.write_text(path.read_text().replace(page["deck"]["spells"][0], BENCH[0]))
    restart()
    page = client.get(run)
    assert page.status_code == 200 and BENCH[0] in page.json()["pool"]
    assert client.post(f"{run}/play").status_code == 200


def test_a_draft_with_a_card_that_has_left_the_packs_says_so(client):
    """It and its match answered 500 at every look, and the page asked the person to try again for ever."""
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["phase"] == "pick":
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    match = client.post(f"{run}/play").json()["match"]
    while client.get(f"/api/table/{match}", params={"since": 999, "wait": 1}).json()["turn"] != "you":
        pass        # the other side keeps or sends back its hand, and that is written down
    gone = page["deck"]["spells"][0]
    for path in (draft._folder() / f"{page['id']}.json", store.FOLDER / f"{match}.json"):
        path.write_text(path.read_text().replace(gone, "A Card of Last Month"))
    restart()
    assert client.get(f"/api/table/{match}").status_code == 410
    assert client.get(run).status_code == 410


def test_a_draft_keeps_its_match_when_the_disk_does_not_answer(client, monkeypatch):
    """The match was given up for good, though its file was only out of reach for a moment (2026-12-22)."""
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["phase"] == "pick":
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    match = client.post(f"{run}/play").json()["match"]
    while client.get(f"/api/table/{match}", params={"since": 999, "wait": 1}).json()["turn"] != "you":
        pass
    read = Path.read_text
    for out_of_reach in (page["id"], match):
        def reading(path, *a, **k):
            if path.stem == out_of_reach:
                raise OSError(24, "Too many open files")
            return read(path, *a, **k)
        restart()
        with monkeypatch.context() as now:
            now.setattr(Path, "read_text", reading)
            assert client.get(run).status_code == client.post(f"{run}/play").status_code == 503
            assert client.get(f"/api/table/{match}").status_code == (503 if out_of_reach == match else 200)
        restart()
        assert client.post(f"{run}/play").json()["match"] == match


@pytest.fixture
def visit(tmp_path, monkeypatch):
    """The site with a visiting AI at its door: ``call`` uses a tool, ``open`` is the client of the person's page."""
    from src.server import guests
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "GLANCE_S", 0.0)
    monkeypatch.setattr(guests, "WAIT_S", 0.2)
    with TestClient(app) as c:
        def call(tool, **given):
            said = c.post("/mcp", headers={"accept": "application/json, text/event-stream"}, json={
                "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": given}}).json()
            return said["result"]["content"][0]["text"]
        yield call, c


def test_an_ai_drafts_with_one_code_from_the_packs_through_its_matches(visit):
    call, c = visit
    page = c.post("/api/draft", json={"seed": 5, "guest": True}).json()
    run, code = f"/api/draft/{page['id']}", page["guest"]["code"]
    said = call("sit", code=code, name="Claude")
    assert page["id"] not in said and c.get(run).json()["guest"]["name"] == "Claude"
    while (page := c.get(run).json())["phase"] == "pick":
        assert all(n in said for n in page["pack"])
        assert client_refused(c, run, "pick", {"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]})
        wrong = call("play", code=code, moves=["Black Lotus", page["pack"][0]])
        assert "not in this pack" in wrong and c.get(run).json()["picks"] == page["picks"]
        said = call("play", code=code, moves=[n.upper() for n in page["pack"][:page["take"]]])
        if page["picks"]["made"] % 8 == 3:
            restart()
            assert "Pack " in call("look", code=code)
    assert "nothing I know" in call("play", code=code, moves=["lands:W" + "9" * 5000])
    out, kept = page["deck"]["spells"][0], page["deck"]["spells"]
    into = next(n for n in page["pool"] if n not in kept)
    assert client_refused(c, run, "deck", page["deck"]) and client_refused(c, run, "play", None)
    call("play", code=code, moves=[f"out:{out}", f"in:{into}"])
    page = c.get(run).json()
    assert into in page["deck"]["spells"] and out not in page["deck"]["spells"] and page["size"] == 40
    for n, won in enumerate((True, False, True)):
        said = call("play", code=code, moves=[("begin", '["begin"]')[n % 2]])
        page = c.get(run).json()
        assert page["phase"] == "play" and "Turn 1" in said
        assert page["guest"]["code"] is None and code not in c.get(f"/api/table/{page['matches'][-1]['match']}").text   # a link to watch opens no seat
        call("note", code=code, text=f"Noted in match {n}")
        match = table._seated[page["matches"][-1]["match"]].match
        assert match.board()["you"]["hand_size"] == 7 + (page["prize"] is not None)
        if n == 1:
            restart()
            assert "Turn 1" in call("look", code=code)      # the same code, in the match
            match = table._seated[page["matches"][-1]["match"]].match
        seated = c.portal.call(table._at, page["matches"][-1]["match"])
        seated.match.concede(next(s for s in seated.match.seats if (s == seated.match.you) is not won))
        c.portal.call(seated.save)
        said = call("wait", code=code)
        page = c.get(run).json()
        assert page["matches"][-1]["won"] is won and f"Noted in match {n}" in said.split("The table:")[1]
        if won and n < 2:
            assert page["phase"] == "spoils" and any(n in said for n in page["spoils"]["cards"])
            call("play", code=code, moves=[page["spoils"]["cards"][0]])
            assert c.get(run).json()["prize"] == page["spoils"]["cards"][0]
    assert page["phase"] == "over" and page["record"] == [2, 1] and "The draft is over" in call("look", code=code)


def test_the_code_is_told_no_more_once_the_ai_plays_though_it_never_sat(visit):
    """The pages went on telling the code of a seat whose AI played without `sit`, and waited for it to sit down."""
    call, c = visit
    page = c.post("/api/draft", json={"seed": 5, "guest": True}).json()
    run, code = f"/api/draft/{page['id']}", page["guest"]["code"]
    call("play", code=code, moves=page["pack"][:page["take"]])
    assert (now := c.get(run).json()["guest"])["code"] is None and now["name"] == "An AI"
    while (page := c.get(run).json())["phase"] == "pick":
        call("play", code=code, moves=page["pack"][:page["take"]])
    call("play", code=code, moves=["begin"])
    match = f"/api/table/{c.get(run).json()['matches'][-1]['match']}"
    call("sit", code=code, name="Claude")       # at the match, and then its draft knows it too
    call("look", code=code)
    restart()
    assert [c.get(at).json()["guest"]["name"] for at in (match, run)] == ["Claude", "Claude"]
    assert code not in c.get(match).text + c.get(run).text
    page = c.post("/api/table", json={"game": "hearthstone", "guest": "foe", "seed": 4}).json()
    call("look", code=page["guest"]["code"])
    assert page["guest"]["code"] not in c.get(f"/api/table/{page['id']}").text


def test_a_record_of_an_older_build_tells_no_code_of_an_ai_that_has_played(visit, tmp_path):
    """It kept no name for an AI that never said one; a finished match of a draft then told the code the draft goes on with."""
    call, c = visit
    page = c.post("/api/draft", json={"seed": 5, "guest": True}).json()
    run, code = f"/api/draft/{page['id']}", page["guest"]["code"]
    while (page := c.get(run).json())["phase"] == "pick":
        call("play", code=code, moves=page["pack"][:page["take"]])
    call("play", code=code, moves=["begin"])
    drafted = f"/api/table/{c.get(run).json()['matches'][-1]['match']}"
    codes, pages = [code], [run, drafted]
    for plays in (True, False):
        page = c.post("/api/table", json={"game": "hearthstone", "guest": "you", "seed": 4}).json()
        codes.append(page["guest"]["code"])
        pages.append(f"/api/table/{page['id']}")
        if plays:
            seat = c.portal.call(table._at, page["id"])
            while not seat.guest.mine:
                call("wait", code=codes[-1])
            call("play", code=codes[-1], moves=[next(m.id for m in seat.match.legal() if not m.disabled_reason)])
    for kept in [p for p in tmp_path.rglob("*.json") if '"guest"' in p.read_text()]:
        record = json.loads(kept.read_text())
        if isinstance(record.get("guest"), dict):
            record["guest"]["name"] = None
            kept.write_text(json.dumps(record))
    restart()
    assert [c.get(at).json()["guest"]["code"] for at in pages] == [None, None, None, codes[-1]]


def test_the_page_hears_the_name_an_ai_sits_down_with(visit, monkeypatch):
    """It was told "An AI" a moment before, and a page whose own move it is asks only until the seat has a name."""
    call, c = visit
    page = c.post("/api/table", json={"game": "hearthstone", "guest": "foe", "seed": 4}).json()
    seated = c.portal.call(table._at, page["id"])
    told, tell = [], seated.tell
    monkeypatch.setattr(seated, "tell", lambda: (told.append(seated.guest.guest.name), tell()))
    call("sit", code=page["guest"]["code"], name="Claude")
    assert told and set(told) == {"Claude"}


def test_what_an_ai_noted_in_a_match_that_broke_off_is_kept(visit):
    call, c = visit
    page = c.post("/api/draft", json={"seed": 5, "guest": True}).json()
    run, code = f"/api/draft/{page['id']}", page["guest"]["code"]
    while (page := c.get(run).json())["phase"] == "pick":
        call("play", code=code, moves=page["pack"][:page["take"]])
    call("play", code=code, moves=["begin"])
    call("note", code=code, text="They hold a sweeper")
    seated = c.portal.call(table._at, c.get(run).json()["matches"][-1]["match"])
    seated.match.break_off()
    c.portal.call(seated.save)
    restart()
    assert "They hold a sweeper" in call("look", code=code) and c.get(run).json()["phase"] == "build"


def client_refused(c, run, what, body) -> bool:
    """Nobody at the page moves for the AI that sits there."""
    return c.post(f"{run}/{what}", json=body).status_code == 409


def test_a_guest_is_not_told_what_the_others_drafted(visit):
    call, c = visit
    page = c.post("/api/draft", json={"seed": 6, "guest": True}).json()
    run, code = f"/api/draft/{page['id']}", page["guest"]["code"]
    call("sit", code=code, name="Claude")
    while (page := c.get(run).json())["phase"] == "pick":
        call("play", code=code, moves=page["pack"][:page["take"]])
    said = call("play", code=code, moves=["begin"]) + call("think", code=code) + call("look", code=code)
    match = table._seated[c.get(run).json()["matches"][-1]["match"]].match
    theirs = set(match.setup.options["lists"][1 - match.setup.guest]) - set(match.setup.options["lists"][match.setup.guest])
    assert "drafted" in said and not [n for n in theirs if n in said]


@pytest.mark.parametrize("change", ["the cube", "how the others choose", "what a run keeps"])
def test_a_draft_goes_on_from_the_same_pack_after_a_deploy(client, change, monkeypatch):
    """The packs and what the others took were worked out from the seed at every start: with one card more in the cube the
    draft was over, and with another rating a pack came round without cards the person had seen in it (2026-12-22)."""
    from src.ai.draft import run as runs
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["picks"]["made"] < 9:
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    if change == "the cube":
        monkeypatch.setattr(runs, "CUBE", (*runs.CUBE[3:], BENCH[0]))
    elif change == "how the others choose":
        monkeypatch.setitem(runs.EYES, "regular", runs.EYES["hard"])
    else:
        path = draft._folder() / f"{page['id']}.json"
        path.write_text(path.read_text().replace('{"id"', '{"a_field_of_another_build": 1, "id"'))
    restart()
    assert client.get(run).json() == page
    while page["phase"] == "pick":
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    assert len(page["pool"]) == 42 and client.post(f"{run}/play").status_code == 200


def test_a_draft_match_that_broke_is_not_a_loss(client):
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["phase"] == "pick":
        page = client.post(f"{run}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    match = client.post(f"{run}/play").json()["match"]
    seated = client.portal.call(table._at, match)
    seated.match.break_off()
    client.portal.call(seated.save)
    page = client.get(run).json()
    assert page["phase"] == "build" and page["record"] == [0, 0]
    assert client.post(f"{run}/play").json()["match"] != match


def test_drafts_nobody_goes_on_with_leave_memory(client, monkeypatch):
    """Six thousand drafts opened and never looked at again held 294 MB (2026-12-22)."""
    monkeypatch.setattr(draft, "_open", type(draft._open)())
    monkeypatch.setattr(draft, "OPEN_MOST", 3)
    first = client.post("/api/draft", json={"seed": 1}).json()
    draft._open[first["id"]].asked -= table.QUIET_S + 1
    for seed in range(2, 7):
        client.post("/api/draft", json={"seed": seed})
    assert first["id"] not in draft._open and len(draft._open) == 5
    for drafting in draft._open.values():
        drafting.asked -= table.QUIET_S + 1
    assert client.get(f"/api/draft/{first['id']}").json() == first and len(draft._open) == 3


def test_a_draft_somebody_is_at_stays_in_memory(client, monkeypatch):
    """Put away between a guest's call and its pick, it came back as a second copy, and that one wrote over the pick."""
    monkeypatch.setattr(draft, "_open", type(draft._open)())
    monkeypatch.setattr(draft, "OPEN_MOST", 3)
    page = client.post("/api/draft", json={"seed": 1, "guest": True}).json()
    here = client.portal.call(draft.seated, page["id"])
    for seed in range(2, 9):
        client.post("/api/draft", json={"seed": seed})
    there = client.portal.call(draft.seated, page["id"])
    assert here.drafting is there.drafting
    here.guest.make(page["pack"][:page["take"]])
    client.portal.call(here.save)
    client.portal.call(there.save)
    restart()
    assert client.get(f"/api/draft/{page['id']}").json()["picks"]["made"] == 1


def test_a_line_of_names_without_end_is_cut(visit, monkeypatch):
    from src.table import drafting
    call, c = visit
    code = c.post("/api/draft", json={"seed": 5, "guest": True}).json()["guest"]["code"]
    call("sit", code=code, name="Claude")
    looked, found = [], drafting.found
    monkeypatch.setattr(drafting, "found", lambda word, names: looked.append(word) or found(word, names))
    call("try_moves", code=code, moves=["Black Lotus"] * 300)
    assert 0 < len(looked) <= 60

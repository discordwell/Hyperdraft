"""A whole draft over HTTP: packs, deck, three matches, the record, with a restart of the server at every stage."""
from __future__ import annotations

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

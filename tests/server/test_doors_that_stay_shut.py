"""Whatever a visitor sends, no file that is not his is read or written, no hidden card is told, and the answer is a page or a refusal in words.
Each test names its bug (December 2026)."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any
from urllib.parse import quote

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server import openings
from src.server.client_pages import add_client_pages
from src.server.routes import deckbuilder, draft, table
from src.server.services.deck_storage import DeckStorageService
from src.table import store
from src.table.game import GAME_IDS, table_game

PAGE, SECRET = "<title>the client</title>", "a login nobody may read"
JSON = {"content-type": "application/json"}


# 21: the last route joined the request's path to the client's folder, so GET /..%2f..%2fpytest.ini answered with the file, and any file the server could
# read was open to anyone. What is the client's own is served, pressed where the browser takes that.
def test_no_address_reaches_a_file_outside_the_client(tmp_path):
    client = tmp_path / "site" / "dist"
    (client / "assets").mkdir(parents=True)
    for name, text in (("index.html", PAGE), ("assets/index-1a2b.js", "start()"), ("assets/index-1a2b.js.br", "pressed"), ("../../secret.txt", SECRET)):
        (client / name).write_text(text)
    (client / "way-out.txt").symlink_to(tmp_path / "secret.txt")
    app = FastAPI()
    add_client_pages(app, client)
    up, secret = "../../secret.txt", quote(str(tmp_path / "secret.txt"))
    with TestClient(app, base_url="http://site") as browser:
        for address in ("/" + up.replace("/", "%2f"), "/" + up.replace("/", "%2F").replace("..", "%2e%2e"), "/assets/" + ("../" + up).replace("/", "%2f"), "/" + secret,
                        "/%2f" + secret.lstrip("/"), "/way-out.txt", "/a%00b", "/" + "n" * 5000):
            answer = browser.get(f"http://site{address}")
            assert SECRET not in answer.text and (answer.status_code == 404 or answer.text == PAGE), address
        assert browser.get("/draft/cats").text == PAGE and browser.get("/api/none").status_code == 404
        assert browser.get("/assets/index-1a2b.js", headers={"Accept-Encoding": "gzip"}).text == "start()"
        with browser.stream("GET", "/assets/index-1a2b.js", headers={"Accept-Encoding": "gzip, br"}) as answer:
            assert (answer.headers["content-encoding"], b"".join(answer.iter_raw())) == ("br", b"pressed")


# 21: a deck's id was put into the path as sent, so saving a deck as ../../x wrote x.json outside the deck folder, over whatever stood there.
def test_a_decks_id_that_names_another_file_reads_writes_and_deletes_nothing(tmp_path, monkeypatch):
    storage, other = DeckStorageService(str(tmp_path / "data" / "decks")), tmp_path / "other.json"
    other.write_text(SECRET)
    monkeypatch.setattr(deckbuilder, "deck_storage", storage)
    app, deck = FastAPI(), dict(name="A deck", archetype="Aggro", colors=["R"], description="", mainboard=[{"card": "Mountain", "qty": 4}])
    app.include_router(deckbuilder.router)
    with TestClient(app) as browser:
        for name in ("../../other", str(other.with_suffix("")), "a/b", "..", "", "x\0y", "n" * 65):
            assert storage.get_deck(name) is None and storage.delete_deck(name) is False, name
            assert browser.post("/deckbuilder/decks", json={**deck, "deck_id": name}).status_code == 422, name
        made = browser.post("/deckbuilder/decks", json=deck).json()
        assert browser.post("/deckbuilder/decks", json={**deck, "deck_id": made["id"]}).json()["id"] == made["id"]
    assert other.read_text() == SECRET


@pytest.fixture
def browser(tmp_path, monkeypatch):
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    with TestClient(app, raise_server_exceptions=False) as browser:
        yield browser


# 22: Kindling and the draft counted their ids down the deck list, the same in every match, and the step in which the other side takes a card names the id:
# whoever had seen a few matches knew the card. (In the other games no step tells the id of a hidden card: tests/table/test_a_visiting_ai.py.)
@pytest.mark.parametrize("game", ["kindling", "draft"])
def test_an_id_does_not_name_its_card(browser, game):
    named: dict[str, set[str]] = {}
    for seed in range(0, 24, 2):
        board = browser.post("/api/table", json={"game": game, "level": "regular", "seed": seed}).json()["steps"][0]["board"]
        for card in board["you"]["hand"]:
            named.setdefault(card, set()).add(board["cards"][card]["name"])
    assert any(len(names) > 1 for names in named.values())


ODD = ["", "../../etc/passwd", "a\0b", "x" * 5000, "\ud800", -1, 10 ** 30, None, {}, [None], {"\ud800": 1}]


# 24: an unknown deck was a bare 500 in SCP, whose decks know their side, and so was half a character in any field.
def test_whatever_a_page_sends_is_answered_with_a_page_or_a_refusal_in_words(browser):
    send = lambda at, body: browser.post(at, content=json.dumps(body).encode(), headers=JSON)
    for game in GAME_IDS:
        for ask in ({"deck": "nobody"}, {"deck": table_game(game).first_match()[0], "foe_deck": "nobody"}):
            no = send("/api/table", {"game": game, **ask})
            assert no.status_code == 400 and "nobody" in no.json()["detail"], (game, ask)
    broke = []
    for of, at, begun, usual in ((table, "/api/table", {"game": "cats", "seed": 3}, {"game": "cats", "level": "regular", "move": "x", "at": 0}),
                                 (draft, "/api/draft", {"seed": 3}, {"cards": ["x"], "made": 0, "card": "x", "spells": [], "lands": {}})):
        here = send(at, begun).json()["id"]
        for route in of.router.routes:
            at_id = lambda name: f"/api{route.path}".replace("{match_id}", name).replace("{run_id}", name)
            fields = list(route.body_field.field_info.annotation.model_fields) if "POST" in route.methods and route.body_field else []
            asks = [(at_id(here), {**{f: usual[f] for f in fields if f in usual}, field: odd}) for field in fields for odd in ODD]
            asks += [(at_id(quote(str(odd).encode("utf-8", "surrogatepass"), safe="")), usual) for odd in ODD if "{" in route.path]
            for address, body in asks:
                answer = send(address, body) if "POST" in route.methods else browser.get(address)
                if answer.status_code >= 500 or (answer.status_code >= 400 and not answer.json()["detail"]):
                    broke.append((address[:80], str(body)[:80], answer.status_code))
        assert browser.get(f"{at}/{here}").status_code == 200
    assert not broke


# 24: a body that is not understood was sent back whole.
def test_a_body_that_is_not_understood_is_not_sent_back(browser):
    for body in (b"\xff\xfe", json.dumps({"game": ["much"] * 100_000}).encode(), json.dumps({"seed": float("nan")}).encode()):
        no = browser.post("/api/table", content=body, headers=JSON)
        assert no.status_code in (400, 422) and no.json()["detail"] and len(no.content) < 4000, body[:20]


# 22: every match leaves files on the disk. What a visitor writes himself into the header stands before what the proxy adds; a robot on the machine is not counted.
def test_one_address_opens_only_so_many_matches_in_an_hour(browser, monkeypatch):
    monkeypatch.setattr(openings, "AN_HOUR", 2)
    monkeypatch.setattr(openings, "_opened", Counter())
    opened = lambda *source: browser.post("/api/table", json={"game": "cats", "level": "regular"}, headers={"X-Forwarded-For": ", ".join(source)} if source else {}).status_code
    assert [opened("9.9.9.9", "192.0.2.1"), opened("192.0.2.1"), opened("8.8.8.8", "192.0.2.1"), opened("192.0.2.2")] == [200, 200, 429, 200]
    assert [opened() for _ in range(3)] == [200] * 3

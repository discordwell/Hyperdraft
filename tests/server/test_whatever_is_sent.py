"""Whatever a page or a guest sends to a table or a draft, the answer is a page or a refusal with a sentence.

An unknown deck was a 500 in SCP, whose decks know their side (2026-12-24), and so was half a character in any field."""
from __future__ import annotations

import json
from typing import Any
from urllib.parse import quote

import pytest
from fastapi.testclient import TestClient

from src.server.routes import draft, table
from src.table import store
from src.table.game import GAME_IDS, table_game

ODD = ["", " ", "nobody", "../../etc/passwd", "a\0b", "x" * 5000, "\ud800", "%s {x}", 0, -1, 10 ** 30, 1.5, True, None, [], {}, [None], ["\ud800"], {"W": "\ud800"}, {"\ud800": 1}]


@pytest.fixture
def browser(tmp_path, monkeypatch):
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    with TestClient(app, raise_server_exceptions=False) as browser:
        yield browser


def posts(browser: TestClient, at: str, body: Any):
    return browser.post(at, content=json.dumps(body).encode(), headers={"content-type": "application/json"})


@pytest.mark.parametrize("game", GAME_IDS)
def test_a_deck_nobody_has_is_refused_with_a_sentence(browser, game):
    there = table_game(game).first_match()[0]
    for ask in ({"deck": "nobody"}, {"foe_deck": "nobody"}, {"deck": "nobody", "foe_deck": there}, {"deck": there, "foe_deck": "nobody"}):
        no = posts(browser, "/api/table", {"game": game, **ask})
        assert (no.status_code, no.json()) == (400, {"detail": "There is no deck called nobody."}), ask


def fields_of(router: Any) -> list[tuple[str, str]]:
    """Every field of every body the routes take: (the route's path, the field)."""
    return [(route.path, name) for route in router.routes if "POST" in route.methods and route.body_field
            for name in route.body_field.field_info.annotation.model_fields]


@pytest.mark.parametrize("of, at, begun, usual", [
    (table, "/api/table", {"game": "minecraft", "seed": 3}, {"game": "scp", "move": "x", "at": 0}),
    (draft, "/api/draft", {"seed": 3}, {"cards": ["x"], "made": 0, "card": "x", "spells": [], "lands": {}}),
])
def test_nothing_a_page_sends_breaks_the_server(browser, of, at, begun, usual):
    here = posts(browser, at, begun).json()["id"]
    paths, broke = fields_of(of.router), []
    assert {name for _, name in paths} >= {"level", "seed"}
    for path, field in paths:
        route = next(r for r in of.router.routes if r.path == path and "POST" in r.methods)
        body = {name: usual[name] for name in route.body_field.field_info.annotation.model_fields if name in usual}
        for odd in ODD:
            answer = posts(browser, f"/api{path}".replace("{match_id}", here).replace("{run_id}", here), {**body, field: odd})
            if answer.status_code >= 500 or (answer.status_code >= 400 and not answer.json()["detail"]):
                broke.append((path, field, repr(odd)[:40], answer.status_code))
    for route in of.router.routes:  # and in the place of its id
        for odd in ODD if "{" in route.path else ():
            name = quote(str(odd).encode("utf-8", "surrogatepass"), safe="")
            answer = browser.request(next(iter(route.methods)), f"/api{route.path}".replace("{match_id}", name).replace("{run_id}", name), json=usual)
            if answer.status_code >= 500:
                broke.append((route.path, "id", repr(odd)[:40], answer.status_code))
    assert not broke
    assert browser.get(f"{at}/{here}").status_code == 200


def test_a_body_that_is_not_understood_is_not_sent_back(browser):
    for body, kind in ((b"\xff\xfe", "text/plain"), (b"\xff\xfe", "application/json"), (json.dumps({"game": ["much"] * 100_000}).encode(), "application/json"),
                       (json.dumps({"seed": float("nan")}).encode(), "application/json")):
        no = browser.post("/api/table", content=body, headers={"content-type": kind})
        assert no.status_code in (400, 422) and no.json()["detail"] and len(no.content) < 4000, (body[:20], no.status_code)
    here = posts(browser, "/api/draft", {"seed": 3}).json()["id"]
    many = posts(browser, f"/api/draft/{here}/deck", {"cards": [], "spells": [], "lands": {f"L{i}": "x" for i in range(20_000)}})
    assert many.status_code == 422 and 1 <= len(many.json()["detail"]) <= 20

"""A deck's id becomes its file's name, and a visitor may send any id.

Regression (found 2026-12-21): the id was put into the path as sent, so saving a deck as ``../../x`` wrote ``x.json``
outside the deck folder, over whatever stood there, and reading or deleting by such an id reached the same file.
"""
# The deploy runs this file by its name and stops when it is red or gone (with test_no_agents_for_visitors.py and its neighbour): keep the name.

import json
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server.routes import deckbuilder
from src.server.services.deck_storage import DeckStorageService

DECK = dict(name="A deck", archetype="Aggro", colors=["R"], description="", mainboard=[{"card": "Mountain", "qty": 4}])


@pytest.fixture
def shelf(tmp_path: Path):
    storage = DeckStorageService(str(tmp_path / "data" / "decks"))
    other = tmp_path / "other.json"
    other.write_text('{"kept": true}')
    return storage, other


def not_ids(other: Path) -> list[str]:
    return ["../../other", str(other.with_suffix("")), "a/b", "..", "", "index", "x\0y", "n" * 65]


def test_an_id_that_names_another_file_reads_writes_and_deletes_nothing(shelf):
    storage, other = shelf
    mine = storage.save_deck(**DECK)
    for name in not_ids(other):
        assert storage.get_deck(name) is None, name
        assert storage.delete_deck(name) is False, name
        with pytest.raises(ValueError):
            storage.save_deck(**DECK, deck_id=name)
    assert json.loads(other.read_text()) == {"kept": True}
    assert [d["id"] for d in storage.list_decks()] == [mine["id"]]


def test_the_site_refuses_such_an_id_and_still_updates_a_deck_by_its_own(shelf, monkeypatch):
    storage, other = shelf
    monkeypatch.setattr(deckbuilder, "deck_storage", storage)
    app = FastAPI()
    app.include_router(deckbuilder.router)
    with TestClient(app) as browser:
        for name in not_ids(other):
            assert browser.post("/deckbuilder/decks", json={**DECK, "deck_id": name}).status_code == 422, name
        made = browser.post("/deckbuilder/decks", json=DECK).json()
        again = browser.post("/deckbuilder/decks", json={**DECK, "name": "Renamed", "deck_id": made["id"]}).json()
        assert (again["id"], again["name"]) == (made["id"], "Renamed")
    assert json.loads(other.read_text()) == {"kept": True}

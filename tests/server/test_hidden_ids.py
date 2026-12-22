"""What the page is sent about a card nobody may see must not say which card it is."""
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server.routes import table
from src.table import store


@pytest.mark.parametrize("game, deck, foe", [("kindling", "orchard", "tent"), ("draft", "WU", "BR")])
def test_an_id_does_not_name_its_card(game, deck, foe, tmp_path, monkeypatch):
    """Kindling and the draft counted their ids down the deck list, the same in every match, and the step in which the
    other side takes a card from its deck names the id: whoever had seen a few matches knew the card."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    app = FastAPI()
    app.include_router(table.router, prefix="/api")
    named: dict[str, set[str]] = {}
    with TestClient(app) as client:
        for seed in range(0, 24, 2):
            page = client.post("/api/table", json={"game": game, "deck": deck, "foe_deck": foe, "seed": seed}).json()
            board = page["steps"][0]["board"]
            for card in board["you"]["hand"]:
                named.setdefault(card, set()).add(board["cards"][card]["name"])
    assert any(len(names) > 1 for names in named.values())

"""A whole draft over HTTP: packs, deck, three matches, the record, with a restart of the server at every stage."""
from __future__ import annotations

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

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


def test_a_run_goes_on_after_a_restart_and_ends_with_a_record(client):
    page = client.post("/api/draft", json={"seed": 5}).json()
    run = f"/api/draft/{page['id']}"
    while page["phase"] == "pick":
        assert len(page["pack"]) >= page["take"] and all(n in page["cards"] for n in page["pack"])
        ask = {"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}
        after = client.post(f"{run}/pick", json=ask).json()
        assert after["pool"] == page["pool"] + ask["cards"]
        assert client.post(f"{run}/pick", json=ask).json() == after      # a second tap picks nothing
        page = after
        if page["picks"]["made"] % 5 == 0:
            restart()
            assert client.get(run).json() == page
    assert page["size"] == 40 and len(page["pool"]) == 42 and len(page["deck"]["spells"]) == 23
    assert client.post(f"{run}/deck", json={"spells": ["Black Lotus"], "lands": {}}).status_code == 409
    small = client.post(f"{run}/deck", json={"spells": page["pool"][:20], "lands": {"W": 9}}).json()
    assert small["size"] == 29 and client.post(f"{run}/play").status_code == 409
    client.post(f"{run}/deck", json=page["deck"])
    for n in range(3):
        page = client.post(f"{run}/play").json()
        assert page["phase"] == "play" and client.post(f"{run}/play").json()["match"] == page["match"]
        restart()
        match = client.get(f"/api/table/{page['match']}").json()
        assert match["run"] == page["id"] and match["level"] == "regular"
        client.post(f"/api/table/{page['match']}/concede", json={"at": 0})
        page = client.get(run).json()
        assert page["record"] == [0, n + 1] and page["phase"] == ("over" if n == 2 else "build")
    assert [row["won"] + row["lost"] for row in page["table"]] == [3] * 4 and len(page["decks"]) == 3
    assert client.post(f"{run}/play").status_code == 409

"""A deploy waits until nobody plays: what it asks counts a person's moves, and nothing else."""
import pytest
from fastapi.testclient import TestClient

from src.server import quiet
from src.server.main import app
from src.table import store

PERSON = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15"}
ROBOT = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/141.0.0.0 Safari/537.36"}


@pytest.fixture
def site(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(quiet, "_last", None)
    with TestClient(app) as browser:
        yield browser


def quiet_s(site) -> int:
    answer = site.get("/api/table/quiet")
    assert answer.status_code == 200 and list(answer.json()) == ["quiet_s"]
    return answer.json()["quiet_s"]


def test_only_what_a_person_does_ends_the_quiet(site, monkeypatch):
    assert quiet_s(site) == quiet.NOBODY_S
    match = site.post("/api/table", json={"game": "cats", "seed": 4}, headers=ROBOT).json()["id"]
    site.post("/api/table", json={"game": "cats", "guest": "foe"}, headers={"User-Agent": "curl/8.7.1"})
    site.get(f"/api/table/{match}", headers=PERSON)
    site.get("/api/table/games", headers=PERSON)
    site.get("/api/match/decks", headers=PERSON)
    assert quiet_s(site) == quiet.NOBODY_S, "a robot of ours, a script, and somebody who only looks"
    site.post(f"/api/table/{match}/preview", json={"move": "none", "at": 0}, headers=PERSON)
    assert quiet_s(site) < 60
    began = quiet._last
    monkeypatch.setattr(quiet.time, "monotonic", lambda: began + 600.5)
    assert quiet_s(site) == 600


@pytest.mark.parametrize("path, body", [("/table", {"game": "cats"}), ("/draft", {}), ("/draft/0123456789abcdef/pick", {"cards": [], "made": 0}),
                                        ("/table/0123456789abcdef/move", {"move": "x", "at": 0}), ("/table/0123456789abcdef/undo", {"at": 0}),
                                        ("/match/0123456789abcdef/action", {"action_type": "PASS", "player_id": "x"})])
def test_a_move_at_a_table_in_the_draft_and_on_an_older_board_counts(site, path, body):
    site.post(f"/api{path}", json=body, headers=PERSON)
    assert quiet_s(site) < 60

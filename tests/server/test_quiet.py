"""A deploy waits until nobody plays (the owner's rule, ADDENDUM 27: ten quiet minutes): what it asks counts a person's moves, and nothing else."""
import pytest
from fastapi.testclient import TestClient

from src.server import quiet
from src.server.main import app
from src.table import store

PERSON = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15"}
ROBOT = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/141.0.0.0 Safari/537.36"}


@pytest.mark.parametrize("path, body", [("/table", {"game": "cats"}), ("/draft/0123456789abcdef/pick", {"cards": [], "made": 0}), ("/table/0123456789abcdef/move", {"move": "x", "at": 0}),
                                        ("/match/0123456789abcdef/action", {"action_type": "PASS", "player_id": "x"})])
def test_only_what_a_person_does_ends_the_quiet(path, body, monkeypatch, tmp_path):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(quiet, "_last", None)
    with TestClient(app) as site:
        quiet_s = lambda: site.get("/api/table/quiet", headers=PERSON).json()["quiet_s"]
        for robot in (ROBOT, {"User-Agent": "curl/8.7.1"}):
            site.post(f"/api{path}", json=body, headers=robot)
        site.get("/api/table/games", headers=PERSON)
        assert quiet_s() > 24 * 3600
        site.post(f"/api{path}", json=body, headers=PERSON)
        assert quiet_s() < 60

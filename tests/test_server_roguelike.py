"""The roguelike shelf's games are served at /roguelike/<id>/ (src/server/roguelike.py).

A YARD build reads art/<style>/status.json to learn which pictures exist; the
server writes that status from the art on disk, so a bind-mounted finals
folder shows its art and a missing one leaves every picture drawn in code.
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from fastapi.testclient import TestClient

from src.server.roguelike import mount_roguelikes


def _game(root: Path) -> Path:
    game = root / "four-dollars"
    (game / "assets").mkdir(parents=True)
    (game / "index.html").write_text('<script src="./assets/index.js"></script>')
    (game / "assets" / "index.js").write_text("console.log('yard')")
    (game / "art" / "B" / "standin").mkdir(parents=True)
    # What the build's own sync-art wrote with no art on hand.
    (game / "art" / "B" / "status.json").write_text('{"style":"B","source":null,"real":{},"standins":{}}')
    return game


def _app(root: Path) -> TestClient:
    app = FastAPI()
    mount_roguelikes(app, root)

    # Stands in for main.py's SPA catch-all, registered after the games as there.
    @app.get("/{full_path:path}")
    async def spa(full_path: str):
        return PlainTextResponse("spa")

    return TestClient(app)


def test_serves_the_build_at_its_folder_url(tmp_path):
    _game(tmp_path)
    client = _app(tmp_path)

    bare = client.get("/roguelike/four-dollars", follow_redirects=False)
    assert bare.status_code == 308
    assert bare.headers["location"].endswith("/roguelike/four-dollars/")

    page = client.get("/roguelike/four-dollars/")
    assert page.status_code == 200
    assert "./assets/index.js" in page.text
    assert client.get("/roguelike/four-dollars/assets/index.js").text == "console.log('yard')"
    assert client.get("/roguelike/four-dollars/nope.js").status_code == 404
    # The shelf itself is the SPA's.
    assert client.get("/roguelike").text == "spa"


def test_art_status_lists_the_art_on_disk(tmp_path):
    art = _game(tmp_path) / "art" / "B"
    for name in ["char.augie.idle.webp", "char.augie.idle.png", "bg.district.flats.png", "manifest.json"]:
        (art / name).write_bytes(b"x")
    (art / "standin" / "rat.webp").write_bytes(b"x")

    status = _app(tmp_path).get("/roguelike/four-dollars/art/B/status.json")

    assert status.status_code == 200
    assert status.headers["cache-control"] == "no-cache"
    assert status.json() == {
        "style": "B",
        "source": "art/B",
        "real": {"char.augie.idle": "char.augie.idle.webp", "bg.district.flats": "bg.district.flats.png"},
        "standins": {"rat": "rat.webp"},
    }


def test_without_art_every_picture_is_drawn(tmp_path):
    _game(tmp_path)
    status = _app(tmp_path).get("/roguelike/four-dollars/art/B/status.json").json()
    assert status == {"style": "B", "source": None, "real": {}, "standins": {}}


def test_no_builds_no_routes(tmp_path):
    assert mount_roguelikes(FastAPI(), tmp_path / "missing") == []
    (tmp_path / "half-built").mkdir()
    assert mount_roguelikes(FastAPI(), tmp_path) == []

"""The roguelike shelf's games are served at /roguelike/<id>/ (src/server/roguelike.py).

A YARD build reads art/<style>/status.json to learn which pictures exist; the
server writes that status from the art on disk, so a bind-mounted finals
folder shows its art and a missing one leaves every picture drawn in code.
"""

import re
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from fastapi.testclient import TestClient

from src.server.cache_headers import HashedFiles
from src.server.roguelike import mount_roguelikes


def _game(root: Path) -> Path:
    game = root / "four-dollars"
    (game / "assets").mkdir(parents=True)
    (game / "index.html").write_text('<script src="./assets/index.js"></script>')
    (game / "assets" / "index.js").write_text("console.log('yard')")
    (game / "save-format.json").write_text('{"key":"yard.noir.save","v":1,"schema":9,"contentHash":"abc"}')
    (game / "wiki").mkdir()
    (game / "wiki" / "index.html").write_text("wiki")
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


# The look (docs/design/front-door-look.md, defect 2): index.html had no Cache-Control, so a browser could reuse an old
# page after a redeploy and ask for a script the new build no longer has.
def test_pages_revalidate_and_hashed_assets_keep(tmp_path):
    _game(tmp_path)
    client = _app(tmp_path)

    assert client.get("/roguelike/four-dollars/").headers["cache-control"] == "no-cache"
    assert client.get("/roguelike/four-dollars/index.html").headers["cache-control"] == "no-cache"
    assert client.get("/roguelike/four-dollars/save-format.json").headers["cache-control"] == "no-cache"
    assert client.get("/roguelike/four-dollars/assets/index.js").headers["cache-control"] == "public, max-age=31536000, immutable"

    page = client.get("/roguelike/four-dollars/")
    again = client.get("/roguelike/four-dollars/", headers={"if-none-match": page.headers["etag"]})
    assert again.status_code == 304


# The look, defect 9: behind Caddy the server sees http://, so an absolute redirect sent visitors to http.
def test_a_folder_without_its_slash_redirects_by_path(tmp_path):
    _game(tmp_path)
    client = _app(tmp_path)

    wiki = client.get("/roguelike/four-dollars/wiki?x=1", follow_redirects=False)
    assert wiki.status_code in (307, 308)
    assert wiki.headers["location"] == "/roguelike/four-dollars/wiki/?x=1"
    assert client.get("/roguelike/four-dollars/wiki/").text == "wiki"


def test_hashed_files_keep_for_a_year(tmp_path):
    (tmp_path / "index-abc.js").write_text("x")
    app = FastAPI()
    app.mount("/assets", HashedFiles(directory=str(tmp_path)))
    assert TestClient(app).get("/assets/index-abc.js").headers["cache-control"] == "public, max-age=31536000, immutable"


def test_the_mount_the_seed_and_the_deploy_name_one_art_folder():
    """Regression (Her Mark stage 1's look, 2026-12-08, defect 1): the play copy mounted final/B-frozen-acts, frozen
    before art top-up 6, so the game's new words would have stood over the old hook's pictures (the doorstep's coin
    knot) and its new pictures would have been drawn in code. The folder the container mounts, the one `make
    seed-yard-art` writes and the one deploy.sh checks are one, and it is the freeze that holds Her Mark's pictures."""
    root = Path(__file__).resolve().parent.parent
    compose = re.search(r"HYPERDRAFT_YARD_ART_PATH:-/opt/hyperdraft/art-runs/yard-noir/final/([^}]+)\}", (root / "docker-compose.prod.yml").read_text())
    make = re.search(r"^YARD_ART_FOLDER \?= (\S+)$", (root / "Makefile").read_text(), re.M)
    deploy = re.search(r'^YARD_ART_DIR="\$\{REMOTE_DIR\}/art-runs/yard-noir/final/([^"]+)"$', (root / "deploy.sh").read_text(), re.M)
    assert compose and make and deploy
    assert {compose.group(1), make.group(1), deploy.group(1)} == {"B-frozen-story3"}

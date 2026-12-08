"""The roguelike shelf's games are served at /roguelike/<id>/ (src/server/roguelike.py).

The server serves exactly the games roguelike/games.json lists, and the list
itself. A YARD build reads art/<style>/status.json to learn which pictures
exist; the server writes that status from the art on disk, read from the
finals folder the game's entry names, so a seeded folder shows its art and a
missing one leaves every picture drawn in code. A run log chunk posted beside
the page is streamed to the run log service.
"""

import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from fastapi.testclient import TestClient

from src.server.cache_headers import HashedFiles
from src.server.roguelike import mount_roguelikes


ENTRY = {"id": "four-dollars", "title": "Four Dollars", "formerly": [], "art": None}


def _list(root: Path, *games: dict) -> None:
    root.mkdir(parents=True, exist_ok=True)
    (root / "games.json").write_text(json.dumps({"games": list(games)}))


def _game(root: Path, **entry) -> Path:
    _list(root, {**ENTRY, **entry})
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


def _app(root: Path, art_root: Path | None = None, runlog: str | None = None) -> TestClient:
    app = FastAPI()
    mount_roguelikes(app, root, art_root=art_root, runlog_service=runlog)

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


def test_serves_exactly_the_listed_games_and_the_list(tmp_path):
    _game(tmp_path)
    # A build the list does not name (an old deploy's folder, a game without a pin) is not served.
    (tmp_path / "unpinned").mkdir()
    (tmp_path / "unpinned" / "index.html").write_text("unfinished")
    # A listed game whose build is missing is not served, and not listed: its row's Play would open a blank page.
    _list(tmp_path, ENTRY, {**ENTRY, "id": "lost"})
    client = _app(tmp_path)

    listed = client.get("/roguelike/games.json")
    assert listed.headers["cache-control"] == "no-cache"
    assert [g["id"] for g in listed.json()["games"]] == ["four-dollars"]
    assert client.get("/roguelike/four-dollars/").status_code == 200
    assert client.get("/roguelike/unpinned/").text == "spa"
    assert client.get("/roguelike/lost/").text == "spa"


def test_a_former_id_redirects_with_its_subpath(tmp_path):
    (tmp_path / "noir").mkdir()
    (tmp_path / "noir" / "index.html").write_text("noir")
    _list(tmp_path, {**ENTRY, "id": "noir", "formerly": ["four-dollars"]})
    client = _app(tmp_path)

    for old, new in [
        ("/roguelike/four-dollars", "/roguelike/noir/"),
        ("/roguelike/four-dollars/", "/roguelike/noir/"),
        ("/roguelike/four-dollars/wiki/index.html?x=1", "/roguelike/noir/wiki/index.html?x=1"),
        ("/roguelike/four-dollars/save-format.json", "/roguelike/noir/save-format.json"),
    ]:
        r = client.get(old, follow_redirects=False)
        assert (r.status_code, r.headers["location"]) == (308, new)
    assert client.get("/roguelike/four-dollars/").text == "noir"


def test_art_is_read_from_the_folder_the_entry_names(tmp_path):
    art_root = tmp_path / "art-runs"
    finals = art_root / "yard-noir" / "final" / "B-frozen-acts"
    (finals / "standin").mkdir(parents=True)
    (finals / "char.augie.idle.webp").write_bytes(b"augie")
    games = tmp_path / "roguelike"
    _game(games, art={"folder": "art-runs/yard-noir/final/B-frozen-acts", "style": "B"})
    client = _app(games, art_root=art_root)

    status = client.get("/roguelike/four-dollars/art/B/status.json")
    assert status.headers["cache-control"] == "no-cache"
    assert status.json() == {"style": "B", "source": "art/B", "real": {"char.augie.idle": "char.augie.idle.webp"}, "standins": {}}
    assert client.get("/roguelike/four-dollars/art/B/char.augie.idle.webp").content == b"augie"


def test_art_not_seeded_draws_every_picture(tmp_path):
    games = tmp_path / "roguelike"
    _game(games, art={"folder": "art-runs/yard-noir/final/not-seeded", "style": "B"})
    client = _app(games, art_root=tmp_path / "art-runs")
    assert client.get("/roguelike/four-dollars/art/B/status.json").json() == {"style": "B", "source": None, "real": {}, "standins": {}}
    assert client.get("/roguelike/four-dollars/art/B/char.augie.idle.webp").status_code == 404


class _Service:
    """A stand-in run log service on a local port: records what it was sent and answers as told."""

    def __init__(self, status: int = 200, body: bytes = b'{"ok":true,"appended":2}', headers: dict | None = None):
        seen = self.seen = []

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                length = self.headers.get("content-length")
                if length is not None:
                    data = self.rfile.read(int(length))
                else:  # chunked: the forward streams the body
                    data = b""
                    while True:
                        size = int(self.rfile.readline().strip(), 16)
                        if size == 0:
                            self.rfile.readline()
                            break
                        data += self.rfile.read(size)
                        self.rfile.readline()
                seen.append({"path": self.path, "xff": self.headers.get("x-forwarded-for"), "body": data})
                self.send_response(status)
                for k, v in (headers or {}).items():
                    self.send_header(k, v)
                self.send_header("content-type", "application/json")
                self.send_header("content-length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass

        self.server = HTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()


def test_a_run_log_chunk_goes_to_the_service_as_sent(tmp_path):
    _game(tmp_path)
    service = _Service()
    try:
        client = _app(tmp_path, runlog=service.url)
        body = b'{"runId":"r-12345678","chunk":0,"lines":[]}'
        r = client.post("/roguelike/four-dollars/runlog", content=body, headers={"x-forwarded-for": "198.51.100.1, 203.0.113.5", "content-type": "text/plain"})
        assert (r.status_code, r.json()) == (200, {"ok": True, "appended": 2})
        assert service.seen == [{"path": "/roguelike/four-dollars/runlog", "xff": "198.51.100.1, 203.0.113.5", "body": body}]
        # Any id: a tab opened before a game moved still records.
        assert client.post("/roguelike/an-old-id/runlog", content=body).status_code == 200
    finally:
        service.close()


def test_the_service_answer_is_returned_with_its_retry_after(tmp_path):
    _game(tmp_path)
    service = _Service(status=429, body=b'{"ok":false,"error":"no more new runs today"}', headers={"retry-after": "3600"})
    try:
        r = _app(tmp_path, runlog=service.url).post("/roguelike/four-dollars/runlog", content=b"{}")
        assert (r.status_code, r.headers["retry-after"], r.json()["ok"]) == (429, "3600", False)
    finally:
        service.close()


def test_service_down_answers_503_so_the_browser_keeps_the_chunk(tmp_path):
    _game(tmp_path)
    service = _Service()
    url = service.url
    service.close()
    assert _app(tmp_path, runlog=url).post("/roguelike/four-dollars/runlog", content=b"{}").status_code == 503
    assert _app(tmp_path).post("/roguelike/four-dollars/runlog", content=b"{}").status_code == 503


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

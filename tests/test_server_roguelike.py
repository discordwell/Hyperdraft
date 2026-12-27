"""The roguelikes are served at /roguelike/<id>/ from the published folder (src/server/roguelike.py, shelf.py).

The server serves the games live.json names, in the versions it names, and asks the folder on every request: a publish
is served with no restart, and a page opened before one still finds its scripts. A YARD build reads
art/<style>/status.json to learn which pictures exist; the server writes that status from the art on disk, read from
the finals folder the game's row names, so a seeded folder shows its art and a missing one leaves every picture drawn
in code. A run log chunk posted beside the page is streamed to the run log service.
"""

import json
import os
import shutil
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from fastapi.testclient import TestClient

from src.server.cache_headers import HashedFiles
from src.server.roguelike import mount_roguelikes

from roguelike_shelf import folder, published, put

STATUS = '{"style":"B","source":null,"real":{},"standins":{}}'
PAGE = '<script src="./assets/index.js"></script>'


def _game(root: Path, files: dict | None = None, **more) -> str:
    """Her Mark's build in small: what its own sync-art wrote with no art on hand is its art folder."""
    return put(root, "four-dollars", {"index.html": PAGE, "assets/index.js": "console.log('yard')", "wiki/index.html": "wiki", "art/B/status.json": STATUS, **(files or {})}, title="Her Mark", artStyle="B", **more)


def _app(root: Path, art_root: Path | None = None, runlog: str | None = None) -> TestClient:
    app = FastAPI()
    mount_roguelikes(app, root, art_root=art_root, runlog_service=runlog)

    # Stands in for main.py's SPA catch-all, registered after the games as there.
    @app.get("/{full_path:path}")
    async def spa(full_path: str):
        return PlainTextResponse("spa")

    return TestClient(app)


def test_a_live_game_has_a_short_address_and_nothing_else_does(tmp_path):
    """/four-dollars leads to its page, for a link that is read off a film; every other address stays the site's own."""
    _game(tmp_path)
    client = _app(tmp_path)
    for asked in ("/four-dollars", "/four-dollars/"):
        r = client.get(f"{asked}?x=1", follow_redirects=False)
        assert (r.status_code, r.headers["location"]) == (308, "/roguelike/four-dollars/?x=1")
    for asked in ("/", "/draft", "/four-dollars/wiki", "/nobody-knows-it"):
        assert client.get(asked, follow_redirects=False).text == "spa"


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
    assert client.head("/roguelike/four-dollars/").status_code == 200
    assert client.post("/roguelike/four-dollars/", content=b"x").status_code == 405
    # The shelf itself is the SPA's.
    assert client.get("/roguelike").text == "spa"


def test_art_status_lists_the_art_on_disk(tmp_path):
    _game(tmp_path, {f"art/B/{name}": "x" for name in ["char.augie.idle.webp", "char.augie.idle.png", "bg.district.flats.png", "manifest.json", "standin/rat.webp"]})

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


def test_an_unknown_game_is_the_sites_own_page(tmp_path):
    client = _app(tmp_path / "missing")
    assert client.get("/roguelike/games.json").json() == {"games": []}
    assert client.get("/roguelike/four-dollars/").text == "spa"
    _game(tmp_path)
    client = _app(tmp_path)
    for path in ("/roguelike/nope", "/roguelike/nope/", "/roguelike/nope/assets/index.js", "/roguelike/Four-Dollars/", "/roguelike/.incoming/", "/roguelike/live.json"):
        assert client.get(path).text == "spa", path


def test_serves_exactly_the_live_games_and_the_list(tmp_path):
    news = {"said": "It has its music.", "at": "2026-12-22T07:00:00Z"}
    beast = put(tmp_path, "beast", note="Early access", news=news, hook="Out.")
    put(tmp_path, "delve")
    # A build on the disk that nothing names is not served.
    published.off(tmp_path, "delve")
    put(tmp_path / "elsewhere", "pelagic")
    shutil.move(tmp_path / "elsewhere" / "pelagic", tmp_path / "pelagic")
    client = _app(tmp_path)

    listed = client.get("/roguelike/games.json")
    assert listed.headers["cache-control"] == "no-cache"
    assert [(g["id"], g["version"], g["title"], g["note"], g["news"], g["hook"]) for g in listed.json()["games"]] == [("beast", beast, "Beast", "Early access", news, "Out.")]
    assert client.get("/roguelike/beast/").status_code == 200
    assert client.get("/roguelike/delve/").text == client.get("/roguelike/pelagic/").text == "spa"


# The site was deployed 12 times on 2026-12-21, mostly to publish one roguelike: each took minutes, answered 502 for a
# moment and ended every card match in progress. A publish is a file the server reads again.
SRC, SMALL, FAINT = "assets/shelf-0123456789ab.webp", "assets/shelf-0123456789ab-small.webp", "data:image/webp;base64,AAAA"


def test_the_list_names_the_picture_a_build_brought(tmp_path):
    """The front page's pictures were a day older than the games (2026-12-23)."""
    shelf = tmp_path / "shelf"
    picture = {"src": SRC, "small": SMALL, "faint": FAINT}
    put(shelf, "beast", {SRC: b"large", SMALL: b"small", "picture.json": json.dumps({**picture, "lent": True})})
    put(shelf, "delve")
    client = _app(shelf)
    beast, delve = client.get("/roguelike/games.json").json()["games"]
    assert beast["picture"] == picture
    assert "picture" not in delve
    got = client.get(f"/roguelike/beast/{beast['picture']['src']}")
    assert got.content == b"large" and "max-age=31536000" in got.headers["cache-control"]


@pytest.mark.parametrize("wrong", [
    {"src": "../../../live.json"},
    {"src": "assets/../../version.json"},
    {"small": "/etc/passwd"},
    {"src": "https://example.invalid/assets/shelf-0123456789ab.webp"},
    {"src": f"{SRC}\n"},
    {"src": "assets/shelf-ffffffffffff.webp"},  # not in the build
    {"src": "index.html"},
    {"small": None},
    {"faint": "url(javascript:alert(1))"},
    {"faint": f"{FAINT}); background: url(https://example.invalid/x"},
])
def test_a_picture_is_named_only_where_it_is_the_builds_own(tmp_path, wrong):
    shelf = tmp_path / "shelf"
    put(shelf, "beast", {SRC: b"large", SMALL: b"small"})
    live = json.loads((shelf / "live.json").read_text())
    live["games"][0]["picture"] = {"src": SRC, "small": SMALL, "faint": FAINT, **wrong}
    (shelf / "live.json").write_text(json.dumps(live))
    row = _app(shelf).get("/roguelike/games.json").json()["games"][0]
    assert row["id"] == "beast" and "picture" not in row


def test_a_publish_is_served_with_no_restart(tmp_path):
    first = put(tmp_path, "beast", {"index.html": "page one", "wiki/index.html": "wiki one"})
    client = _app(tmp_path)
    page = client.get("/roguelike/beast/")
    assert (page.text, page.headers["x-game-version"]) == ("page one", first)

    second = put(tmp_path, "beast", {"index.html": "page two", "wiki/index.html": "wiki two"})
    page = client.get("/roguelike/beast/")
    assert (page.text, page.headers["x-game-version"]) == ("page two", second) and first != second
    assert client.get("/roguelike/beast/wiki/").text == "wiki two"
    # A new game, its row on the shelf, and one that left.
    put(tmp_path, "delve", {"index.html": "delve"})
    assert client.get("/roguelike/delve/").text == "delve"
    assert [g["id"] for g in client.get("/roguelike/games.json").json()["games"]] == ["beast", "delve"]
    published.off(tmp_path, "beast")
    assert client.get("/roguelike/beast/").text == "spa"


# Both pages are one size, and the disk gives them one time: the size and the time are what a file's own ETag is made of.
def test_a_browser_is_never_told_its_old_page_is_still_the_page(tmp_path):
    put(tmp_path, "beast", {"index.html": "page one"})
    client = _app(tmp_path)
    old = client.get("/roguelike/beast/")
    held = {"if-none-match": old.headers["etag"], "if-modified-since": old.headers["last-modified"]}
    assert client.get("/roguelike/beast/", headers=held).status_code == 304
    before = folder(tmp_path, "beast") / "index.html"

    put(tmp_path, "beast", {"index.html": "page two"})
    times = before.stat()
    os.utime(folder(tmp_path, "beast") / "index.html", ns=(times.st_atime_ns, times.st_mtime_ns))
    new = client.get("/roguelike/beast/", headers=held)
    assert (new.status_code, new.text) == (200, "page two")
    # And after a step back, whose page is older than the one held.
    published.back(tmp_path, "beast")
    held = {"if-none-match": new.headers["etag"], "if-modified-since": "Fri, 31 Dec 2100 00:00:00 GMT"}
    assert client.get("/roguelike/beast/", headers=held).text == "page one"


def test_a_page_opened_before_a_publish_still_finds_its_files(tmp_path):
    first = put(tmp_path, "beast", {"assets/index-1.js": "one", "assets/Lazy-1.js": "lazy one", "assets/fox-1.webp": "fox", "sound/hit.wav": "hit", "wiki/cards/old.html": "old card"})
    put(tmp_path, "beast", {"assets/index-2.js": "two"})
    put(tmp_path, "beast", {"assets/index-3.js": "three"})
    client = _app(tmp_path)
    for name, text in [("assets/index-1.js", "one"), ("assets/Lazy-1.js", "lazy one"), ("assets/fox-1.webp", "fox"), ("sound/hit.wav", "hit")]:
        r = client.get(f"/roguelike/beast/{name}")
        assert (r.status_code, r.text, r.headers["x-game-version"]) == (200, text, first), name
    assert client.get("/roguelike/beast/assets/index-1.js").headers["cache-control"] == "public, max-age=31536000, immutable"
    assert client.get("/roguelike/beast/assets/index-2.js").text == "two"
    # A page the live version does not have is gone: an old card's would be read as the game's now.
    assert client.get("/roguelike/beast/wiki/cards/old.html").status_code == 404
    assert client.get("/roguelike/beast/assets/never.js").status_code == 404


def test_an_old_pages_pictures_come_from_its_own_art_folder(tmp_path):
    art = tmp_path / "art-runs" / "yard-noir" / "final"
    for name, picture in [("A", "hook"), ("B", "knot")]:
        (art / name).mkdir(parents=True)
        (art / name / f"{picture}.webp").write_text(picture)
        _game(tmp_path / "shelf", {"index.html": name}, art=f"art-runs/yard-noir/final/{name}")
    client = _app(tmp_path / "shelf", art_root=tmp_path / "art-runs")
    assert client.get("/roguelike/four-dollars/art/B/status.json").json()["real"] == {"knot": "knot.webp"}
    assert client.get("/roguelike/four-dollars/art/B/knot.webp").text == "knot"
    assert client.get("/roguelike/four-dollars/art/B/hook.webp").text == "hook"


def test_a_live_json_that_cannot_be_read_leaves_the_games_up(tmp_path):
    put(tmp_path, "beast", {"index.html": "page one"})
    client = _app(tmp_path)
    assert client.get("/roguelike/beast/").text == "page one"
    whole = (tmp_path / "live.json").read_text()
    for broken in ('{"games": [{"id": "be', "[]", '{"games": [{"id": "../beast", "version": "1"}]}', '{"games": null}'):
        (tmp_path / "live.json").write_text(broken)
        assert client.get("/roguelike/beast/").text == "page one", broken
    (tmp_path / "live.json").unlink()
    assert client.get("/roguelike/beast/").text == "page one"
    (tmp_path / "live.json").write_text(whole)
    put(tmp_path, "beast", {"index.html": "page two"})
    assert client.get("/roguelike/beast/").text == "page two"


# The hole closed in client_pages.py on 2026-12-21: a request's path joined to a folder read any file the server could.
# The folder beside a game's build holds the lock, the other games and the versions' own records.
@pytest.mark.parametrize("name", [
    "..%2fversion.json", "..%2f..%2f..%2flive.json", "%2e%2e%2f%2e%2e%2f%2e%2e%2f%2e%2e%2fsecret.txt", "assets/..%2f..%2f..%2f..%2f..%2fsecret.txt", "%2f{secret}", "/{secret}",
    "assets/..%2findex.html", "art/B/..%2f..%2f..%2f..%2fsecret.txt", "art/B/%2f{secret}", "art/..%2f..%2fB/status.json", "art/B/link.webp", "link.txt", "wiki%00.html", pytest.param("a" * 5000, id="too long"),
])
def test_no_address_reaches_a_file_outside_the_build_and_its_art(tmp_path, name):
    secret = tmp_path / "secret.txt"
    secret.write_text("SECRET")
    art = tmp_path / "art-runs" / "final" / "B"
    art.mkdir(parents=True)
    (art / "link.webp").symlink_to(secret)
    # Two versions, so the search through the earlier ones is tried as well.
    _game(tmp_path / "shelf", art="art-runs/final/B")
    (folder(tmp_path / "shelf", "four-dollars") / "link.txt").symlink_to(secret)
    _game(tmp_path / "shelf", {"index.html": "two"}, art="art-runs/final/B")
    client = _app(tmp_path / "shelf", art_root=tmp_path / "art-runs")
    r = client.get(f"/roguelike/four-dollars/{name.replace('{secret}', str(secret).lstrip('/'))}", follow_redirects=False)
    assert r.status_code == 404, (name, r.status_code, r.text[:80])
    assert "SECRET" not in r.text and "sha" not in r.text


def test_a_former_id_redirects_with_its_subpath(tmp_path):
    put(tmp_path, "four-dollars", {"assets/index-1.js": "one"})
    put(tmp_path, "noir", {"index.html": "noir"}, formerly=["four-dollars"], saveKey="yard.four-dollars.save", storage="yard.four-dollars.")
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
    # A page opened under the old id still finds its script.
    assert client.get("/roguelike/four-dollars/assets/index-1.js").text == "one"


def test_art_is_read_from_the_folder_the_entry_names(tmp_path):
    art_root = tmp_path / "art-runs"
    finals = art_root / "yard-noir" / "final" / "B-frozen-acts"
    (finals / "standin").mkdir(parents=True)
    (finals / "char.augie.idle.webp").write_bytes(b"augie")
    games = tmp_path / "roguelike"
    _game(games, art="art-runs/yard-noir/final/B-frozen-acts")
    client = _app(games, art_root=art_root)

    status = client.get("/roguelike/four-dollars/art/B/status.json")
    assert status.headers["cache-control"] == "no-cache"
    assert status.json() == {"style": "B", "source": "art/B", "real": {"char.augie.idle": "char.augie.idle.webp"}, "standins": {}}
    assert client.get("/roguelike/four-dollars/art/B/char.augie.idle.webp").content == b"augie"


def test_art_not_seeded_draws_every_picture(tmp_path):
    games = tmp_path / "roguelike"
    _game(games, art="art-runs/yard-noir/final/not-seeded")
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


def test_a_picture_already_seen_is_shown_at_once_and_asked_for_behind(tmp_path):
    """On a slow line the first scene of a game stood empty for 17 seconds, and nothing told the browser it might show
    the pictures it had (2026-12-22). A picture painted again under its name still arrives: the browser asks each time."""
    _game(tmp_path, {"art/B/card.jab.webp": "painted", "audio/rain.webm": "rain"})
    client = _app(tmp_path)
    for name in ("art/B/card.jab.webp", "audio/rain.webm"):
        seen = client.get(f"/roguelike/four-dollars/{name}")
        assert (seen.status_code, seen.headers["cache-control"]) == (200, "public, max-age=0, stale-while-revalidate=2592000"), name
        assert client.get(f"/roguelike/four-dollars/{name}", headers={"if-none-match": seen.headers["etag"]}).status_code == 304


def test_a_script_that_keeps_its_name_is_asked_for_before_it_is_used(tmp_path):
    """The first visit after a publish drew the new wiki page with the old wiki's script: it went out as pictures do,
    shown from the browser's copy while a newer one is asked for behind (cards/main's reading, 2026-12-22)."""
    _game(tmp_path, {"wiki/assets/site.js": "one", "wiki/assets/site.css": "a", "core.wasm": "w"})
    client = _app(tmp_path)
    old = client.get("/roguelike/four-dollars/wiki/assets/site.js")
    for name in ("wiki/assets/site.js", "wiki/assets/site.css", "core.wasm"):
        assert client.get(f"/roguelike/four-dollars/{name}").headers["cache-control"] == "no-cache", name
    assert client.get("/roguelike/four-dollars/wiki/assets/site.js", headers={"if-none-match": old.headers["etag"]}).status_code == 304
    _game(tmp_path, {"wiki/assets/site.js": "two, longer"})
    assert client.get("/roguelike/four-dollars/wiki/assets/site.js", headers={"if-none-match": old.headers["etag"]}).text == "two, longer"


def test_a_script_goes_out_pressed_to_a_browser_that_takes_it(tmp_path):
    """The proxy pressed each game's first script at its fastest while the player waited, larger than gzip makes it. The
    build presses it once (build-yard.sh), and the version, the year it is kept and the 304 are as they were."""
    version = _game(tmp_path, {"assets/index.js.br": b"pressed", "wiki/ask.json": "{}", "wiki/ask.json.br": b"asked"})
    client = _app(tmp_path)

    def ask(name: str, accepts: str, **more: str):
        with client.stream("GET", f"/roguelike/four-dollars/{name}", headers={"accept-encoding": accepts, **more}) as answer:
            return answer, b"".join(answer.iter_raw())

    plain, body = ask("assets/index.js", "gzip")
    assert (body, plain.headers.get("content-encoding"), plain.headers["vary"]) == (b"console.log('yard')", None, "Accept-Encoding")
    answer, body = ask("assets/index.js", "gzip, deflate, br, zstd")
    assert (answer.status_code, body, answer.headers["content-encoding"]) == (200, b"pressed", "br")
    for header in ("content-type", "cache-control", "x-game-version"):
        assert answer.headers[header] == plain.headers[header], header
    assert answer.headers["x-game-version"] == version
    again, body = ask("assets/index.js", "br", **{"if-none-match": answer.headers["etag"]})
    assert (again.status_code, body) == (304, b"")
    answer, body = ask("wiki/ask.json", "br")
    assert (body, answer.headers["cache-control"], answer.headers["etag"]) == (b"asked", "no-cache", f'"{version}-br"')
    # Each copy its own tag: a browser that held the first half of the plain one must not be sent the rest of the pressed.
    assert ask("wiki/ask.json", "gzip")[0].headers["etag"] == f'"{version}"'
    assert ask("wiki/ask.json", "br", **{"if-none-match": f'"{version}-br"'})[0].status_code == 304
    assert ask("wiki/ask.json", "br", **{"if-none-match": f'"{version}"'})[1] == b"asked"


# The look, defect 9: behind Caddy the server sees http://, so an absolute redirect sent visitors to http.
def test_a_folder_without_its_slash_redirects_by_path(tmp_path):
    _game(tmp_path)
    client = _app(tmp_path)

    wiki = client.get("/roguelike/four-dollars/wiki?x=1", follow_redirects=False)
    assert wiki.status_code == 308
    assert wiki.headers["location"] == "/roguelike/four-dollars/wiki/?x=1"
    assert client.get("/roguelike/four-dollars/wiki/").text == "wiki"


def test_hashed_files_keep_for_a_year(tmp_path):
    (tmp_path / "index-abc.js").write_text("x")
    app = FastAPI()
    app.mount("/assets", HashedFiles(directory=str(tmp_path)))
    assert TestClient(app).get("/assets/index-abc.js").headers["cache-control"] == "public, max-age=31536000, immutable"

"""What the page server hands out: the built client's own files, and nothing else on the disk.

Regression (found 2026-12-21): the last route joined the request's path to the client's folder and served whatever was
there, so ``GET /..%2f..%2fpytest.ini`` answered with the file, and any file the server could read was open to anyone.
"""
# The deploy runs this file by its name and stops when it is red or gone (with test_no_agents_for_visitors.py and its neighbour): keep the name.

from pathlib import Path
from urllib.parse import quote

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server.client_pages import add_client_pages, file_inside

PAGE = "<title>the client</title>"
SECRET = "a login nobody may read"


@pytest.fixture
def site(tmp_path: Path):
    """A built client beside a file it must never give away, and a browser on it."""
    client = tmp_path / "site" / "dist"
    (client / "assets").mkdir(parents=True)
    (client / "index.html").write_text(PAGE)
    (client / "icon.svg").write_text("<svg/>")
    (client / "assets" / "index-1a2b.js").write_text("start()")
    (tmp_path / "secret.txt").write_text(SECRET)
    (client / "way-out.txt").symlink_to(tmp_path / "secret.txt")
    app = FastAPI()
    add_client_pages(app, client)
    with TestClient(app, base_url="http://site") as browser:
        yield browser, client, tmp_path / "secret.txt"


def ways_out(client: Path, secret: Path) -> list[str]:
    """Addresses that name ``secret`` from the client's folder, each written another way."""
    up = "../../secret.txt"
    return [
        "/" + up.replace("/", "%2f"),
        "/" + up.replace("/", "%2F").replace("..", "%2e%2e"),
        "/assets/" + ("../" + up).replace("/", "%2f"),
        "/draft/" + ("../" + up).replace("/", "%2f"),
        "/" + quote(str(secret)),  # a second leading slash: the path itself is absolute
        "/%2f" + quote(str(secret)).lstrip("/"),
        "/way-out.txt",
    ]


def test_no_address_reaches_a_file_outside_the_client(site):
    browser, client, secret = site
    for address in ways_out(client, secret):
        answer = browser.get(f"http://site{address}")
        assert SECRET not in answer.text, address
        assert answer.status_code == 404 or answer.text == PAGE, address


def test_the_client_s_own_files_and_pages_are_served(site):
    browser, _, _ = site
    assert browser.get("/icon.svg").text == "<svg/>"
    assert browser.get("/assets/index-1a2b.js").text == "start()"
    for page in ("/", "/draft/cats", "/no/such/page"):
        answer = browser.get(page)
        assert (answer.status_code, answer.text, answer.headers["cache-control"]) == (200, PAGE, "no-cache")
    for closed in ("/api/none", "/socket.io/none"):
        assert browser.get(closed).status_code == 404


def test_a_name_no_disk_can_hold_is_a_page_and_not_a_crash(site):
    browser, client, _ = site
    for name in ("a%00b", "n" * 5000):
        assert browser.get(f"http://site/{name}").text == PAGE
    assert file_inside(client, "a\0b") is None


def test_a_browser_that_takes_brotli_gets_the_copy_the_build_pressed(site):
    """``frontend/press.mjs`` leaves ``<file>.br`` beside a script; it goes out as that script, and only to who takes it."""
    browser, client, _ = site
    copy = client / "assets" / "index-1a2b.js.br"
    plain = browser.get("/assets/index-1a2b.js", headers={"Accept-Encoding": "br"})
    assert "content-encoding" not in plain.headers and plain.text == "start()"
    copy.write_bytes(b"pressed")

    def ask(accepts: str, **more: str):
        with browser.stream("GET", "/assets/index-1a2b.js", headers={"Accept-Encoding": accepts, **more}) as answer:
            return answer, b"".join(answer.iter_raw())

    for accepts in ("gzip, deflate, br, zstd", "BR", "br;q=0.5, gzip"):
        answer, body = ask(accepts)
        assert (answer.status_code, body, answer.headers["content-encoding"]) == (200, b"pressed", "br"), accepts
        assert answer.headers["content-type"] == plain.headers["content-type"]
        assert answer.headers["cache-control"] == plain.headers["cache-control"]
        assert answer.headers["vary"] == "Accept-Encoding"
    again, body = ask("br", **{"If-None-Match": answer.headers["etag"]})
    assert (again.status_code, body) == (304, b"")
    for accepts in ("gzip", "br;q=0", "br; q=0.000", "", "bro"):
        answer, body = ask(accepts)
        assert (body, answer.headers.get("content-encoding"), answer.headers["vary"]) == (b"start()", None, "Accept-Encoding"), accepts

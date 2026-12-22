"""What the page server hands out: the built client's own files, and nothing else on the disk.

Regression (found 2026-12-21): the last route joined the request's path to the client's folder and served whatever was
there, so ``GET /..%2f..%2fpytest.ini`` answered with the file, and any file the server could read was open to anyone.
"""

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

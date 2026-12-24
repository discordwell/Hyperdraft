"""A new build's page and scripts go to a browser that holds an older build's as their difference from those (RFC 9842;
src/server/differences.py), made as the build is published (scripts/roguelike/differences.py).

The builds here go through the publish's own steps and the zstd command, and what the site sends is turned back into the
script with zstd, so a file that would arrive wrong fails here.
"""

import base64
import hashlib
import importlib.util
import json
import random
import shutil
import subprocess
import sys
import zlib
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server.roguelike import mount_roguelikes

from roguelike_shelf import ROOT, folder, published, put

pytestmark = pytest.mark.skipif(not shutil.which("zstd"), reason="the differences are made with the zstd command")

MAKE = ROOT / "scripts" / "roguelike" / "differences.py"
CHROME = "gzip, deflate, br, zstd, dcb, dcz"
MAGIC = bytes.fromhex("5e2a4d1820000000")


def script(changed: str = "", seed: int = 1) -> bytes:
    """Some 60 KB no two seeds of which are alike, and one line of it that says ``changed``."""
    words = random.Random(seed)
    lines = [f"const v{words.getrandbits(40):x} = {words.random()};" for _ in range(1400)]
    lines[700] = f"console.log('{changed}')"
    return "\n".join(lines).encode()


def page(says: str) -> str:
    return f"<title>{says}</title>" + "".join(f"<p>{line}</p>" for line in script("page", 2).decode().splitlines()[:200])


def publish(shelf: Path, scripts: dict[str, bytes], commit: str = "aaaaaaaa") -> str:
    """Publishes a build of beast with ``scripts``, pressed as the build leaves them (zlib stands in for brotli)."""
    files = {name: data for script, text in scripts.items() for name, data in ((script, text), (f"{script}.br", zlib.compress(text, 9)))}
    files["index.html"] = page(commit)
    version = put(shelf, "beast", files, commit=commit)
    subprocess.run([sys.executable, str(MAKE), str(shelf), "beast", version, "-"], check=True)
    return version


def named(text: bytes) -> str:
    """``Available-Dictionary`` as a browser that holds ``text`` sends it."""
    return f":{base64.b64encode(hashlib.sha256(text).digest()).decode()}:"


class Browser:
    def __init__(self, shelf: Path):
        app = FastAPI()
        mount_roguelikes(app, shelf)
        self.client = TestClient(app)

    def ask(self, name: str, **headers: str) -> tuple[int, dict[str, str], bytes]:
        """The answer as it travels: nothing is unpacked."""
        headers = {"accept-encoding": CHROME, **{k.replace("_", "-"): v for k, v in headers.items()}}
        with self.client.stream("GET", f"/roguelike/beast/{name}", headers=headers) as answer:
            return answer.status_code, dict(answer.headers), b"".join(answer.iter_raw())


def rebuilt(body: bytes, held: bytes, tmp_path: Path) -> bytes:
    """What a browser that holds ``held`` makes of a ``dcz`` answer."""
    assert body[:40] == MAGIC + hashlib.sha256(held).digest()
    (tmp_path / "held").write_bytes(held)
    (tmp_path / "body").write_bytes(body[40:])
    return subprocess.run(["zstd", "-dqc", f"--patch-from={tmp_path / 'held'}", str(tmp_path / "body")], check=True, capture_output=True).stdout


ONE, TWO, THREE = script("one"), script("two"), script("three")


@pytest.fixture
def shelf(tmp_path) -> Path:
    """Three builds published one after the other; the third is live."""
    for text, name, commit in ((ONE, "AAAAaaa1", "aaaaaaa1"), (TWO, "BBBB-_b2", "aaaaaaa2"), (THREE, "CCCCccc3", "aaaaaaa3")):
        publish(tmp_path / "shelf", {f"assets/index-{name}.js": text}, commit)
    return tmp_path / "shelf"


NEW = "assets/index-CCCCccc3.js"


@pytest.mark.parametrize("held", [ONE, TWO])
def test_a_browser_that_holds_an_older_script_is_sent_the_difference(shelf, tmp_path, held):
    whole, plain, pressed = Browser(shelf).ask(NEW)
    status, headers, body = Browser(shelf).ask(NEW, available_dictionary=named(held))
    assert (whole, status, headers["content-encoding"]) == (200, 200, "dcz")
    assert rebuilt(body, held, tmp_path) == THREE
    assert len(body) < len(pressed) / 20 and headers["content-length"] == str(len(body))
    # Kept as long, for the same page, and good for the next build's in its turn.
    for name in ("cache-control", "content-type", "x-game-version", "use-as-dictionary", "vary"):
        assert headers[name] == plain[name], name
    assert headers["cache-control"] == "public, max-age=31536000, immutable"
    assert headers["use-as-dictionary"] == 'match="/roguelike/beast/assets/index-*.js"'
    assert headers["vary"] == "Accept-Encoding, Available-Dictionary"
    assert headers["etag"] != plain["etag"]
    # One segment: the window it needs is the script's own length, and a browser gives 8 MB (RFC 8878, 3.1.1.1; RFC 9842, 5).
    assert body[44] & 0x20


def test_the_page_too_goes_out_as_a_difference(shelf, tmp_path):
    """A browser compares only with what it may show without asking, which the page is not. So the page has a second
    address that is kept, and who was here before is told of it."""
    browser, first, live = Browser(shelf), page("aaaaaaa1").encode(), page("aaaaaaa3").encode()
    version = published.live(shelf)[0]["version"]
    second = f"assets/page-{version}.html"
    _, plain, body = browser.ask("")
    assert body == live and not {"use-as-dictionary", "link"} & plain.keys() and plain["cache-control"] == "no-cache"
    for tag, status in (('"another"', 200), (f'"{version}"', 304)):
        code, headers, _ = browser.ask("", if_none_match=tag)
        assert (code, headers["link"]) == (status, f'</roguelike/beast/{second}>; rel="compression-dictionary"')

    _, headers, body = browser.ask(second)
    assert (body, headers["cache-control"]) == (live, "public, max-age=31536000, immutable")
    assert headers["use-as-dictionary"] == 'match="/roguelike/beast/{assets/page-*.html}?"'
    assert headers["content-type"] == plain["content-type"] and headers["x-game-version"] == version

    typed, linked = ({"sec_fetch_site": site, "sec_fetch_mode": "navigate"} for site in ("none", "cross-site"))
    for name, asked in (("", {}), ("", typed), ("", linked), (second, {})):
        _, headers, body = browser.ask(name, available_dictionary=named(first), if_none_match='"another"', **asked)
        assert headers["content-encoding"] == "dcz" and rebuilt(body, first, tmp_path) == live and len(body) < 200, (name, asked)
        assert headers["cache-control"] == ("public, max-age=31536000, immutable" if name else "no-cache")
    tag = browser.ask("", available_dictionary=named(first))[1]["etag"]
    assert browser.ask("", if_none_match=tag, available_dictionary=named(live))[0] == 304
    # The next build's page is not that one, whatever the end of the tag says; the page before keeps its second address.
    publish(shelf, {"assets/index-DDDDddd4.js": ONE}, "aaaaaaa4")
    assert browser.ask("", if_none_match=tag)[2] == page("aaaaaaa4").encode()
    assert browser.ask(second)[2] == live
    for other in ("assets/page-aaaaaaa1-000000000000.html", "assets/page-.html", "assets/page-../../beast.html", f"wiki/page-{version}.html"):
        assert browser.ask(other)[0] == 404, other


def test_switched_off_the_page_has_one_address(shelf, monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_YARD_DICTIONARIES", "off")
    browser, version = Browser(shelf), published.live(shelf)[0]["version"]
    status, headers, body = browser.ask("", if_none_match='"another"', available_dictionary=named(page("aaaaaaa1").encode()))
    assert (status, body) == (200, page("aaaaaaa3").encode()) and not {"use-as-dictionary", "link", "content-encoding", "vary"} & headers.keys()
    assert browser.ask(f"assets/page-{version}.html")[0] == 404


def test_every_other_browser_gets_what_it_got(shelf, monkeypatch):
    browser = Browser(shelf)
    for accepts in ("gzip, deflate, br", "gzip", "", "gzip, deflate, br, zstd, dcb, dcz"):
        monkeypatch.setenv("HYPERDRAFT_YARD_DICTIONARIES", "off")
        before = browser.ask(NEW, accept_encoding=accepts)
        assert "use-as-dictionary" not in before[1] and before[1]["vary"] == "Accept-Encoding"
        assert browser.ask(NEW, accept_encoding=accepts, available_dictionary=named(TWO)) == before
        monkeypatch.delenv("HYPERDRAFT_YARD_DICTIONARIES")
        status, headers, body = browser.ask(NEW, accept_encoding=accepts)
        assert headers.pop("use-as-dictionary") == 'match="/roguelike/beast/assets/index-*.js"'
        assert headers.pop("vary") == "Accept-Encoding, Available-Dictionary"
        assert (status, headers, body) == (before[0], {k: v for k, v in before[1].items() if k != "vary"}, before[2])


@pytest.mark.parametrize(
    "asked",
    [
        {"available_dictionary": named(b"a script nobody published")},
        {"available_dictionary": named(THREE)},
        {"available_dictionary": named(TWO).strip(":")},
        {"available_dictionary": named(TWO)[:-2] + ":"},
        {"available_dictionary": f"{named(TWO)}, {named(ONE)}"},
        {"available_dictionary": hashlib.sha256(TWO).hexdigest()},
        {"available_dictionary": ""},
        {"available_dictionary": ":" + "A" * 100_000 + ":"},
        {"available_dictionary": named(TWO), "accept_encoding": "gzip, deflate, br, zstd"},
        {"available_dictionary": named(TWO), "accept_encoding": "br, dcz;q=0"},
        {"available_dictionary": named(TWO), "sec_fetch_site": "cross-site"},
    ],
)
def test_a_hash_that_names_no_difference_gets_the_whole_script(shelf, asked):
    status, headers, body = Browser(shelf).ask(NEW, **asked)
    assert (status, headers["content-encoding"], zlib.decompress(body)) == (200, "br", THREE)


def test_a_browser_that_unpacked_a_difference_is_not_sent_the_script_again(shelf):
    """An open game brings a new build's scripts and starts again on them; the browser then asks for each once more, and
    by then it holds the new one, from which there is no difference: Chrome 158 was sent all 337 KB again (2026-12-24)."""
    browser = Browser(shelf)
    tag = browser.ask(NEW, available_dictionary=named(TWO))[1]["etag"]
    for holds in ({"available_dictionary": named(THREE)}, {"available_dictionary": named(TWO)}, {}):
        status, headers, body = browser.ask(NEW, if_none_match=tag, **holds)
        assert (status, headers["etag"], body) == (304, tag, b""), holds
    assert browser.ask(NEW, if_none_match=browser.ask(NEW)[1]["etag"], available_dictionary=named(TWO))[0] == 304
    # The tag of another script, or one that only looks like it.
    other = browser.ask("assets/index-BBBB-_b2.js", available_dictionary=named(ONE))[1]["etag"]
    for wrong in (other, tag.replace("-dcz-", "-dcb-"), tag.strip('"'), f'{tag[:-1]}0"', '"*"'):
        assert browser.ask(NEW, if_none_match=wrong, available_dictionary=named(TWO))[0] == 200, wrong


def test_a_part_is_a_part_of_the_whole_script(shelf):
    status, headers, body = Browser(shelf).ask(NEW, available_dictionary=named(TWO), range="bytes=0-9")
    assert (status, headers["content-encoding"], body) == (206, "br", zlib.compress(THREE, 9)[:10])


def test_the_hash_reaches_no_other_file(shelf):
    """It comes with the request. Whatever it says, only a file of the version's own differences to the script asked for is
    sent, and only when it says itself that it is one."""
    browser = Browser(shelf)
    differences = folder(shelf, "beast").parent / "differences"
    secret = b"a login nobody may read"
    sha = hashlib.sha256(secret).digest()
    (shelf / "secret.dcz").write_bytes(MAGIC + sha + secret)
    ways_out = ["../../../../secret", "/etc/passwd", "%2e%2e%2fsecret", "..\\..\\secret", "\x00", ".", str(shelf / "secret")]
    for way in ways_out:
        for said in (way, f":{way}:", f":{base64.b64encode(way.encode()).decode()}:", f":{base64.b64encode(way.encode().ljust(32, b'/')[:32]).decode()}:"):
            status, headers, body = browser.ask(NEW, available_dictionary=said.replace("\x00", ""))
            assert (status, headers["content-encoding"], zlib.decompress(body)) == (200, "br", THREE), said
    # A link out of the folder, and a file that is not what its name says.
    (differences / "made" / f"{NEW}.{sha.hex()}.dcz").symlink_to(shelf / "secret.dcz")
    assert browser.ask(NEW, available_dictionary=named(secret))[1]["content-encoding"] == "br"
    (differences / "made" / f"{NEW}.{sha.hex()}.dcz").unlink()
    (differences / "made" / f"{NEW}.{sha.hex()}.dcz").write_bytes(secret)
    assert browser.ask(NEW, available_dictionary=named(secret))[1]["content-encoding"] == "br"
    # And none of this has an address.
    for name in ("differences/told.json", "../differences/told.json", "assets/..%2f..%2fdifferences%2ftold.json"):
        assert browser.ask(name)[0] == 404, name


def test_a_page_opened_before_a_publish_gets_the_differences_of_its_own_build(shelf, tmp_path):
    status, headers, body = Browser(shelf).ask("assets/index-BBBB-_b2.js", available_dictionary=named(ONE))
    assert headers["content-encoding"] == "dcz" and rebuilt(body, ONE, tmp_path) == TWO


def test_the_differences_of_older_builds_go_and_their_scripts_stay_known(shelf, tmp_path):
    first = next(v for v in published.live(shelf)[0]["was"] if v["commit"] == "aaaaaaa1")
    kept = [p.relative_to(shelf / "beast" / first["version"] / "differences").as_posix() for p in (shelf / "beast" / first["version"] / "differences").rglob("*")]
    assert kept == ["told.json"]
    _, headers, body = Browser(shelf).ask("assets/index-AAAAaaa1.js", available_dictionary=named(TWO))
    assert (headers["content-encoding"], zlib.decompress(body)) == ("br", ONE)
    assert headers["use-as-dictionary"] == 'match="/roguelike/beast/assets/index-*.js"'


def test_without_differences_beside_it_a_build_is_served_as_before(tmp_path):
    """Those published before there were any, and those published where there is no zstd."""
    put(tmp_path, "beast", {NEW: THREE, f"{NEW}.br": zlib.compress(THREE, 9)})
    _, headers, body = Browser(tmp_path).ask(NEW, available_dictionary=named(TWO))
    assert (headers["content-encoding"], headers["vary"], zlib.decompress(body)) == ("br", "Accept-Encoding", THREE)
    assert "use-as-dictionary" not in headers
    # The next one has nothing to be a difference from: no browser was told to keep this one's scripts.
    version = publish(tmp_path, {"assets/index-BBBBbbb2.js": TWO}, "bbbbbbbb")
    assert [p.name for p in (tmp_path / "beast" / version / "differences").rglob("*") if p.is_file()] == ["told.json"]


def test_a_script_that_changed_on_the_disk_is_nothing_to_differ_from(tmp_path):
    """The browser holds what was published, and a difference from anything else would be a broken page."""
    publish(tmp_path, {"assets/index-AAAAaaa1.js": ONE})
    (folder(tmp_path, "beast") / "assets/index-AAAAaaa1.js").write_bytes(script("damaged"))
    publish(tmp_path, {"assets/index-BBBBbbb2.js": TWO}, "bbbbbbbb")
    assert Browser(tmp_path).ask("assets/index-BBBBbbb2.js", available_dictionary=named(ONE))[1]["content-encoding"] == "br"


def test_the_newest_come_first_and_the_disk_is_kept(shelf, tmp_path, monkeypatch):
    """Two builds before it, and room for the script's difference from one."""
    live = folder(shelf, "beast").parent
    before = [live.parent / v["version"] for v in published.live(shelf)[0]["was"]]
    both = sum(p.stat().st_size for p in (live / "differences").rglob("*.dcz"))
    made = importlib.util.module_from_spec(importlib.util.spec_from_file_location("made", MAKE))
    made.__spec__.loader.exec_module(made)
    monkeypatch.setattr(made, "BYTES", both - 1)
    (tmp_path / "small").mkdir()
    made.made(live, before, tmp_path / "small")
    assert [p.name for p in (tmp_path / "small").rglob("index-*.dcz")] == [f"index-CCCCccc3.js.{hashlib.sha256(TWO).hexdigest()}.dcz"]
    monkeypatch.setattr(made, "SECONDS", -1.0)
    (tmp_path / "late").mkdir()
    made.made(live, before, tmp_path / "late")
    assert [p.name for p in (tmp_path / "late").rglob("*") if p.is_file()] == ["told.json"]


def test_only_what_pays_is_kept(tmp_path):
    """Another script under the same name, one too small to matter, and the smaller of two with one name: a browser keeps
    the last it was sent of those, so only the larger may tell it to."""
    small, twin = script("small", 5)[:3000], script("twin", 6)[:30000]
    publish(tmp_path, {"assets/index-AAAAaaa1.js": ONE, "assets/tiny-AAAAaaa1.js": small, "assets/index-AAAAaaa2.js": twin})
    version = publish(tmp_path, {"assets/index-BBBBbbb1.js": script("another", 9), "assets/tiny-BBBBbbb1.js": small + b"//", "assets/index-BBBBbbb2.js": twin + b"//"}, "bbbbbbbb")
    differences = tmp_path / "beast" / version / "differences"
    assert json.loads((differences / "told.json").read_text()) == {"index.html": "{assets/page-*.html}?", "assets/index-BBBBbbb1.js": "assets/index-*.js"}
    assert [p for p in differences.rglob("assets/*.dcz")] == []
    for name in ("assets/tiny-BBBBbbb1.js", "assets/index-BBBBbbb2.js"):
        assert "use-as-dictionary" not in Browser(tmp_path).ask(name)[1], name

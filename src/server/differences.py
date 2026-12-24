"""A changed file as its difference from the older one the browser holds (RFC 9842, Compression Dictionary Transport).

A publish leaves beside a version's build what its page and its scripts are as differences from those of the versions
before it (scripts/roguelike/differences.py), so an answer only picks a file:

    <id>/<version>/differences/told.json                  each file a browser is told to keep, and for which addresses
    <id>/<version>/differences/made/<file>.<sha-256>.dcz  the file, as a difference from the one with that hash

A script that ``told.json`` names tells the browser to keep it for the same script of any build
(``Use-As-Dictionary``). Asked for a later build's, a browser that knows how says the hash of the one it holds
(``Available-Dictionary``), and gets the difference where there is one. Every other request gets the bytes it gets
without all this. HYPERDRAFT_YARD_DICTIONARIES=off switches it off.

The page is asked for on every visit (``no-cache``), and a browser may not compare with what it has to ask for. So the
page of each version has a second address, ``assets/page-<version>.html``, kept for a year as the scripts are. A browser
that was here before is told of it (``Link``) and fetches it when it has nothing else to do; the page after that, and
its second address, are a difference from it.
"""

from __future__ import annotations

import base64
import json
import os
import re
from pathlib import Path

from starlette.requests import Request
from starlette.responses import Response

from .cache_headers import takes
from .client_pages import file_inside
from .shelf import Game, Version

CODING = "dcz"
#: The eight bytes every ``dcz`` begins with; the hash of what it is a difference from comes after them.
MAGIC = bytes.fromhex("5e2a4d1820000000")
#: What follows a game's own address: one script in any build, or the page by either address.
MATCH = re.compile(r"assets/[A-Za-z0-9_./-]+-\*\.[a-z0-9]+|\{assets/page-\*\.html\}\?")
PAGE = "index.html"
SECOND_ADDRESS = re.compile(r"assets/page-([0-9a-f]+-[0-9a-f]+)\.html")
#: A structured field's byte sequence of 32 bytes.
HASH = re.compile(r":([A-Za-z0-9+/]{43}=):")


def switched_on() -> bool:
    return os.environ.get("HYPERDRAFT_YARD_DICTIONARIES", "").strip().lower() not in ("off", "false", "0", "no")


def _read(version: Version, name: str) -> bytes | None:
    path = file_inside(version.build.parent / "differences", name)
    try:
        return path.read_bytes() if path else None
    except OSError:  # a publish removes those of older versions
        return None


def _match(version: Version, name: str) -> str | None:
    """The addresses the file ``name`` is of use for, or None where a browser is not told to keep it."""
    if not switched_on():
        return None
    try:
        match = json.loads(_read(version, "told.json") or b"{}").get(name)
    except (ValueError, AttributeError):
        return None
    return match if isinstance(match, str) and MATCH.fullmatch(match) else None


def _held(request: Request) -> bytes | None:
    """The hash of the file the browser holds, where the answer may be a difference from it."""
    said = request.headers.getlist("available-dictionary")
    named = HASH.fullmatch(said[0].strip()) if len(said) == 1 else None
    if named is None or request.method != "GET" or "range" in request.headers:
        return None
    if request.headers.get("sec-fetch-site", "same-origin") != "same-origin" and request.headers.get("sec-fetch-mode") != "navigate":
        return None  # another site's page asks for it (RFC 9842, 9.3.3)
    return base64.b64decode(named.group(1)) if takes(request.headers.get("accept-encoding", ""), CODING) else None


def second_page(game: Game, name: str) -> tuple[Path, Version] | None:
    """The page whose second address is ``name``, and the version it is of, as ``Game.file`` finds the others."""
    named = SECOND_ADDRESS.fullmatch(name)
    version = next((v for v in (game.live, *game.was) if named and v.version == named.group(1)), None)
    page = version.file(PAGE) if version and _match(version, PAGE) else None
    return (page, version) if page and version else None


def with_difference(whole: Response, name: str, version: Version, request: Request) -> Response:
    """``whole``, the answer that sends the file ``name`` of ``version``, or the one that sends its difference.

    A difference's tag is the whole file's with what it is a difference from after it. A browser that asks whether what
    it unpacked from one is still the file is told so (304), whatever it holds by then: a game open while a new build
    comes brings its scripts, starts again on them, and is asked for each a second time.
    """
    file = PAGE if SECOND_ADDRESS.fullmatch(name) else name
    match = _match(version, file)
    if match is None:
        return whole
    whole.headers["Vary"] = "Accept-Encoding, Available-Dictionary"
    if name != PAGE:
        whole.headers["Use-As-Dictionary"] = f'match="/roguelike/{version.id}/{match}"'
    elif "if-none-match" in request.headers:
        whole.headers["Link"] = f'</roguelike/{version.id}/assets/page-{version.version}.html>; rel="compression-dictionary"'
    tag = whole.headers["ETag"].strip('"')
    unpacked = re.search(rf'"{re.escape(tag)}(?:-{CODING}-[0-9a-f]{{16}})?"', request.headers.get("if-none-match", ""))
    if unpacked:
        whole.headers["ETag"] = unpacked.group()
        return whole
    held = _held(request)
    # The file's name is made of the hash's 32 bytes, never of the letters in the request.
    body = _read(version, f"made/{file}.{held.hex()}.dcz") if held else None
    if body is None or not body.startswith(MAGIC + held):
        return whole
    headers = {k: v for k, v in whole.headers.items() if k not in ("content-length", "accept-ranges")}
    return Response(body, headers={**headers, "content-encoding": CODING, "etag": f'"{tag}-{CODING}-{held.hex()[:16]}"'})

"""A changed script as its difference from the older one the browser holds (RFC 9842, Compression Dictionary Transport).

A publish leaves beside a version's build what its scripts are as differences from those of the versions before it
(scripts/roguelike/differences.py), so an answer only picks a file:

    <id>/<version>/differences/scripts.json             {"assets/index-<hash>.js": "assets/index-*.js", ...}
    <id>/<version>/differences/<script>.<sha-256>.dcz   the script, as a difference from the one with that hash

A script that ``scripts.json`` names tells the browser to keep it for the addresses beside its name
(``Use-As-Dictionary``). Asked for a later build's, a browser that knows how says the hash of the one it holds
(``Available-Dictionary``), and gets the difference where there is one. Every other request gets the bytes it gets
without all this. HYPERDRAFT_YARD_DICTIONARIES=off switches it off.
"""

from __future__ import annotations

import base64
import json
import os
import re

from starlette.requests import Request
from starlette.responses import Response

from .cache_headers import takes
from .client_pages import file_inside
from .shelf import Version

CODING = "dcz"
#: The eight bytes every ``dcz`` begins with; the hash of what it is a difference from comes after them.
MAGIC = bytes.fromhex("5e2a4d1820000000")
MATCH = re.compile(r"assets/[A-Za-z0-9_./-]+-\*\.[a-z0-9]+")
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
    """The addresses the script ``name`` is of use for, or None where it is no dictionary."""
    try:
        match = json.loads(_read(version, "scripts.json") or b"{}").get(name)
    except (ValueError, AttributeError):
        return None
    return match if isinstance(match, str) and MATCH.fullmatch(match) else None


def _held(request: Request) -> bytes | None:
    """The hash of the script the browser holds, where the answer may be a difference from it."""
    said = request.headers.getlist("available-dictionary")
    named = HASH.fullmatch(said[0].strip()) if len(said) == 1 else None
    if named is None or request.method != "GET" or "range" in request.headers or request.headers.get("sec-fetch-site", "same-origin") != "same-origin":
        return None
    return base64.b64decode(named.group(1)) if takes(request.headers.get("accept-encoding", ""), CODING) else None


def with_difference(whole: Response, name: str, version: Version, request: Request) -> Response:
    """``whole``, the answer that sends the script ``name`` of ``version``, or the one that sends its difference."""
    match = _match(version, name) if switched_on() else None
    if match is None:
        return whole
    whole.headers["Use-As-Dictionary"] = f'match="/roguelike/{version.id}/{match}"'
    whole.headers["Vary"] = "Accept-Encoding, Available-Dictionary"
    held = _held(request)
    # The file's name is made of the hash's 32 bytes, never of the letters in the request.
    body = _read(version, f"{name}.{held.hex()}.dcz") if held else None
    if body is None or not body.startswith(MAGIC + held):
        return whole
    headers = {k: v for k, v in whole.headers.items() if k not in ("content-length", "accept-ranges")}
    return Response(body, headers={**headers, "content-encoding": CODING, "etag": f'"{held.hex()[:32]}-{CODING}"'})

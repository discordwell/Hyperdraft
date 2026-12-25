"""The roguelikes at /roguelike/<id>/: static YARD builds, read from the published folder (shelf.py).

Which games there are, and which version of each, is asked of the folder on every request, so nothing here is set up
a game at a time and nothing restarts when one is published (scripts/roguelike/publish.sh). ``/roguelike/games.json``
is the list the front door draws. An address of no live game falls through to the site's own pages. An id a game was
formerly served under answers 308 to its new address, subpath kept.

A build is a static site whose engine runs in the page, so serving it is serving files, with three exceptions:

- Its art. The first game's client reads ``art/<style>/status.json`` at start-up to learn which pictures exist, and
  draws every other one in code. Its pictures are not in its build: production mounts the host's ``art-runs``
  read-only (docker-compose.prod.yml), and ``art/<style>/`` is read from the finals folder its row names. The status
  is written here from what is on disk at request time, the way the client's own ``scripts/sync-art.ts`` writes it at
  build time: real art by flat file name, WebP before PNG, and stand-ins from ``standin/``. A folder not on disk holds
  no images, and every picture is drawn in code.
- Its run logs. The client sends each run's record to ``runlog`` beside the page; ``POST /roguelike/<id>/runlog`` is
  streamed to the run log service (yard/tools/play-server/hosted.ts, compose service ``runlog``) and its answer
  returned. With the service down the answer is 503, so the browser keeps the chunk and sends it later. Nothing of the
  request is logged. Any id is taken, so a tab opened before a game moved still records.
- Its ask. ``POST /roguelike/<id>/ask`` answers a question about the game from the live version's ``wiki/ask.json``
  (ask.py).

Pages, JSON and the scripts and style sheets that keep their names (the wiki's) are revalidated on every load, the
hashed ``assets/`` kept for a year, and pictures and sounds shown from the browser's copy while it asks for a newer one
(cache_headers.py). A script goes out as the copy the build pressed beside it (scripts/roguelike/build-yard.sh) to a
browser that takes one, and the page or a script as its difference from the older build's that the browser holds
(differences.py). A page's ETag is its version: two builds' pages can be of one size and one second, and a browser must
never be told that the one it holds is still the page. The pressed copy has a tag of its own, so no browser joins half
of one to half of the other. ``X-Game-Version`` names the version a file or an answer is of. Redirects are by path
alone: an absolute URL would say ``http://``, the scheme the server sees behind the TLS proxy.
"""

from __future__ import annotations

import os
import re
from pathlib import Path

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse
from starlette.responses import Response
from starlette.routing import BaseRoute, Match
from starlette.staticfiles import NotModifiedResponse
from starlette.types import Receive, Scope, Send

from .ask import AskSettings, mount_ask
from .cache_headers import FOREVER, NO_CACHE, REVALIDATE, SHOW_THEN_ASK, pressed
from .differences import PAGE, second_page, with_difference
from .shelf import HASHED, NAME, PAGES, STYLE, VERSION_HEADER, Game, Shelf, Version

IMAGE = re.compile(r"^(.*)\.(png|webp)$")
ART_STATUS = re.compile(rf"art/({STYLE.pattern})/status\.json")
# What runs or dresses a page: an old one under a new page is a broken page, so it is asked for before it is used.
SCRIPTS = (".js", ".css", ".wasm")
ADDRESS = re.compile(rf"/roguelike/({NAME.pattern})(?:/(.*))?", re.DOTALL)
#: What one says aloud or types off a film: /santa is /roguelike/santa/. Only a game that is live has one.
SHORT = re.compile(rf"/({NAME.pattern})/?")


def _images(folder: Path) -> dict[str, str]:
    """File stem to file name for every image in ``folder``, a WebP winning over a PNG of the same stem."""
    if not folder.is_dir():
        return {}
    found: dict[str, str] = {}
    for name in sorted(os.listdir(folder), key=lambda f: (not f.endswith(".webp"), f)):
        m = IMAGE.match(name)
        if m and m.group(1) not in found:
            found[m.group(1)] = name
    return found


def art_status(art_dir: Path, style: str) -> dict:
    """The client's ArtStatus (yard/packages/client/src/shared/assets/catalog.ts) for the art in ``art_dir``."""
    real = _images(art_dir)
    return {"style": style, "source": f"art/{style}" if real else None, "real": real, "standins": _images(art_dir / "standin")}


def _to(path: str, request: Request) -> RedirectResponse:
    query = request.url.query
    return RedirectResponse(path + (f"?{query}" if query else ""), status_code=308)


def _file(path: Path, name: str, version: Version, request: Request) -> Response:
    response = pressed(path, request.headers.get("accept-encoding", ""), {VERSION_HEADER: version.version})
    if name.startswith(HASHED):
        response.headers["Cache-Control"] = FOREVER
    elif name.endswith(PAGES):
        response.headers["Cache-Control"] = REVALIDATE
        response.headers["ETag"] = f'"{version.version}{"-br" if "Content-Encoding" in response.headers else ""}"'
    else:
        response.headers["Cache-Control"] = REVALIDATE if name.endswith(SCRIPTS) else SHOW_THEN_ASK
    if name.startswith(HASHED) or name == PAGE:
        response = with_difference(response, name, version, request)
    held = [tag.strip().removeprefix("W/") for tag in request.headers.get("if-none-match", "").split(",")]
    if response.headers["ETag"] not in held:
        return response
    unchanged = NotModifiedResponse(response.headers)
    if "Link" in response.headers:  # which it leaves out, and a browser with nothing else to fetch can best follow
        unchanged.headers["Link"] = response.headers["Link"]
    return unchanged


def answer(request: Request, game: Game, asked: str, name: str | None) -> Response:
    """The answer to ``/roguelike/<asked>/<name>`` (no ``name``: the address had no slash after the id)."""
    if request.method not in ("GET", "HEAD"):
        return Response(status_code=405, headers={"Allow": "GET, HEAD"})
    # A browser never sends one: it reads the address first. Taken as a name, ``assets/../index.html`` was the page kept for a year.
    if ".." in (name or "").split("/"):
        return Response(status_code=404)
    # The page's asset URLs are relative, so it must be read from its folder's URL, slash and all.
    if asked != game.id or name is None:
        return _to(f"/roguelike/{game.id}/{name or ''}", request)
    status = ART_STATUS.fullmatch(name)
    if status:
        style = status.group(1)
        return JSONResponse(art_status(game.live.pictures(style), style), headers=NO_CACHE)
    if name == "" or name.endswith("/"):
        name += "index.html"
    found = game.file(name) or second_page(game, name)
    if found:
        return _file(found[0], name, found[1], request)
    if game.file(f"{name}/index.html"):
        return _to(f"/roguelike/{game.id}/{name}/", request)
    return Response(status_code=404)


class GamePages(BaseRoute):
    """Every address under a game that is live when it is asked for. Any other is left to the routes after this one."""

    def __init__(self, shelf: Shelf):
        self.shelf = shelf

    def matches(self, scope: Scope) -> tuple[Match, Scope]:
        path = scope["path"] if scope["type"] == "http" else ""
        address = ADDRESS.fullmatch(path)
        short = None if address else SHORT.fullmatch(path)
        named = address or short
        game = self.shelf.now().find(named.group(1)) if named else None
        if named is None or game is None:
            return Match.NONE, {}
        return Match.FULL, {"game": game, "asked": named.group(1), "name": address.group(2) if address else None}

    async def handle(self, scope: Scope, receive: Receive, send: Send) -> None:
        await answer(Request(scope), scope["game"], scope["asked"], scope["name"])(scope, receive, send)


def mount_runlog(app: FastAPI, service: str | None) -> None:
    """``POST /roguelike/<id>/runlog``, streamed to the run log service at ``service`` (503 without one)."""

    async def forward(game_id: str, request: Request) -> Response:
        if not NAME.fullmatch(game_id):
            return JSONResponse({"ok": False, "error": "not found"}, status_code=404)
        down = JSONResponse({"ok": False, "error": "the run log service is not answering"}, status_code=503)
        if not service:
            return down
        headers = {"content-type": request.headers.get("content-type", "text/plain")}
        # As received: the service takes the rightmost entry, the one the site's proxy adds.
        if "x-forwarded-for" in request.headers:
            headers["x-forwarded-for"] = request.headers["x-forwarded-for"]
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(15.0, connect=2.0)) as client:
                r = await client.post(f"{service}/roguelike/{game_id}/runlog", content=request.stream(), headers=headers)
        except httpx.HTTPError:
            return down
        kept = {k: r.headers[k] for k in ("retry-after", "allow") if k in r.headers}
        return Response(r.content, status_code=r.status_code, media_type="application/json", headers=kept)

    app.add_api_route("/roguelike/{game_id}/runlog", forward, methods=["POST"], include_in_schema=False)


def mount_roguelikes(app: FastAPI, root: Path, art_root: Path | None = None, runlog_service: str | None = None, ask: AskSettings | None = None) -> Shelf:
    """Serve the games published in ``root`` at /roguelike/<id>/, their list, and the run log and ask routes.

    ``art_root`` is the host's ``art-runs`` folder, which each game's art folder is read from; ``runlog_service``
    is the run log service's base URL; ``ask`` the ask's settings (none: no key, so it answers 503).
    """
    shelf = Shelf(root, art_root)

    async def listed() -> JSONResponse:
        return JSONResponse({"games": shelf.now().rows}, headers=NO_CACHE)

    app.add_api_route("/roguelike/games.json", listed, methods=["GET", "HEAD"], include_in_schema=False)
    # Both before the games' own route, which takes every path under a game and answers a POST 405.
    mount_runlog(app, runlog_service)
    mount_ask(app, shelf, ask)
    app.router.routes.append(GamePages(shelf))
    return shelf

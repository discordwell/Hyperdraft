"""The roguelike shelf's games: static YARD builds served at /roguelike/<id>/.

The shelf is ``roguelike/games.json`` at the project root, written by
``scripts/roguelike/build-yard.sh`` from the games' release pins (one entry a
game, each built into ``roguelike/<id>/``; docs/yard/site/DESIGN.md 3). The
server serves exactly the games the list names and the list itself, at
``/roguelike/games.json``, which the shelf page and the front door read. A
folder the list does not name is not served. Each id a game was formerly
served under answers 308 to its new address, subpath kept.

A build is a static site whose engine runs in the page, so serving it is
serving files, with two exceptions:

- Its art. A YARD client reads ``art/<style>/status.json`` at start-up to learn
  which pictures exist, and draws every other one in code. The image never
  holds the art; production mounts the host's ``art-runs`` read-only
  (docker-compose.prod.yml), and each game's ``art/<style>/`` is read from the
  finals folder its entry names. The status is written here from what is on
  disk at request time, the way the client's own ``scripts/sync-art.ts`` writes
  it at build time: real art by flat file name, WebP before PNG, and stand-ins
  from ``standin/``. A folder not on disk holds no images, and every picture is
  drawn in code.
- Its run logs. The client sends each run's record to ``runlog`` beside the
  page; ``POST /roguelike/<id>/runlog`` is streamed to the run log service
  (yard/tools/play-server/hosted.ts, compose service ``runlog``) and its answer
  returned. With the service down the answer is 503, so the browser keeps the
  chunk and sends it later. Nothing of the request is logged. Any id is taken,
  so a tab opened before a game moved still records.
- Its ask. ``POST /roguelike/<id>/ask`` answers a question about the game from
  the game's ``wiki/ask.json`` (ask.py), and only for a game the list names.

Pages and JSON are revalidated on every load and the hashed ``assets/`` kept
for a year (cache_headers.py), so a redeploy never leaves a visitor on a page
whose scripts are gone. A folder URL typed without its slash is redirected by
path alone: the absolute URL Starlette would write says ``http://``, the
scheme it sees behind the TLS proxy.
"""

from __future__ import annotations

import json
import logging
import os
import re
from pathlib import Path

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse
from starlette.datastructures import URL
from starlette.responses import Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope

from .ask import AskSettings, mount_ask
from .cache_headers import FOREVER, NO_CACHE, REVALIDATE

log = logging.getLogger(__name__)

IMAGE = re.compile(r"^(.*)\.(png|webp)$")
ART_STATUS = re.compile(r"^art/([A-Za-z0-9_-]+)/status\.json$")
GAME_ID = re.compile(r"^[a-z0-9][a-z0-9-]*$")
ART_FOLDER = re.compile(r"^art-runs/[A-Za-z0-9_][A-Za-z0-9_./-]*$")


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


class RoguelikeFiles(StaticFiles):
    """One game's build, with its art status read from disk."""

    async def get_response(self, path: str, scope: Scope) -> Response:
        m = ART_STATUS.match(path.replace(os.sep, "/"))
        if m:
            status = art_status(Path(str(self.directory)) / "art" / m.group(1), m.group(1))
            return JSONResponse(status, headers=NO_CACHE)
        response = await super().get_response(path, scope)
        if isinstance(response, RedirectResponse):
            to = URL(response.headers["location"])
            response.headers["location"] = to.path + (f"?{to.query}" if to.query else "")
        return response

    def file_response(self, full_path: str | os.PathLike[str], stat_result: os.stat_result, scope: Scope, status_code: int = 200) -> Response:
        response = super().file_response(full_path, stat_result, scope, status_code)
        served = Path(full_path)
        if served.suffix in (".html", ".json"):
            response.headers["Cache-Control"] = REVALIDATE
        elif served.parent == Path(str(self.directory)) / "assets":
            response.headers["Cache-Control"] = FOREVER
        return response


class ArtFiles(StaticFiles):
    """A game's art: the finals folder its entry names, with the status written from what is in it."""

    def __init__(self, directory: Path, style: str):
        super().__init__(directory=str(directory), check_dir=False)
        self.style = style

    async def check_config(self) -> None:
        # A folder not seeded on this host is no error: its status says so, and every picture is drawn in code.
        if Path(str(self.directory)).is_dir():
            await super().check_config()

    async def get_response(self, path: str, scope: Scope) -> Response:
        if path.replace(os.sep, "/") == "status.json":
            return JSONResponse(art_status(Path(str(self.directory)), self.style), headers=NO_CACHE)
        if not Path(str(self.directory)).is_dir():
            return Response(status_code=404)
        return await super().get_response(path, scope)


def read_games(root: Path) -> list[dict]:
    """The games ``roguelike/games.json`` lists; none when it is missing or unreadable."""
    try:
        games = json.loads((root / "games.json").read_text())["games"]
    except (OSError, ValueError, KeyError, TypeError) as e:
        if (root / "games.json").exists():
            log.error("roguelike/games.json could not be read (%s): no game is served", e)
        return []
    return [g for g in games if isinstance(g, dict) and isinstance(g.get("id"), str) and GAME_ID.match(g["id"])]


def mount_runlog(app: FastAPI, service: str | None) -> None:
    """``POST /roguelike/<id>/runlog``, streamed to the run log service at ``service`` (503 without one)."""

    async def forward(game_id: str, request: Request) -> Response:
        if not GAME_ID.match(game_id):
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


def _redirect(old: str, new: str, app: FastAPI) -> None:
    """``/roguelike/<old>`` and everything under it answer 308 to the same place under ``/roguelike/<new>/``."""

    async def moved(request: Request, rest: str = "") -> RedirectResponse:
        query = request.url.query
        return RedirectResponse(f"/roguelike/{new}/{rest}" + (f"?{query}" if query else ""), status_code=308)

    app.add_api_route(f"/roguelike/{old}", moved, methods=["GET", "HEAD"], include_in_schema=False)
    app.add_api_route(f"/roguelike/{old}/{{rest:path}}", moved, methods=["GET", "HEAD"], include_in_schema=False)


def mount_roguelikes(app: FastAPI, root: Path, art_root: Path | None = None, runlog_service: str | None = None, ask: AskSettings | None = None) -> list[str]:
    """Serve the games ``root/games.json`` lists at /roguelike/<id>/, the list, and the run log and ask routes. Returns the ids served.

    ``art_root`` is the host's ``art-runs`` folder, which each game's art folder is read from; ``runlog_service``
    is the run log service's base URL; ``ask`` the ask's settings (none: no key, so it answers 503).
    """
    games = read_games(root)

    async def listed() -> JSONResponse:
        return JSONResponse({"games": games}, headers=NO_CACHE)

    app.add_api_route("/roguelike/games.json", listed, methods=["GET", "HEAD"], include_in_schema=False)
    # Both before the games' mounts below: a mount on /roguelike/<id> takes every path under it, and answers a POST 405.
    mount_runlog(app, runlog_service)
    mount_ask(app, root, games, ask)
    served = []
    for g in games:
        game = root / g["id"]
        if not (game / "index.html").is_file():
            log.error("roguelike/games.json lists %s, but roguelike/%s holds no build: not served", g["id"], g["id"])
            continue
        url = f"/roguelike/{g['id']}"
        for old in g.get("formerly") or []:
            if isinstance(old, str) and GAME_ID.match(old):
                _redirect(old, g["id"], app)

        # The page's asset URLs are relative, so it must be read from its folder's URL, slash and all.
        async def to_folder(url: str = url) -> RedirectResponse:
            return RedirectResponse(f"{url}/", status_code=308)

        app.add_api_route(url, to_folder, methods=["GET", "HEAD"], include_in_schema=False)
        art = g.get("art")
        if art_root is not None and isinstance(art, dict) and ART_FOLDER.match(str(art.get("folder"))) and ".." not in str(art["folder"]).split("/"):
            style = str(art.get("style"))
            if re.match(r"^[A-Za-z0-9_-]+$", style):
                folder = art_root / str(art["folder"]).removeprefix("art-runs/")
                app.mount(f"{url}/art/{style}", ArtFiles(folder, style), name=f"roguelike-{g['id']}-art")
        app.mount(url, RoguelikeFiles(directory=str(game), html=True), name=f"roguelike-{g['id']}")
        served.append(g["id"])
    return served

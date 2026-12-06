"""The roguelike shelf's games: static YARD builds served at /roguelike/<id>/.

Each folder under ``roguelike/`` at the project root holding an ``index.html``
is one game's build (the Dockerfile's yard-builder stage writes
``roguelike/four-dollars``). The build is a static site whose engine runs in
the page, so serving it is serving files, with one exception: its art.

A YARD client reads ``art/<style>/status.json`` at start-up to learn which
pictures exist, and draws every other one in code. The image never holds the
art (the build sees only LFS pointers); production bind-mounts a frozen finals
folder over ``art/<style>/`` (docker-compose.prod.yml). So the status is
written here from what is on disk at request time, the way the client's own
``scripts/sync-art.ts`` writes it at build time: real art by flat file name,
WebP before PNG, and stand-ins from ``standin/``. Without the mount the folder
holds no images and every picture is drawn in code.
"""

from __future__ import annotations

import os
import re
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import JSONResponse, RedirectResponse
from starlette.staticfiles import StaticFiles
from starlette.types import Scope

IMAGE = re.compile(r"^(.*)\.(png|webp)$")
ART_STATUS = re.compile(r"^art/([A-Za-z0-9_-]+)/status\.json$")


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

    async def get_response(self, path: str, scope: Scope):
        m = ART_STATUS.match(path.replace(os.sep, "/"))
        if m:
            status = art_status(Path(str(self.directory)) / "art" / m.group(1), m.group(1))
            return JSONResponse(status, headers={"Cache-Control": "no-cache"})
        return await super().get_response(path, scope)


def mount_roguelikes(app: FastAPI, root: Path) -> list[str]:
    """Serve every built game under ``root`` at /roguelike/<id>/. Returns the ids served."""
    if not root.is_dir():
        return []
    served = []
    for game in sorted(p for p in root.iterdir() if (p / "index.html").is_file()):
        url = f"/roguelike/{game.name}"

        # The page's asset URLs are relative, so it must be read from its folder's URL, slash and all.
        async def to_folder(url: str = url) -> RedirectResponse:
            return RedirectResponse(f"{url}/", status_code=308)

        app.add_api_route(url, to_folder, methods=["GET", "HEAD"], include_in_schema=False)
        app.mount(url, RoguelikeFiles(directory=str(game), html=True), name=f"roguelike-{game.name}")
        served.append(game.name)
    return served

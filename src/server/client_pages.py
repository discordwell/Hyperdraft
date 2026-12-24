"""The built client's pages: its files as they are, and ``index.html`` for every address the client draws itself.

``file_inside`` is the only way from a request's path to the disk. Until 2026-12-21 the path was joined to the
client's folder and served if it existed, so an address holding ``..%2f``, or a second leading slash, read any file
the server could read, its saved logins among them.
"""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

from .cache_headers import NO_CACHE, HashedFiles

#: Addresses that belong to the API and the socket: a page must never answer for them.
NOT_PAGES = ("api", "socket.io")


def file_inside(folder: Path, name: str) -> Path | None:
    """The file ``name`` names inside ``folder``, or None where there is none or it lies outside, by any route."""
    try:
        path = (folder / name).resolve()
        return path if path.is_relative_to(folder.resolve()) and path.is_file() else None
    except (OSError, ValueError, RuntimeError):  # a name no disk can hold: too long, or with a NUL in it; a link that leads to itself
        return None


def add_client_pages(app: FastAPI, folder: Path) -> None:
    """Serve the client built into ``folder``. Its last route takes every address left, so add it after all others."""
    app.mount("/assets", HashedFiles(directory=str(folder / "assets")), name="frontend-assets")

    @app.get("/")
    async def serve_spa_root() -> FileResponse:
        """Serve the SPA index.html for root."""
        return FileResponse(folder / "index.html", headers=NO_CACHE)

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str) -> FileResponse:
        """Serve the SPA for all non-API routes."""
        if full_path.split("/", 1)[0] in NOT_PAGES:
            raise HTTPException(status_code=404, detail="Not found")
        file = file_inside(folder, full_path)
        if file is None:
            return FileResponse(folder / "index.html", headers=NO_CACHE)
        return FileResponse(file, headers=NO_CACHE if file.suffix == ".html" else None)

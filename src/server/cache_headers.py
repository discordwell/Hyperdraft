"""Cache-Control for the built pages the server hands out (the SPA, each roguelike).

A built ``index.html`` names its build's scripts by content hash
(``assets/index-<hash>.js``). Without a Cache-Control header a browser guesses
how long its copy stays fresh from the file's age, so after a deploy it can
reuse an old page that asks for scripts the new container no longer has: a
blank page until a hard reload. So pages and the small JSON files read at
start-up are revalidated on every load (``no-cache``: the ETag makes that a
304), and the hashed files, whose names change whenever their content does,
are kept for a year. A game's pictures and sounds keep their names from one
version to the next: the browser shows the copy it has at once and asks for a
newer one behind it (``SHOW_THEN_ASK``), so a player on a slow line waits for
each of them once (Harrow's first scene took 17 seconds, 2026-12-22).

A build may leave a file pressed beside itself (``index-<hash>.js.br``, written once by ``frontend/press.mjs`` with
brotli at its hardest). ``pressed`` picks that copy for a browser that takes it: smaller than what the proxy in front
can press while somebody waits, and the proxy leaves an answer alone that says how it is encoded.
"""

from __future__ import annotations

import mimetypes
import os

from starlette.datastructures import Headers
from starlette.responses import FileResponse, Response
from starlette.staticfiles import NotModifiedResponse, StaticFiles
from starlette.types import Scope

REVALIDATE = "no-cache"
FOREVER = "public, max-age=31536000, immutable"
SHOW_THEN_ASK = "public, max-age=0, stale-while-revalidate=2592000"

NO_CACHE = {"Cache-Control": REVALIDATE}


def takes(accepts: str, coding: str) -> bool:
    """Whether an ``Accept-Encoding`` header names ``coding`` and does not refuse it (``br;q=0``)."""
    for one in accepts.lower().split(","):
        name, _, weight = one.partition(";")
        if name.strip() == coding:
            return weight.replace(" ", "").rstrip("0") not in ("q=", "q=0.")
    return False


def pressed(path: str | os.PathLike[str], accepts: str, headers: dict[str, str] | None = None) -> FileResponse:
    """The answer that sends ``path``, or its brotli copy where the build left one and ``accepts`` takes it."""
    copy, headers = f"{os.fspath(path)}.br", dict(headers or {})
    if os.path.islink(copy) or not os.path.isfile(copy):  # a link could lead out of the folder
        return FileResponse(path, headers=headers, stat_result=os.stat(path))
    headers["Vary"] = "Accept-Encoding"
    if not takes(accepts, "br"):
        return FileResponse(path, headers=headers, stat_result=os.stat(path))
    headers["Content-Encoding"] = "br"
    return FileResponse(copy, headers=headers, stat_result=os.stat(copy), media_type=mimetypes.guess_type(os.fspath(path))[0])


class HashedFiles(StaticFiles):
    """A build's ``assets/`` folder, every file named by its content's hash."""

    def file_response(self, full_path: str | os.PathLike[str], stat_result: os.stat_result, scope: Scope, status_code: int = 200) -> Response:
        asked = Headers(scope=scope)
        response = pressed(full_path, asked.get("accept-encoding", ""), {"Cache-Control": FOREVER})
        return NotModifiedResponse(response.headers) if self.is_not_modified(response.headers, asked) else response

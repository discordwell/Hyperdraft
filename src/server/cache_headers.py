"""Cache-Control for the built pages the server hands out (the SPA, each roguelike).

A built ``index.html`` names its build's scripts by content hash
(``assets/index-<hash>.js``). Without a Cache-Control header a browser guesses
how long its copy stays fresh from the file's age, so after a deploy it can
reuse an old page that asks for scripts the new container no longer has: a
blank page until a hard reload. So pages and the small JSON files read at
start-up are revalidated on every load (``no-cache``: the ETag makes that a
304), and the hashed files, whose names change whenever their content does,
are kept for a year.
"""

from __future__ import annotations

import os

from starlette.responses import Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope

REVALIDATE = "no-cache"
FOREVER = "public, max-age=31536000, immutable"

NO_CACHE = {"Cache-Control": REVALIDATE}


class HashedFiles(StaticFiles):
    """A build's ``assets/`` folder, every file named by its content's hash."""

    def file_response(self, full_path: str | os.PathLike[str], stat_result: os.stat_result, scope: Scope, status_code: int = 200) -> Response:
        response = super().file_response(full_path, stat_result, scope, status_code)
        response.headers["Cache-Control"] = FOREVER
        return response

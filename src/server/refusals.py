"""How the site says no, whatever was sent.

JSON may carry half a character (a lone surrogate, "\\ud800"), and no answer can be written with one in it. A refusal that
named what it refused broke on that, and whoever had sent it got a 500 (2026-12-24). It is told with a mark in its place."""
from __future__ import annotations

import json
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as Refused

FIRST = 20  # of what is wrong in one body


class Told(JSONResponse):
    def render(self, content: Any) -> bytes:
        return json.dumps(content, ensure_ascii=False, separators=(",", ":")).encode("utf-8", "replace")


async def _refused(_: Request, no: Refused) -> Told:
    return Told({"detail": no.detail}, status_code=no.status_code, headers=getattr(no, "headers", None))


async def _not_understood(_: Request, no: RequestValidationError) -> Told:
    """What is wrong and where, and not once more what was sent: a body that is no text could not be written back (a 500), and one of
    two megabytes came back as five (2026-12-24)."""
    return Told({"detail": [{at: wrong[at] for at in ("type", "loc", "msg")} for wrong in no.errors()[:FIRST]]}, status_code=422)


def add_refusals(app: FastAPI) -> None:
    app.add_exception_handler(Refused, _refused)
    app.add_exception_handler(RequestValidationError, _not_understood)

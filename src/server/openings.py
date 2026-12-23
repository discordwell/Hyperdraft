"""How many matches and drafts one address may open in an hour. Every match leaves files on the disk, so somebody who opens
them by a program must come to an end; a person, a house full of them and our own robots never do.

The address is the one ``ask.py`` goes by, and only a hash of it is held, in memory, until the hour is over. A request that
came by no proxy is from the machine itself and is not counted."""
from __future__ import annotations

import hashlib
import secrets
import time
from collections import Counter
from typing import Optional

from fastapi import HTTPException, Request
from starlette.datastructures import Headers

from src.server.ask import source_of

AN_HOUR = 600

_secret = secrets.token_bytes(16)
_opened: Counter[bytes] = Counter()
_hour = 0


def count(headers: Optional[Headers]) -> None:
    """One more is opened by a request with these headers. Refused when it is one too many."""
    global _hour
    forwarded_for = ", ".join(headers.getlist("x-forwarded-for")) if headers else ""
    if not forwarded_for:
        return
    if (hour := int(time.time() // 3600)) != _hour:
        _opened.clear()
        _hour = hour
    who = hashlib.blake2b(source_of(forwarded_for).encode(), key=_secret, digest_size=16).digest()
    if _opened[who] >= AN_HOUR:
        raise HTTPException(status_code=429, detail="That is a lot of matches for one hour. Try again a little later.")
    _opened[who] += 1


async def counted(request: Request) -> None:
    """What a route that opens a match or a draft runs first."""
    count(request.headers)

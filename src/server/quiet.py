"""How long it is since a person last did something at a card table or in a draft: a deploy restarts the server, and waits until nobody plays.

Whoever deploys asks ``GET /api/table/quiet``. It tells a number of seconds and nothing about anybody."""
from __future__ import annotations

import time
from typing import Optional

from fastapi import Request

NOBODY_S = 10 ** 9  # nobody has done anything since the server came up

_last: Optional[float] = None


def touched(request: Request) -> None:
    """What the tables, the draft and the older boards run at every request: a person who sends something plays, one who
    only looks does not. An AI from outside moves by ``/mcp`` and a bot in the server; a robot of ours that tries the page
    says so in its browser's name, or has none."""
    global _last
    browser = request.headers.get("user-agent", "")
    if request.method != "GET" and browser.startswith("Mozilla/") and "Headless" not in browser:
        _last = time.monotonic()


def quiet_s() -> int:
    return NOBODY_S if _last is None else int(time.monotonic() - _last)

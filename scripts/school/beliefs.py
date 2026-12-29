"""A page that is a list of beliefs: only what its owner touches changes."""
from __future__ import annotations

from pathlib import Path
from typing import Any, Optional, Sequence

import run as school
from pydantic import BaseModel, Field


class Belief(BaseModel):
    believe: str = Field(description="What you believe about this game, so that you could act on it")
    speaks_for: str = Field("", description="What has spoken for it so far, and in which matches")
    against: str = Field("", description="What has spoken against it so far, and in which matches")
    try_next: str = Field("", description="What you will do in a coming match to find out whether it is true")


class Changed(Belief):
    number: int = Field(description="Its number on your page")
    believe: str = Field("", description="Its new wording. Left out, the wording stays; so with the others")


class Struck(BaseModel):
    number: int
    why: str


def changed_page(page: list[dict[str, Any]], folder: Path, k: int, add: Optional[Sequence[Belief]], change: Optional[Sequence[Changed]],
                 strike: Optional[Sequence[Struck]]) -> tuple[list[dict[str, Any]], str]:
    """``page`` after match ``k`` with these changes; or why it cannot be so, and then nothing is changed."""
    there = {b["number"] for b in page}
    if gone := [c.number for c in (*(change or ()), *(strike or ())) if c.number not in there]:
        return page, f"Your page has no belief {', '.join(map(str, gone))}. Nothing was written."
    out = {s.number for s in strike or ()}
    now = [dict(b) for b in page if b["number"] not in out]
    for c in change or ():
        for b in now:
            if b["number"] == c.number:
                b |= {name: v for name, v in c.model_dump().items() if v}
    last = max((b["number"] for listed in (page, *(school.beliefs(folder, i) for i in range(k))) for b in listed), default=0)  # a number is never given twice
    now += [{"number": last + n, "since": k, **b.model_dump()} for n, b in enumerate(add or (), 1)]
    if (long := len(school.as_page(now))) > school.PAGE:
        return page, f"Your page would be {long} characters, and it holds {school.PAGE}. Nothing was written: strike what matters least, or say it shorter, and call this again with everything."
    return now, ""

"""What a card's own words leave open and people ask in the middle of a match: what it may be used on and when, what it does
not touch, what two cards do together, how to get rid of it, and whether to play it now or keep it.

One module a game, `src/wiki/about/<game>.py`, with `about()`: rows of a card's name, a question, its answer, and more ways to
ask it. Each stands on that card's page, and the search finds it by the card's name. A row about no one card stands in a chapter
of the manual: `#` and its id in place of the name. What the cards' data can say of all cards
at once is made there out of the data; the rest is written by hand. `tests/wiki/about/test_about_<game>.py` plays every one of them,
and fails on a question that nothing plays.
"""
from __future__ import annotations

import importlib
import importlib.util
import re
from collections.abc import Iterable

from src.wiki.schema import About

Row = tuple[str, ...]
NOW = re.compile(r"(?:When should I (?:play|use|lay|build|run|break|weld|set up|burn)|Should I (?:keep|burn|play)) (.+?)(?: early| or keep it| or play it)?(?: now)?\?|(.+): on the table or in the hearth\?")
"""A question whether to use a card now or later."""


def read(game: str) -> list[About]:
    name = f"{__name__}.{game}"
    rows: Iterable[Row] = importlib.import_module(name).about() if importlib.util.find_spec(name) else ()
    return [About(card=card, ask=ask, answer=answer, also=[*also, *(w for w in later(ask) if w not in also)]) for card, ask, answer, *also in rows]


def later(ask: str) -> list[str]:
    """The ways one asks whether to use a card now or later, for every row that answers it."""
    if not (found := NOW.fullmatch(ask)):
        return []
    name = found[1] or found[2]
    return [way.format(name) for way in ("when do i play {}", "should i play {} now or keep it", "when is {} good", "is {} worth it", "when do i use {}", "best time for {}", "save {} or use it now", "hold {} for later")]


def when(said: dict[str, str], *ways: str) -> Iterable[Row]:
    """A row for each card of which a guide or a count says when it is best. `ways`: more ways to ask it, "{}" for the name."""
    return ((name, f"When should I play {name}?", answer, *(way.format(name) for way in ways)) for name, answer in said.items())


def listed(names: Iterable[str], last: str = "and") -> str:
    """"Typhoon, Heavy Storm and Breaker"."""
    *first, end = names
    return f"{', '.join(first)} {last} {end}" if first else end


def of(names: Iterable[str], most: int = 6, last: str = "or") -> str:
    """The same with each name as a card's, and no more of them than one reads."""
    names = [f"[{n}]" for n in names]
    return listed(names if len(names) <= most else [*names[:most], "others"], last)

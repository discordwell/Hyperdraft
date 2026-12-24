"""What a card's own words leave open and people ask in the middle of a match: what it may be used on and when, what it does
not touch, what two cards do together, how to get rid of it, and whether to play it now or keep it.

One module a game, `src/wiki/about/<game>.py`, with `about()`: rows of a card's name, a question, its answer, and more ways to
ask it. Each stands on that card's page, and the search finds it by the card's name. What the cards' data can say of all cards
at once is made there out of the data; the rest is written by hand. `tests/wiki/about/test_<game>.py` plays every one of them,
and fails on a question that nothing plays.
"""
from __future__ import annotations

import importlib
import importlib.util
from collections.abc import Iterable

from src.wiki.schema import About

Row = tuple[str, ...]


def read(game: str) -> list[About]:
    name = f"{__name__}.{game}"
    rows: Iterable[Row] = importlib.import_module(name).about() if importlib.util.find_spec(name) else ()
    return [About(card=card, ask=ask, answer=answer, also=also) for card, ask, answer, *also in rows]


def listed(names: Iterable[str], last: str = "and") -> str:
    """"Typhoon, Heavy Storm and Breaker"."""
    *first, end = names
    return f"{', '.join(first)} {last} {end}" if first else end

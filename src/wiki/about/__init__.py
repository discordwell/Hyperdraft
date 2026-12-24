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
from collections import Counter
from collections.abc import Iterable

from src.wiki.schema import About

Row = tuple[str, ...]


def read(game: str) -> list[About]:
    name = f"{__name__}.{game}"
    rows: Iterable[Row] = importlib.import_module(name).about() if importlib.util.find_spec(name) else ()
    return [About(card=card, ask=ask, answer=answer, also=also) for card, ask, answer, *also in rows]


_MANY = 5  # a question asked of so many cards in the same words was made out of their data


def in_general(rows: list[Row]) -> list[Row]:
    """The same rows, where the first one written for a card alone is found by "is X good" and "how do I use X" too: they mean
    what is said of that card, and not one of the rows that are there for all cards alike."""
    same = Counter(ask.replace(card, "") for card, ask, *_ in rows)
    said, out = set(), []
    for card, ask, *rest in rows:
        if not card.startswith("#") and card not in said and same[ask.replace(card, "")] < _MANY:
            said.add(card)
            rest += [f"how do i use {card}", f"when should i play {card}", f"what is {card} good for", f"is {card} good"]
        out.append((card, ask, *rest))
    return out


def listed(names: Iterable[str], last: str = "and") -> str:
    """"Typhoon, Heavy Storm and Breaker"."""
    *first, end = names
    return f"{', '.join(first)} {last} {end}" if first else end


def of(names: Iterable[str], most: int = 6, last: str = "or") -> str:
    """The same with each name as a card's, and no more of them than one reads."""
    names = [f"[{n}]" for n in names]
    return listed(names if len(names) <= most else [*names[:most], "others"], last)

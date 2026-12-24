"""Creatures that a spell or a search puts onto the table: Magic's and the draft's, whose steps have one shape."""
from __future__ import annotations

from dataclasses import replace
from typing import Callable, Iterable

from src.table.game import Happening


def shown_first(things: list[Happening], came: Iterable[str], worth: Callable[[str], int]) -> list[Happening]:
    """``things``, and the step that leaves a creature of ``came`` on the table ends with a beat that shows it. Nobody cast it, so nobody has
    read it: it is held up like one that was. Of several at once the dearest."""
    left, told = list(came), []
    for h in things:
        here = [i for i in left if h.board is None or i in h.board["you"]["creatures"] or i in h.board["foe"]["creatures"]]
        left = [i for i in left if i not in here]
        told.append(replace(h, beats=(*h.beats, {"kind": "comes", "shows": max(here, key=worth)})) if here else h)
    return told

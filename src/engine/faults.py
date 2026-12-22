"""What happens when a card's own code trips.

In a match the effect is skipped, written on the game (``state.faults``) and the game goes on; the table tells the
player which card it was (``src/table/match.py``). Where ``HYPERDRAFT_STRICT=1`` is set (every test) or inside
``raising()`` (bot matches that measure something) the exception goes on up, so a broken card is a failure there.

Engine code that calls into a card goes through ``effect``, or catches the exception itself and calls ``tripped``.
"""
from __future__ import annotations

import logging
import os
import traceback
from contextlib import contextmanager
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Callable, Iterator, Optional

if TYPE_CHECKING:
    from .types import GameState

log = logging.getLogger(__name__)
_raising = 0


@dataclass(frozen=True)
class Fault:
    """One effect that was skipped. ``card`` is the card's name, empty when no card was behind it; ``doing`` is the part
    of it that tripped, as a player would name it ("ability", "spell", "attack")."""

    card: str
    doing: str
    turn: int
    trace: str


def strict() -> bool:
    return _raising > 0 or os.environ.get("HYPERDRAFT_STRICT") == "1"


@contextmanager
def raising() -> Iterator[None]:
    """Inside, a card that trips raises."""
    global _raising
    _raising += 1
    try:
        yield
    finally:
        _raising -= 1


def tripped(state: GameState, source: Optional[str], doing: str) -> None:
    """Call in an ``except`` block: raise it again under ``strict``, else write it down, once a turn for each card
    and part (a broken standing effect is asked thousands of times a turn)."""
    if strict():
        raise  # noqa: PLE0704: the exception being handled
    obj = state.objects.get(source) if source else None
    card, turn = obj.name if obj is not None else "", state.turn_number
    if any((f.card, f.doing, f.turn) == (card, doing, turn) for f in state.faults):
        return
    trace = traceback.format_exc()
    log.error("%s broke on turn %d (its %s):\n%s", card or source or "the game", turn, doing, trace)
    state.faults.append(Fault(card, doing, turn, trace))


def effect(state: GameState, source: Optional[str], doing: str, fn: Callable[..., Any], *args: Any,
           **kwargs: Any) -> list:
    """The events a card's effect returns; none when it trips."""
    try:
        events = fn(*args, **kwargs)
        return events if isinstance(events, list) else list(events or ())
    except Exception:
        tripped(state, source, doing)
        return []

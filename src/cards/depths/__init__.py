"""Depths' cards. ``fleets`` is the game at the table (``src/engine/depths_core.py``). The two older sets belong to the
older engine (``src/engine/depths.py``) and load only when something asks for them."""
from __future__ import annotations

from typing import Any


def __getattr__(name: str) -> Any:
    if name in ("SUBS_CARDS", "ABYS_CARDS", "DEPTHS_CARDS"):
        from .abyssal_expanse import ABYS_CARDS
        from .submarine_fleet import SUBS_CARDS

        globals().update(SUBS_CARDS=SUBS_CARDS, ABYS_CARDS=ABYS_CARDS, DEPTHS_CARDS={**SUBS_CARDS, **ABYS_CARDS})
        return globals()[name]
    if name in ("DEPTHS_OPTIMIZED_DECKS", "DEPTHS_STARTER_DECKS"):
        from . import decks

        return getattr(decks, name)
    raise AttributeError(name)

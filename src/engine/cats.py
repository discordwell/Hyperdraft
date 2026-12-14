"""The engine-level mode adapter for the shared ``Game`` a Cats session holds.

Cats is played on its pure core (``src/engine/cats_core.py``), which the server
mode (``src/server/modes/cats.py``) runs. A Cats session still builds the shared
``Game`` as its shell (players, ``start_game``, the turn manager);
``mode_adapter._build_cats_adapter`` imports ``CatsModeAdapter`` from here for
it. The shell holds no Cats cards, so it has no mana, never loses a game to an
empty library and deals no opening hand.
"""

from __future__ import annotations


def _cats_mode_adapter_class():
    """Build the CatsModeAdapter class lazily to dodge the mode_adapter <-> cats import cycle."""
    from src.engine.mode_adapter import GameModeAdapter

    class CatsModeAdapter(GameModeAdapter):
        """The shared ``Game``'s adapter for a Cats session: no mana, no empty-library loss, no opening hand."""

        mode = "cats"

        def overdraw_burns(self, state) -> bool:
            return False

        def handle_empty_library_draw(self, player, state):
            return []

        def create_mana_system(self, state):
            return None

        async def setup_starting_hands(self, game, player_ids):
            return True

    return CatsModeAdapter


def CatsModeAdapter(*args, **kwargs):
    """Public constructor — produces a CatsModeAdapter instance via the lazy class builder."""
    cls = _cats_mode_adapter_class()
    return cls(*args, **kwargs)

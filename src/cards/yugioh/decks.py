"""The eight Yu-Gi-Oh! decks the server offers, in the order it offers them.

The match route, the bot-game route, ``/ygo-decks`` and the puzzle loader read
this table. The order matters: a deck the request leaves out is drawn with
``random.choice`` over these keys, so one seed picks one deck.
"""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Optional

from src.engine.types import CardDefinition

from .ygo_classic import KAIBA_DECK, KAIBA_EXTRA_DECK, YUGI_DECK, YUGI_EXTRA_DECK
from .ygo_optimized import YGO_OPTIMIZED_DECKS
from .ygo_starter import SPELLCASTER_DECK, SPELLCASTER_EXTRA_DECK, WARRIOR_DECK, WARRIOR_EXTRA_DECK


@dataclass(frozen=True)
class YgoDeck:
    name: str
    archetype: str
    description: str
    optimized: bool
    main: list[CardDefinition]
    extra: list[CardDefinition]
    # The legacy bot's hints (summon and set priorities); None for a Starter deck.
    strategy: Optional[dict]


def _optimized(key: str) -> YgoDeck:
    deck = YGO_OPTIMIZED_DECKS[key]
    strategy = deck["strategy"]
    return YgoDeck(strategy["name"], strategy["archetype"], strategy["description"], True,
                   deck["deck"], deck["extra"], strategy)


def _starter(name: str, main: list[CardDefinition], extra: list[CardDefinition]) -> YgoDeck:
    return YgoDeck(name, "Starter", f"Classic {name} deck", False, main, extra, None)


YGO_DECKS: dict[str, YgoDeck] = {
    **{key: _optimized(key) for key in ("goat_control", "monarch_control", "chain_burn", "dragon_beatdown")},
    "yugi": _starter("Yugi Starter", YUGI_DECK, YUGI_EXTRA_DECK),
    "kaiba": _starter("Kaiba Starter", KAIBA_DECK, KAIBA_EXTRA_DECK),
    "warrior": _starter("Warrior Starter", WARRIOR_DECK, WARRIOR_EXTRA_DECK),
    "spellcaster": _starter("Spellcaster Starter", SPELLCASTER_DECK, SPELLCASTER_EXTRA_DECK),
}


def resolve_deck_key(deck_id: Optional[str]) -> str:
    """``deck_id`` when it names a deck, else a deck drawn with the global ``random``."""
    return deck_id if deck_id in YGO_DECKS else random.choice(list(YGO_DECKS))

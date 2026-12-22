"""The four fleets of Depths as they are played at the table (rules: ``src/engine/depths_core.py``)."""
from src.cards.depths.fleets.cards import CARDS, KEYWORDS
from src.cards.depths.fleets.decks import FLEETS, Fleet


def card(name: str):
    return CARDS[name]


__all__ = ["CARDS", "FLEETS", "KEYWORDS", "Fleet", "card"]

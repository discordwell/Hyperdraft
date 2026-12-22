"""
Hyperdraft Deck System

Provides deck definitions and standard netdecks for gameplay.
"""

from .deck import Deck, DeckEntry, load_deck, validate_deck
from .standard_decks import STANDARD_DECKS, get_deck
from .netdecks import NETDECKS, get_netdeck
from .served import ALL_DECKS, get_random_deck

__all__ = [
    'Deck',
    'DeckEntry',
    'load_deck',
    'validate_deck',
    'STANDARD_DECKS',
    'get_deck',
    'get_random_deck',
    'NETDECKS',
    'get_netdeck',
    'ALL_DECKS',
]

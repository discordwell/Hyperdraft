"""The Magic cards as the deck builder asks for them: by a set's code. There is one set, the cards of the eight decks."""

from dataclasses import dataclass
from typing import Optional

from src.cards import ALL_CARDS


@dataclass
class SetInfo:
    """What is told of a set."""
    code: str
    name: str
    card_count: int


SET_TO_CARDS: dict[str, dict] = {"MTG": ALL_CARDS}
SETS: dict[str, SetInfo] = {"MTG": SetInfo("MTG", "Magic", len(ALL_CARDS))}


def get_set_info(set_code: str) -> Optional[SetInfo]:
    return SETS.get(set_code.upper())


def get_cards_in_set(set_code: str) -> dict:
    """The cards of a set by name; none for a code that names no set."""
    return SET_TO_CARDS.get(set_code.upper(), {})


def get_sets_for_card(card_name: str) -> list[str]:
    """The codes of the sets that hold a card of this name."""
    return [code for code, cards in SET_TO_CARDS.items() if card_name in cards]

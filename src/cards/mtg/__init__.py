"""The Magic cards: every card the eight decks of `src/decks/served.py` play, one file a colour. `CARDS` has them by name.

A new card is a definition in its colour's file; nothing else lists it. The printed and fan-made sets these came from
were taken out on 2026-12-22 and are kept whole under the tag `card-library-2026-12-22`.
"""

from src.engine.types import CardDefinition

from . import black, blue, colorless, gold, green, lands, red, white

CARDS: dict[str, CardDefinition] = {
    card.name: card
    for colour in (white, blue, black, red, green, gold, colorless, lands)
    for card in vars(colour).values()
    if isinstance(card, CardDefinition)
}

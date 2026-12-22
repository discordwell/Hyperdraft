"""The Magic decks the Draft door serves.

`/api/match/decks` lists these, and a match or bot game whose deck id is
missing or unknown is dealt one of them at random. They were chosen with the
gap census in tests/test_mtg_deck_census.py: one deck per archetype and colour
pair, the one with the fewest copies of cards the engine does not carry out,
each of its 60 cards resolved and its label distinct. `STANDARD_DECKS` and
`NETDECKS` keep every deck for the tests and tournament scripts that name them.
"""

import random

from .deck import Deck
from .netdecks import NETDECKS

# The server routes import this name; it no longer holds all decks (MTG-13 renames it).
ALL_DECKS: dict[str, Deck] = {
    deck_id: NETDECKS[deck_id]
    for deck_id in (
        "azorius_simulacrum_netdeck",                     # Azorius Control · Control
        "mono_red_netdeck",                               # Mono-Red Aggro · Aggro
        "sc32_2026_02_03_1st_mono_green_landfall_netdeck",  # Mono-Green Landfall · Aggro
        "golgari_midrange_netdeck",                       # Golgari Midrange · Midrange
        "sc64_2026_02_02_7th_ub_netdeck",                 # UB · Midrange
        "sc32_2026_02_03_4th_izzet_lessons_netdeck",      # Izzet Lessons · Midrange
        "jeskai_control_netdeck",                         # Jeskai Control · Control
        "simic_ouroboroid_netdeck",                       # Simic Ouroboroid · Combo
    )
}


def get_random_deck() -> Deck:
    """A served deck, at random."""
    return random.choice(list(ALL_DECKS.values()))

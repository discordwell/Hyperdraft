"""CATS — the 5 Commander Cats. A seat's Commander is always in play for it; each has one effect."""

from __future__ import annotations

from src.engine.cats_core import (
    COMMANDER,
    CardSpec,
    DRAW,
    NAP,
    PEEK,
    PileCap,
    PileScore,
    ROUND_START,
    SNACK,
    Triggered,
    TrinketCap,
)

from .card import card

SIR_REGINALD_LOAFINGTON = card(
    CardSpec("Sir Reginald Loafington", COMMANDER, effects=(PileCap(NAP, 8),)),
    rarity="mythic",
    flavor="The loaf shall be loafed at length.",
)

PRINCESS_MAYHEM_THE_THIRD = card(
    CardSpec("Princess Mayhem the Third", COMMANDER, effects=(PileScore(SNACK, 1, per_card=True, below=5),)),
    rarity="mythic",
    flavor="Tiny tyrant.",
)

GREG = card(
    CardSpec("Greg", COMMANDER, effects=(Triggered(ROUND_START, DRAW, if_behind=True),)),
    rarity="mythic",
    flavor="Greg is just Greg.",
)

# Gary was "Under Sneaky, your cards use their printed Value" (SneakyPrinted), which turned his own decks'
# Sneaky bluffs (Whispertoes 9, The Shadow Loaf 8) into 2 and 1. CATS-10's retune gives him a look instead.
GARY_THE_ONE_EYED_TABBY = card(
    CardSpec("Gary the One-Eyed Tabby", COMMANDER, effects=(Triggered(ROUND_START, PEEK, if_behind=True),)),
    rarity="mythic",
    flavor="The eye that remains sees enough.",
)

KAREN_THE_DIGNIFIED_CALICO = card(
    CardSpec("Karen the Dignified Calico", COMMANDER, effects=(TrinketCap(3),)),
    rarity="mythic",
    flavor="She would like to speak to the manager.",
)

COMMANDERS = [
    SIR_REGINALD_LOAFINGTON,
    PRINCESS_MAYHEM_THE_THIRD,
    GREG,
    GARY_THE_ONE_EYED_TABBY,
    KAREN_THE_DIGNIFIED_CALICO,
]

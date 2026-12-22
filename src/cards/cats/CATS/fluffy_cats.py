"""CATS — the 8 Fluffy Cats. As Pounce a Fluffy card sets Fluffy: highest Value wins; on a tie,
fewer pile cards wins."""

from __future__ import annotations

from src.engine.cats_core import (
    CAT,
    CardSpec,
    DRAW,
    ENTER,
    GAME_END,
    NAP,
    POINTS,
    ROUND_END,
    TERRITORY,
    Triggered,
    WIN,
)

from .card import card

SIR_REGINALD_LOAFINGTON_II = card(
    CardSpec("Sir Reginald Loafington II", CAT, 5, "Fluffy", effects=(
        Triggered(GAME_END, POINTS, 3, if_full=NAP),
    )),
    rarity="rare",
    flavor="The loaf legacy continues.",
)

CINNAMON_BUN = card(
    CardSpec("Cinnamon Bun", CAT, 4, "Fluffy", effects=(Triggered(ROUND_END, DRAW, rounds=(3, 6)),)),
    rarity="uncommon",
    flavor="A bun, you understand.",
)

MARSHMALLOW = card(
    CardSpec("Marshmallow", CAT, 3, "Fluffy", effects=(Triggered(ENTER, DRAW, pile=TERRITORY),)),
    rarity="common",
    flavor="He squishes most pleasingly.",
)

SERGEANT_SNUGGLES = card(
    CardSpec("Sergeant Snuggles", CAT, 8, "Fluffy"),
    rarity="uncommon",
    flavor="Reporting for duty. Duty is being snuggled.",
)

PILLOW_PRINCESS = card(
    CardSpec("Pillow Princess", CAT, 6, "Fluffy", effects=(Triggered(ROUND_END, DRAW, if_behind=True),)),
    rarity="rare",
    flavor="She has been wronged.",
)

BISCUIT = card(
    CardSpec("Biscuit", CAT, 7, "Fluffy"),
    rarity="common",
    flavor="Biscuit kneads the air. Biscuit IS the bakery.",
)

TOBY_THE_TUBSTER = card(
    CardSpec("Toby the Tubster", CAT, 1, "Fluffy"),
    rarity="common",
    flavor="Toby is large. Toby has feelings about this. Toby continues.",
)

EMPRESS_POMF = card(
    CardSpec("Empress Pomf", CAT, 9, "Fluffy", effects=(Triggered(WIN, DRAW), Triggered(WIN, POINTS, 2))),
    rarity="rare",
    flavor="The fluff has spoken.",
)

FLUFFY_CATS = [
    SIR_REGINALD_LOAFINGTON_II,
    CINNAMON_BUN,
    MARSHMALLOW,
    SERGEANT_SNUGGLES,
    PILLOW_PRINCESS,
    BISCUIT,
    TOBY_THE_TUBSTER,
    EMPRESS_POMF,
]

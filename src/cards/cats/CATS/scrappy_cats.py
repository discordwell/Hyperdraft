"""CATS — the 7 Scrappy Cats. As Pounce a Scrappy card sets Scrappy: lowest Value wins; on a tie,
fewer pile cards wins."""

from __future__ import annotations

from src.engine.cats_core import CAT, CardSpec, DRAW, ENTER, LOSE, SNACK, Triggered, WIN

from .card import card

GARY_JUNIOR = card(
    CardSpec("Gary Junior", CAT, 1, "Scrappy"),
    rarity="common",
    flavor="Gary's son. Gary's eye. (Different eye.)",
)

THE_ALLEY_PHANTOM = card(
    CardSpec("The Alley Phantom", CAT, 2, "Scrappy", effects=(Triggered(LOSE, DRAW),)),
    rarity="uncommon",
    flavor="She prefers the shadows anyway.",
)

ONE_TOOTH_EDUARDO = card(
    CardSpec("One-Tooth Eduardo", CAT, 4, "Scrappy"),
    rarity="common",
    flavor="Eduardo has one tooth. It's enough. It's plenty.",
)

PRINCESS_MAYHEM_THE_FOURTH = card(
    CardSpec("Princess Mayhem the Fourth", CAT, 3, "Scrappy", effects=(Triggered(WIN, DRAW),)),
    rarity="rare",
    flavor="The Mayhem dynasty endures.",
)

THE_YOWLING_STRANGER = card(
    CardSpec("The Yowling Stranger", CAT, 8, "Scrappy"),
    rarity="uncommon",
    flavor="No one knows this cat. Everyone knows this cat. The neighborhood weeps at 4 a.m.",
)

THE_BEDRAGGLED_EARL = card(
    CardSpec("The Bedraggled Earl", CAT, 5, "Scrappy", effects=(Triggered(ENTER, DRAW, pile=SNACK),)),
    rarity="rare",
    flavor="Title intact. Dignity, less so.",
)

MAXIMUM_CARNAGE = card(
    CardSpec("Maximum Carnage", CAT, 10, "Scrappy", effects=(Triggered(LOSE, DRAW),)),
    rarity="mythic",
    flavor="Win is its own reward; the curtains are ruined.",
)

SCRAPPY_CATS = [
    GARY_JUNIOR,
    THE_ALLEY_PHANTOM,
    ONE_TOOTH_EDUARDO,
    PRINCESS_MAYHEM_THE_FOURTH,
    THE_YOWLING_STRANGER,
    THE_BEDRAGGLED_EARL,
    MAXIMUM_CARNAGE,
]

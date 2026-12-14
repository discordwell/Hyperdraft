"""CATS — the 7 Sneaky Cats. As Pounce a Sneaky card sets Sneaky: the hidden Sneaky values decide
(printed on each card as ``sneaky``); a card that is not Sneaky uses its printed Value."""

from __future__ import annotations

from src.engine.cats_core import CAT, CardSpec, DRAW, ENTER, LOSE, NAP, Triggered, WIN

from .card import card

WHISPERTOES = card(
    CardSpec("Whispertoes", CAT, 2, "Sneaky", sneaky=9, effects=(Triggered(WIN, DRAW),)),
    rarity="rare",
    flavor="Looks like nothing. Bites like everything.",
)

THE_SHADOW_LOAF = card(
    CardSpec("The Shadow Loaf", CAT, 1, "Sneaky", sneaky=8),
    rarity="uncommon",
    flavor="A loaf in the dark. Best not stepped on.",
)

MIDNIGHT_PANCAKE = card(
    CardSpec("Midnight Pancake", CAT, 4, "Sneaky", sneaky=5),
    rarity="common",
    flavor="The hours between 1am and 4am belong to Pancake. Bring offerings.",
)

MADAM_INKBLOT = card(
    CardSpec("Madam Inkblot", CAT, 7, "Sneaky", sneaky=2, effects=(Triggered(LOSE, DRAW),)),
    rarity="rare",
    flavor="Looks fearsome. Is not. Sacrifices were made.",
)

KNIVES = card(
    CardSpec("Knives", CAT, 5, "Sneaky", sneaky=6),
    rarity="common",
    flavor="Yes, the name fits. No, do not pet her.",
)

THE_PENUMBRA_TWIN = card(
    CardSpec("The Penumbra Twin", CAT, 6, "Sneaky", sneaky=7, effects=(Triggered(ENTER, DRAW, pile=NAP),)),
    rarity="uncommon",
    flavor="She sleeps in both worlds.",
)

THE_UNOBSERVED = card(
    CardSpec("The Unobserved", CAT, 9, "Sneaky", sneaky=10),
    rarity="mythic",
    flavor="By the time you see this cat, this cat has already won.",
)

SNEAKY_CATS = [
    WHISPERTOES,
    THE_SHADOW_LOAF,
    MIDNIGHT_PANCAKE,
    MADAM_INKBLOT,
    KNIVES,
    THE_PENUMBRA_TWIN,
    THE_UNOBSERVED,
]

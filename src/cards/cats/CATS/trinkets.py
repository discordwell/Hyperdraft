"""CATS — the 6 Trinkets. A Trinket played attaches to the pile it names (at most 2 to a pile) and
forfeits its seat's trick; its effects count only while it is attached."""

from __future__ import annotations

from src.engine.cats_core import (
    ATTENTION,
    CardSpec,
    DRAW,
    EACH_CLAIM,
    FILLS,
    MARK,
    NAP,
    PileCap,
    PileScore,
    SNACK,
    TERRITORY,
    TRINKET,
    Triggered,
)

from .card import card

YARN_BALL = card(
    CardSpec("Yarn Ball", TRINKET, pile=TERRITORY, effects=(PileScore(TERRITORY, 1, category="Sleek"),)),
    rarity="uncommon",
    flavor="The yarn is now territory.",
)

SUNBEAM = card(
    CardSpec("Sunbeam", TRINKET, pile=NAP, effects=(PileCap(NAP, 8), PileScore(NAP, 1))),
    rarity="rare",
    flavor="The sunbeam moves; the cat follows. This is law.",
)

WINDOW_PERCH = card(
    CardSpec("Window Perch", TRINKET, pile=TERRITORY, effects=(
        Triggered(FILLS, DRAW, 2, pile=TERRITORY),
        PileScore(TERRITORY, 1, at_least=4),
    )),
    rarity="rare",
    flavor="The view is mine.",
)

THE_CARDBOARD_BOX = card(
    CardSpec("The Cardboard Box", TRINKET, pile=SNACK, effects=(PileScore(SNACK, 1, below=5),)),
    rarity="common",
    flavor="The box came with the snacks. THE BOX IS THE POINT.",
)

THE_STOLEN_HAIR_TIE = card(
    CardSpec("The Stolen Hair Tie", TRINKET, pile=ATTENTION, effects=(Triggered(EACH_CLAIM, MARK),)),
    rarity="uncommon",
    flavor="Where did the tie go. (You know where.)",
)

THE_HEATED_BLANKET = card(
    CardSpec("The Heated Blanket", TRINKET, pile=NAP, effects=(PileScore(NAP, 1, per_card=True, most=3),)),
    rarity="mythic",
    flavor="It got warm. He REMAINS.",
)

TRINKETS = [
    YARN_BALL,
    SUNBEAM,
    WINDOW_PERCH,
    THE_CARDBOARD_BOX,
    THE_STOLEN_HAIR_TIE,
    THE_HEATED_BLANKET,
]

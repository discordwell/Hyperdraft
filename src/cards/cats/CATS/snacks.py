"""CATS — the 7 Snacks. A Snack has no Category (as Pounce it sets Sleek), and a trick its winner
wins with its own Snack is claimed into that winner's Snack."""

from __future__ import annotations

from src.engine.cats_core import CLAIMED, CardSpec, DRAW, ENTER, MARK, POINTS, SNACK, SNACK_CARD, Triggered

from .card import card

CATNIP_MOUSE = card(
    CardSpec("Catnip Mouse", SNACK_CARD, 2, effects=(Triggered(ENTER, DRAW, pile=SNACK),)),
    rarity="common",
    flavor="The high is real.",
)

TUNA_CAN = card(
    CardSpec("Tuna Can", SNACK_CARD, 1),
    rarity="common",
    flavor="The can opener is the call to worship.",
)

THE_FORBIDDEN_HOUSEPLANT = card(
    CardSpec("The Forbidden Houseplant", SNACK_CARD, 2, effects=(Triggered(ENTER, MARK, pile=SNACK),)),
    rarity="uncommon",
    flavor="NO. NOT THAT ONE.",
)

A_SINGLE_CRUMB = card(
    CardSpec("A Single Crumb", SNACK_CARD, 1),
    rarity="common",
    flavor="It fell. It is now hers. (His. Theirs. The cat's.)",
)

THE_WHOLE_ROAST_CHICKEN = card(
    CardSpec("The Whole Roast Chicken", SNACK_CARD, 3, effects=(Triggered(ENTER, DRAW, 2, pile=SNACK),)),
    rarity="rare",
    flavor="This was meant for the family.",
)

THE_DISPUTED_SLICE_OF_CHEESE = card(
    CardSpec("The Disputed Slice of Cheese", SNACK_CARD, 2),
    rarity="common",
    flavor="Was on the floor for 0.4 seconds. It is now contested international territory.",
)

THAT_ONE_THING_OFF_THE_COUNTER = card(
    CardSpec("That One Thing Off The Counter", SNACK_CARD, 3, effects=(Triggered(CLAIMED, POINTS, 2),)),
    rarity="rare",
    flavor="The cat planned this. The cat has been planning this for HOURS.",
)

SNACKS = [
    CATNIP_MOUSE,
    TUNA_CAN,
    THE_FORBIDDEN_HOUSEPLANT,
    A_SINGLE_CRUMB,
    THE_WHOLE_ROAST_CHICKEN,
    THE_DISPUTED_SLICE_OF_CHEESE,
    THAT_ONE_THING_OFF_THE_COUNTER,
]

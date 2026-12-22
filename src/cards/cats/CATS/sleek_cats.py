"""CATS — the 8 Sleek Cats. As Pounce a Sleek card sets Sleek: highest Value wins."""

from __future__ import annotations

from src.engine.cats_core import CAT, CardSpec, DRAW, ENTER, LOSE, MARK, NAP, PEEK, TERRITORY, Triggered, WIN

from .card import card

MISTER_WHISKERS = card(
    CardSpec("Mister Whiskers", CAT, 7, "Sleek", effects=(Triggered(WIN, PEEK),)),
    rarity="rare",
    flavor="He has Opinions.",
)

DUCHESS_VELVET = card(
    CardSpec("Duchess Velvet", CAT, 6, "Sleek", effects=(Triggered(WIN, DRAW),)),
    rarity="uncommon",
    flavor="Velveteen is a lifestyle.",
)

MITTENS_MCSOPHISTICATED = card(
    CardSpec("Mittens McSophisticated", CAT, 5, "Sleek", effects=(Triggered(ENTER, MARK, pile=TERRITORY),)),
    rarity="uncommon",
    flavor="The couch is HERS.",
)

LORD_TUFTS = card(
    CardSpec("Lord Tufts", CAT, 3, "Sleek", effects=(Triggered(LOSE, DRAW),)),
    rarity="common",
    flavor="The dignity remains.",
)

THE_BRIGADIER = card(
    CardSpec("The Brigadier", CAT, 9, "Sleek"),
    rarity="uncommon",
    flavor="A cat of considerable bearing. No further commentary required.",
)

TABITHA = card(
    CardSpec("Tabitha", CAT, 2, "Sleek"),
    rarity="common",
    flavor="Just Tabitha.",
)

CRUMPET = card(
    CardSpec("Crumpet", CAT, 4, "Sleek"),
    rarity="common",
    flavor="Crumpet, as is her birthright, sits.",
)

THE_MAGNIFICENT_BARTHOLOMEW = card(
    CardSpec("The Magnificent Bartholomew", CAT, 10, "Sleek", effects=(Triggered(ENTER, DRAW, 2, pile=NAP),)),
    rarity="rare",
    flavor="He sleeps for ALL of us.",
)

SLEEK_CATS = [
    MISTER_WHISKERS,
    DUCHESS_VELVET,
    MITTENS_MCSOPHISTICATED,
    LORD_TUFTS,
    THE_BRIGADIER,
    TABITHA,
    CRUMPET,
    THE_MAGNIFICENT_BARTHOLOMEW,
]

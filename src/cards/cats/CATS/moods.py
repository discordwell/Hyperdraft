"""CATS — the 8 Moods. A Mood's Value is 0. Played as Counter, it decides the trick by its own test."""

from __future__ import annotations

from src.engine.cats_core import (
    CLAIMED,
    CardSpec,
    CounterRule,
    FEWER_HAND,
    FEWER_PILES,
    HIGHEST,
    LOWEST,
    MARK,
    MOOD,
    MORE_PILES,
    Triggered,
)

from .card import card

THE_3AM_ZOOMIES = card(
    CardSpec("The 3 a.m. Zoomies", MOOD, effects=(CounterRule(LOWEST), Triggered(CLAIMED, MARK))),
    rarity="rare",
    flavor="Tonight, everyone is unhinged.",
)

SITTING_IN_THE_BOX = card(
    CardSpec("Sitting In The Box", MOOD, effects=(CounterRule(FEWER_HAND),)),
    rarity="uncommon",
    flavor="The box is small. The cat is also small, now.",
)

AGGRESSIVE_LOAFING = card(
    CardSpec("Aggressive Loafing", MOOD, effects=(CounterRule(MORE_PILES, HIGHEST),)),
    rarity="rare",
    flavor="The loaf is HOSTILE. Smug supremacy.",
)

KNOCKING_THINGS_OFF_TABLES = card(
    CardSpec("Knocking Things Off Tables", MOOD, effects=(CounterRule(LOWEST),)),
    rarity="common",
    flavor="Items will fall. The small ones are doing the most damage.",
)

# The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare were "As Counter: highest Value wins",
# which a Mood's own 0 wins only against a Pounce worth 0 (CATS-10's retune, measured with Hard on both seats).
# Each now decides by another Mood's first test, and a Mood's Value is 0, so a second "highest" test gives the
# tie to any Pounce worth more: The Quiet Interrogation is a strictly better Aggressive Loafing, Sudden Suspicion
# a strictly worse The Dignified Sulk, The Inscrutable Stare a strictly worse Sitting In The Box (CATS-10's
# verifier; open for the Cats track).
THE_QUIET_INTERROGATION = card(
    CardSpec("The Quiet Interrogation", MOOD, effects=(CounterRule(MORE_PILES),)),
    rarity="common",
    flavor="The stare. Presence matters in court.",
)

THE_DIGNIFIED_SULK = card(
    CardSpec("The Dignified Sulk", MOOD, effects=(CounterRule(FEWER_PILES),)),
    rarity="rare",
    flavor="No one is happy. The wronged shall be vindicated.",
)

SUDDEN_SUSPICION = card(
    CardSpec("Sudden Suspicion", MOOD, effects=(CounterRule(FEWER_PILES, HIGHEST),)),
    rarity="common",
    flavor="Something is wrong. (Nothing is wrong.)",
)

THE_INSCRUTABLE_STARE = card(
    CardSpec("The Inscrutable Stare", MOOD, effects=(CounterRule(FEWER_HAND, HIGHEST),)),
    rarity="mythic",
    flavor="What does it want.",
)

MOODS = [
    THE_3AM_ZOOMIES,
    SITTING_IN_THE_BOX,
    AGGRESSIVE_LOAFING,
    KNOCKING_THINGS_OFF_TABLES,
    THE_QUIET_INTERROGATION,
    THE_DIGNIFIED_SULK,
    SUDDEN_SUSPICION,
    THE_INSCRUTABLE_STARE,
]

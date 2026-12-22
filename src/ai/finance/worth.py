"""What a Trader is worth, in Cash, and a side's Capital: how the bot weighs one trade in a block against another. What a
whole position is worth is for ``judge``."""
from __future__ import annotations

from dataclasses import dataclass

from src.engine import finance_core as C
from src.engine.finance_core import INSURED, SLIPS, TRADER, TRAMPLES, Card, Floor, Piece


@dataclass(frozen=True)
class Weights:
    attack: float = 0.84        # a point of Attack on the floor
    health: float = 0.55
    borrowed: float = 0.32      # a point of Attack that is Debt: it can be gone tomorrow
    text: float = 0.75          # what a card's words are worth, over its numbers
    capital: float = 0.3        # a point of Capital while there is plenty
    low: float = 9.0            # how sharply Capital gets dear: value(c) = capital*c - low*3/(c+1)


WEIGHTS = Weights()

# What the words of a card that stays are worth beyond its numbers, in Cash.
JUDGED = {
    "Dove": 0.9, "Stag": 1.2, "Golden Calf": 1.4, "Charging Bull": 0.6, "Too Big to Fail": 2.0,
    "Bear Cub": 0.6, "Weasel": 0.3, "Grizzly": 1.2, "Compound Interest": 1.8, "Bear Market": 3.0,
    "Squirrel": 1.3, "Cash Cow": 1.8, "Golden Goose": 2.0, "Fat Cat": 1.1, "Hawk": 0.4, "Landlord": 0.6,
    "Trust Fund": 3.0, "Monopoly": 2.5, "Piggy Bank": 1.0,
    "Cockroach": 0.7, "Vulture": 1.4, "Hyena": 1.6, "Magpie": 1.9, "Estate Sale": 2.2, "Phoenix": 1.5,
    "Fox": 0.6, "Lone Wolf": 0.8, "Cheetah": 0.8, "Grasshopper": 0.4, "Ticker": 1.4,
    "Pilot Fish": 0.7, "Loan Shark": 1.0, "Jellyfish": 0.6, "Pike": 0.6, "Dark Pool": 2.0, "Hedgehog": 0.6,
}
TEXT: dict[str, float] = {}


def text_worth(card: Card) -> float:
    """The part of the card's price its numbers do not explain."""
    got = TEXT.get(card.name)
    if got is None:
        got = JUDGED.get(card.name, 0.0) + (0.10 * card.credit if card.kind == TRADER else 0.0)
        TEXT[card.name] = got
    return got


def piece_worth(f: Floor, p: Piece, auras: list[Piece], w: Weights = WEIGHTS) -> float:
    attack = f.attack(p, auras) - p.debt
    v = w.attack * max(attack, 0) + w.health * max(f.health(p, auras), 0) + w.text * text_worth(p.card)
    real = max(attack, 0) + p.debt
    v += w.borrowed * p.debt
    if p.words:
        if SLIPS in p.words:
            v += 0.35 * real
        if TRAMPLES in p.words:
            v += 0.12 * real
        if INSURED in p.words:
            v += 1.2
        if C.ONE_DAY in p.words:
            v = 0.0
    return v


def capital_worth(c: float, w: Weights = WEIGHTS) -> float:
    if c <= 0:
        return -60.0 + c
    return w.capital * c - w.low * 3.0 / (c + 1)

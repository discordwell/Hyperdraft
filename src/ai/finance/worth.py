"""What a Finance position is worth to a seat, in Cash: the one judgement the bot's search rests on."""
from __future__ import annotations

from dataclasses import dataclass

from src.engine import finance_core as C
from src.engine.finance_core import FAST, FIXTURE, HIDDEN, INSURED, SLIPS, TRADER, TRAMPLES, Card, Floor, Piece

WON = 10_000.0


@dataclass(frozen=True)
class Weights:
    attack: float = 0.84        # a point of Attack on the floor
    health: float = 0.55
    borrowed: float = 0.32      # a point of Attack that is Debt: it can be gone tomorrow
    text: float = 0.75           # what a card's words are worth, over its numbers
    card: float = 0.85           # a card in hand, whatever it is
    held: float = 0.18          # and for each Cash it costs
    hidden: float = 0.8         # a face-down order, over its cost
    capital: float = 0.3       # a point of Capital while there is plenty
    low: float = 9.0            # how sharply Capital gets dear: value(c) = capital*c - low*3/(c+1)
    due: float = 0.3           # a Debt that would fall due if its Trader died: this share of its Capital
    tomorrow: float = 0.35       # the next day's Rate on the Debt still there, this share of it
    danger: float = 6.0         # when the other side's Traders alone could take all the Capital left


WEIGHTS = Weights()

# What a card does beyond its numbers, in Cash, where cost less numbers says it badly.
TEXT: dict[str, float] = {}


def stats(attack: int, health: int, w: Weights = WEIGHTS) -> float:
    return w.attack * attack + w.health * health


def text_worth(card: Card) -> float:
    """The part of the card's price its numbers do not explain."""
    got = TEXT.get(card.name)
    if got is None:
        if card.kind == TRADER:
            standing = card.aura or card.turn_start or card.turn_end or card.any_dies or card.rate or card.use \
                or card.borrowed or card.paid or card.ordered or card.dies or card.comes
            got = max(0.3, card.cost + 0.6 - stats(card.attack, card.health)) if standing else 0.0
            got += 0.10 * card.credit
        elif card.kind == FIXTURE:
            got = card.cost + 0.5
        else:
            got = 0.0
        TEXT[card.name] = got
    return got


def piece_worth(f: Floor, p: Piece, w: Weights = WEIGHTS) -> float:
    attack = f.attack(p) - p.debt
    v = w.attack * max(attack, 0) + w.health * max(f.health(p), 0) + w.text * text_worth(p.card)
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


def capital_worth(c: int, w: Weights = WEIGHTS) -> float:
    if c <= 0:
        return -60.0 + c
    return w.capital * c - w.low * 3.0 / (c + 1)


def hand_worth(f: Floor, seat: int, w: Weights = WEIGHTS) -> float:
    s = f.seats[seat]
    return sum(w.card + w.held * card.cost for _, card in s.hand) \
        + sum(h.card.cost + w.hidden for h in s.hidden)


def side_worth(f: Floor, seat: int, w: Weights = WEIGHTS) -> float:
    s = f.seats[seat]
    v = hand_worth(f, seat, w)
    debt = 0
    for p in s.floor:
        v += piece_worth(f, p, w)
        debt += p.debt
    for p in s.fixtures:
        v += text_worth(p.card) + (0.8 * p.mark if p.card.use is not None else 0.0)
    c = s.capital
    if debt:
        # What the Debt will cost: tonight if this seat is still on the move, and a share of the day after.
        to_pay = 0.0
        if f.active == seat and f.phase != "over":
            to_pay = f.rate(seat) * debt
            soon = f.rate(seat, f.day + 1)
        else:
            soon = f.rate(seat, f.bill_day(seat))
        c = c - to_pay
        if c > 0:
            after = c - w.tomorrow * soon * debt - w.due * 0.3 * debt
            return v + (capital_worth(c, w) if after >= c else _between(c, after, w))
    return v + capital_worth(int(c), w)


def _between(c: float, after: float, w: Weights) -> float:
    after = max(after, 0.35)
    return w.capital * after - w.low * 3.0 / (after + 1)


def exposure(f: Floor, seat: int) -> float:
    """The share of ``seat``'s Capital that the other side's Traders, as they stand, take in their next attack once
    each of ``seat``'s ready Traders has blocked the biggest it can."""
    s, foe = f.seats[seat], f.seats[1 - seat]
    walls = sorted((f.health(p) for p in s.floor if not p.spent), reverse=True)
    through = 0
    for n, p in sorted(((f.attack(p), p) for p in foe.floor if C.ONE_DAY not in p.words), key=lambda x: -x[0]):
        if walls and not f.has(p, SLIPS):
            wall = walls.pop(0)
            n = max(0, n - wall) if p.has(TRAMPLES) else 0
        through += n
    return through / max(1, s.capital)


def worth(f: Floor, seat: int, w: Weights = WEIGHTS) -> float:
    if f.winner is not None:
        return (WON - f.turn) if f.winner == seat else -(WON - f.turn)
    return side_worth(f, seat, w) - side_worth(f, 1 - seat, w)

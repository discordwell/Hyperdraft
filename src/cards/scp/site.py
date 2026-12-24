"""The decks of SCP: four sites and four crews of thieves, each a boss and 30 cards."""
from __future__ import annotations

from dataclasses import dataclass

from src.cards.scp import guards as G
from src.cards.scp import thieves as T
from src.engine.scp_core import BOOK, GUARDS, THIEVES, Card

FRONT = G.FRONT


@dataclass(frozen=True)
class DeckList:
    key: str
    name: str
    side: int
    boss: Card
    line: str
    cards: tuple[Card, ...]


def _deck(key: str, name: str, boss: Card, line: str, **counts: int) -> DeckList:
    cards = tuple(BOOK[k] for k, n in counts.items() for _ in range(n))
    if len(cards) != 30 or any(c.side != boss.side for c in cards):
        raise ValueError(f"{name}: {len(cards)} cards")
    return DeckList(key, name, boss.side, boss, line, cards)


SITES = [
    _deck("corridor", "The Long Corridor", G.VELA, "Put strong doors in front of a cell, and keep a big monster behind them until it can be locked up.",
          ocean=3, clockwork=1, saint=3, rain=2, vending=1, mold=1,
          zero=2, lastdoor=2, vault=1, lattice=1, hallway=2, team=2, choir=1, theater=1,
          budget=2, anchor=1, coverstory=2, drill=2),
    _deck("blackfiles", "The Black Files", G.VALE, "Lay traps among the monsters. Each one the thieves open burns their cards and brings money.",
          mirror=2, saint=2, knife=2, rain=1, static=1,
          vault=1, rook=2, lowalarm=2, siren=1, theater=2, desk=1, hallway=1,
          archivist=2, theatre=1, broadcast=1, relocation=2, rotation=1, coverstory=1, answerbox=2, ghost=1, portrait=1),
    _deck("nightshift", "The Night Shift", G.REM, "Lay a small monster in every cell. Each break-in brings the others closer to being locked up.",
          colony=4, mold=3, knife=3, static=1, moon=1,
          lattice=3, labyrinth=3, hallway=1, desk=1,
          intake=2, curfew=1, broadcast=2, directive=2, drill=1, coverstory=2),
    _deck("secondchance", "The Second Chance", G.SALT, "Each monster the thieves steal brings a card and 2 money. Then take it back and lock it up.",
          patient=3, heaven=2, clockwork=2, rain=1, vending=1, mold=2,
          labyrinth=2, hallway=2, team=1, choir=1, guillotine=1, zero=1,
          janitor=1, auditor=1, ward=1, rewrite=3, coverstory=2, deepwell=1, drill=2),
]
CREWS = [
    _deck("graves", "The Graves Job", T.GRAVES, "Hire a crew that breaks every kind of door. Each stolen monster brings 3 money.",
          sato=3, cross=2, noname=2, defector=1, van=2, briefcase=1, borrowedlock=2, safehouse=2, redstring=1,
          press=2, sprint=2, sideways=2, embassy=1, blackout=2, oracle=2, bell=2, coldtrail=1),
    _deck("redrite", "The Red Rite", T.REDLINE, "Burn two cards to walk through a closed door. Draw new ones, and do it again next turn.",
          king=2, helix=2, defector=1, noname=1, safehouse=1, benefactor=1, chapel=1, borrowedlock=1, motorcade=1,
          bell=3, injury=3, god=1, shepherd=2, sprint=3, oracle=2, blackout=2, press=2, embassy=1),
    _deck("wreckers", "The Wrecking Crew", T.KANE, "Each turn, break a door for good. Soon the cells stand open, and the monsters can be carried out.",
          helix=3, cross=2, sato=3, defector=1, motorcade=2, van=1, briefcase=1, safehouse=2, redstring=1, benefactor=1,
          fire=3, sprint=2, embassy=1, press=1, photograph=1, oracle=2, bell=3),
    _deck("serpent", "The Serpent's Hand", T.ILYA, "Look into a cell before breaking in, and go only where there is a monster.",
          lucid=1, defector=1, sato=3, cross=1, noname=1, helix=1, motorcade=1, briefcase=1, borrowedlock=1, redstring=1, benefactor=1, van=1,
          photograph=2, oracle=2, sideways=3, coldtrail=1, sprint=3, press=2, embassy=2, fire=1),
]
DECKS = {d.key: d for d in SITES + CREWS}

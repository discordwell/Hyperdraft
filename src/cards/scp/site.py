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
    _deck("corridor", "The Long Corridor", G.VELA, "Tall doors, and more of them behind each other.",
          ocean=3, clockwork=1, saint=3, rain=2, vending=1, mold=1,
          zero=2, lastdoor=2, vault=1, lattice=1, hallway=2, team=2, choir=1, theater=1,
          budget=2, anchor=1, coverstory=2, drill=2),
    _deck("blackfiles", "The Black Files", G.VALE, "Half of what lies here is a lie, and every lie opened pays for the next door.",
          mirror=2, saint=2, knife=2, rain=1, static=1,
          vault=1, rook=2, lowalarm=2, siren=1, theater=2, desk=1, hallway=1,
          archivist=2, theatre=1, broadcast=1, relocation=2, drill=1, coverstory=1, answerbox=2, ghost=1, portrait=1),
    _deck("nightshift", "The Night Shift", G.REM, "Small monsters in every cell, and every break-in warms the rest.",
          colony=4, mold=3, knife=3, static=1, moon=1,
          lattice=3, labyrinth=3, hallway=1, desk=1,
          intake=2, curfew=1, broadcast=2, directive=2, drill=1, coverstory=2),
    _deck("secondchance", "The Second Chance", G.SALT, "What you steal from it, it takes back.",
          patient=3, heaven=2, clockwork=2, rain=1, vending=1, mold=2,
          labyrinth=2, hallway=2, team=1, choir=1, guillotine=1, zero=1,
          janitor=1, auditor=1, ward=1, rewrite=3, coverstory=2, deepwell=1, drill=2),
]
CREWS = [
    _deck("graves", "The Graves Job", T.GRAVES, "Good tools, full pockets, and a clean way through every door.",
          sato=3, cross=2, noname=2, defector=1, van=2, briefcase=1, borrowedlock=2, safehouse=2, redstring=1,
          press=2, sprint=2, sideways=2, embassy=1, blackout=2, oracle=2, bell=2, coldtrail=1),
    _deck("redrite", "The Red Rite", T.REDLINE, "They pay for doors with their own cards, and get them back.",
          king=2, helix=1, defector=1, noname=1, safehouse=1, redstring=1, benefactor=1, chapel=1, borrowedlock=1, motorcade=2,
          bell=3, injury=3, god=1, shepherd=2, sprint=3, oracle=1, blackout=2, press=2, embassy=1),
    _deck("wreckers", "The Wrecking Crew", T.KANE, "Doors do not stay up, and the guards cannot pay for new ones.",
          helix=3, cross=2, sato=3, defector=1, motorcade=2, van=1, briefcase=1, safehouse=2, redstring=1, benefactor=1,
          fire=3, sprint=2, embassy=1, press=1, photograph=1, oracle=2, bell=3),
    _deck("serpent", "The Serpent's Hand", T.ILYA, "They know what is in the cell before they open it.",
          lucid=1, defector=1, sato=3, cross=1, noname=1, helix=1, motorcade=1, briefcase=1, borrowedlock=1, redstring=1, benefactor=1, van=1,
          photograph=2, oracle=2, sideways=3, coldtrail=1, sprint=3, press=2, embassy=2, fire=1),
]
DECKS = {d.key: d for d in SITES + CREWS}

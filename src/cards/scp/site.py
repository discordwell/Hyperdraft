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
          ocean=2, clockwork=2, saint=3, rain=2, vending=2,
          zero=2, lastdoor=2, vault=1, hallway=2, team=2, choir=1, theater=1,
          budget=2, anchor=1, lockdown=1, coverstory=2, deepwell=1, drill=1),
    _deck("blackfiles", "The Black Files", G.VALE, "Half of what lies here is a lie, and lies burn.",
          mirror=2, moth=2, saint=2, knife=2,
          answerbox=2, folder=1, curfew=1, ghost=1, box=1,
          rook=2, lowalarm=2, siren=1, theater=2,
          archivist=2, theatre=1, broadcast=2, relocation=2, drill=1, coverstory=1),
    _deck("nightshift", "The Night Shift", G.REM, "Small monsters in every cell, and every break-in warms the rest.",
          colony=4, mold=3, knife=3, static=2, moon=1,
          lattice=3, labyrinth=2, hallway=1, desk=1,
          intake=2, annex=1, broadcast=2, directive=2, drill=1, coverstory=2),
    _deck("secondchance", "The Second Chance", G.SALT, "What you steal from it, it takes back.",
          patient=3, heaven=2, clockwork=2, rain=1, ocean=1, vending=1, mold=1,
          labyrinth=2, hallway=2, team=2, guillotine=1, zero=1,
          janitor=1, auditor=1, rewrite=3, bonfire=1, coverstory=2, deepwell=2, drill=1),
]
CREWS = [
    _deck("graves", "The Graves Job", T.GRAVES, "Good tools, full pockets, and a clean way through every door.",
          sato=3, cross=2, noname=2, defector=1, halokey=2, van=2, briefcase=1, borrowedlock=1,
          press=3, sprint=3, sideways=2, embassy=2, blackout=2, stampede=2, coldtrail=2),
    _deck("redrite", "The Red Rite", T.REDLINE, "They pay for doors with their own cards, and get them back.",
          king=2, defector=1, noname=1, safehouse=1, redstring=2, chapel=2, borrowedlock=1,
          bell=4, injury=4, god=2, shepherd=2, sprint=3, oracle=1, blackout=2, press=2),
    _deck("wreckers", "The Wreckers", T.KANE, "Doors do not stay up, and the guards cannot pay for new ones.",
          venn=2, helix=3, cross=2, noname=1, motorcade=2, van=2, briefcase=1,
          fire=3, riot=3, picket=3, sprint=2, embassy=2, press=2, coldtrail=2),
    _deck("serpent", "The Serpent's Hand", T.ILYA, "They know what is in the cell before they open it.",
          lucid=2, defector=3, sato=1, cross=1, redstring=2, halokey=1, briefcase=1, borrowedlock=1,
          photograph=3, oracle=3, sideways=3, coldtrail=2, sprint=3, press=2, embassy=2),
]
DECKS = {d.key: d for d in SITES + CREWS}

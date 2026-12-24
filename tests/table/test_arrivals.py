"""A creature held over the table is drawn with the numbers it will have there: those of the board that the move leads to. Played
for every creature whose numbers count something, and beside one that makes others larger, in Magic's decks and in the cube.
The critic, 2026-12-23: Splinterfright was a 0/0 over the table and arrived as a 1/1."""
from __future__ import annotations

import re

import pytest

from src.ai.mtg import registry
from src.engine import draft_core as D
from src.engine.types import CardType
from src.table.game import Dealt, Setup
from src.table.games import draft as drafted
from src.table.games.mtg import DECKS
from src.table.match import Match
from src.ai.draft.port import DraftGame
from tests.draft.scene import Scene
from tests.mtg_small_cards import CARDS
from tests.table.mtg_table import table

COUNTS = re.compile(r"\bequal to\b|\bfor each\b|\bas long as\b|\benters with\b|\bincrement\b|\bevolve\b", re.I)


def of_the_decks() -> list[str]:
    played = {e.card_name for key in DECKS for e in registry._decks()[key].mainboard}
    return sorted(n for n in played if (c := CARDS.get(n)) and CardType.CREATURE in c.characteristics.types
                  and (c.characteristics.power is None or COUNTS.search(c.text or "")))


def of_the_cube() -> list[str]:
    return sorted(n for n, c in D.CARDS.items() if c.creature and (c.pt is not None or COUNTS.search(c.text)))


def magic(name: str) -> Match:
    """Beside an elf, with ten lands (Fecund Greenshell looks at them) and creatures in the graveyard."""
    lands = [land for land in ("Plains", "Island", "Swamp", "Mountain", "Forest") for _ in range(4)]
    return table({"hand": [name], "board": ["Llanowar Elves", *lands], "graveyard": ["Llanowar Elves", "Shock"]}, {})


def drafting(name: str) -> Match:
    """Beside Angel of Invention, who makes the others larger, with three creatures and two spells in the graveyard."""
    class Laid(drafted.DraftTable):
        def deal(self, setup: Setup) -> Dealt:
            scene = Scene(hand=[name], mine=["Angel of Invention"], grave=["Grave Titan", "Attended Knight", "Solemn Simulacrum", "Doom Blade", "Lightning Bolt"],
                          colours="".join(sorted(D.card_named(name).colors)) or "W", lands=12)
            return Dealt(DraftGame(scene.g, (0,)), drafted.SEATS, {(them := drafted.SEATS[1]): self.bot(them, setup.decks[1], "regular", 1)})
    return Match("laid", Setup("draft", tuple(sorted(drafted.DECKS)[:2]), 0, "regular", 1), Laid())


def comes(match: Match, name: str) -> tuple[tuple, tuple, tuple]:
    """Its numbers in the hand, over the table, and once it stands there."""
    def of(board: dict) -> tuple:
        card = board["cards"].get(cast.source, {})
        return card.get("power"), card.get("toughness"), cast.source in board["you"]["creatures"]
    cast = next(a for a in match.legal() if a.source and not a.targets and not a.disabled_reason and a.label.startswith(f"Cast {name}"))
    held, over = match.board(), match.preview(cast.id)["board"]
    assert match.act(cast.id) is None
    while match.foe_step():
        pass
    return of(held)[:2], of(over), of(match.board())


@pytest.mark.parametrize("deal, names", [(magic, of_the_decks()), (drafting, of_the_cube())], ids=["mtg", "draft"])
def test_what_counts_something_is_shown_over_the_table_as_it_will_stand(deal, names):
    assert len(names) > 3
    wrong = {}
    for name in names:
        _, over, there = comes(deal(name), name)
        if over != there or not there[2]:
            wrong[name] = (over, there)
    assert wrong == {}


@pytest.mark.parametrize("name, held, stands", [("Splinterfright", (3, 3), (4, 4)), ("Crackling Drake", (2, 4), (3, 5)), ("Jarad, Golgari Lich Lord", (5, 5), (6, 6)),
                                                ("Triskelion", (1, 1), (5, 5)), ("Rhizome Lurcher", (2, 2), (6, 6))])
def test_what_counts_a_graveyard_says_in_the_hand_what_it_counts_now(name, held, stands):
    """The Angel gives one more once it stands beside her."""
    in_hand, over, there = comes(drafting(name), name)
    assert (in_hand, over[:2], there[:2]) == (held, stands, stands)

"""What Magic and the draft tell beside the board: why a card is no move, why a creature stays at home, what a card will be over the table, and what one
knows of the top of a library. The owner: whoever reaches for a thing that does nothing is told why. Each test names its bug or promise (December 2026)."""
from __future__ import annotations

import re
from typing import Any, Optional

import pytest

from src.ai.core import needs as N
from src.ai.draft.port import SEATS, DraftGame
from src.ai.mtg import registry
from src.engine import draft_core as D
from src.engine.types import CardType
from src.table.game import Dealt, Setup
from src.table.games import draft as drafted
from src.table.games.mtg import DECKS
from src.table.match import Match
from tests.draft.scene import Scene
from tests.mtg_small_cards import CARDS
from tests.table.matches import theirs
from tests.table.mtg_table import do, names, table

ISLANDS = ["Island"] * 20
LANDS = {"white": "Plains", "blue": "Island", "black": "Swamp", "red": "Mountain", "green": "Forest"}


def drafting(scene: Scene) -> Match:
    """The scene as a match on the table."""
    class Laid(drafted.DraftTable):
        def deal(self, setup: Setup) -> Dealt:
            return Dealt(DraftGame(scene.g, (0,)), drafted.SEATS, {(them := drafted.SEATS[1]): self.bot(them, setup.decks[1], "regular", 1)})
    return Match("laid", Setup("draft", tuple(sorted(drafted.DECKS)[:2]), 0, "regular", 1), Laid())


def why(match: Match, name: str) -> Optional[str]:
    """Why this card of the hand is no move; None when it is one."""
    board = match.board()
    return next((a.disabled_reason for a in match.legal() if a.source in board["you"]["hand"] and board["cards"][a.source]["name"] == name), "it says nothing")


# 23: what is said is what is missing: with the lands it names the card is a move, and with one fewer it is not. Nova Hellkite has a cheaper way to be
# cast, the Nursery costs less for each Forest, and a land in sight of the wrong colour is none.
@pytest.mark.parametrize("name, board", [("Hired Claw", []), ("Lightning Strike", []), ("Lightning Strike", ["Mountain"]), ("Nova Hellkite", []), ("Llanowar Elves", ["Swamp"]),
                                         ("Day of Judgment", ["Island", "Island", "Plains", "Island"]), ("Sapling Nursery", ["Forest"] * 3)])
def test_a_card_says_what_it_needs_and_with_that_it_can_be_played(name, board):
    def with_lands(more: list[str]) -> Optional[str]:
        return why(table({"hand": [name], "board": [*board, *more]}, {"board": ["Bear Cub"]}), name)
    said = with_lands([])
    n, what = re.fullmatch(r"Needs (\d+) more (\w+?)s?", said).groups()
    own = next(land for colour, land in zip("WUBRG", LANDS.values()) if colour in CARDS[name].mana_cost)
    land = LANDS.get(what) or (own if what in ("land", "mana") else what)
    assert with_lands([land] * int(n)) is None, said
    assert with_lands([land] * (int(n) - 1)), said


def test_magic_says_what_else_stands_in_the_way():
    match = table({"hand": ["Mountain", "Mountain", "Lightning Strike", "No More Lies"], "board": ["Mountain", "Island", "Plains"]}, {})
    assert why(match, "Mountain") is None and why(match, "No More Lies") == N.NO_AIM
    do(match, "Play Mountain")
    assert "a turn" in why(match, "Mountain")


def test_the_draft_says_what_stands_in_the_way():
    said = lambda name, **scene: why(drafting(Scene(hand=(name,), **scene)), name)
    assert "sacrifice" in said("Village Rites", colours="B") and said("Village Rites", mine=("Vorstclaw",), colours="B") is None
    assert said("Claustrophobia", colours="U") == N.NO_AIM
    assert "red" in said("Terminate", theirs=("Vorstclaw",), colours="B", lands=2) and said("Terminate", theirs=("Vorstclaw",), colours="BR", lands=2) is None


# 23: Magic and the draft offered no move for a creature that has to stay at home and gave no reason, so nobody could be told why.
def test_a_creature_that_cannot_attack_says_why():
    def kept_home(match: Match) -> dict[str, Optional[str]]:
        cards = match.board()["cards"]
        return {cards[a.source]["name"]: a.disabled_reason for a in match.legal() if a.kind == "send"}
    match = table({"hand": ["Llanowar Elves"], "board": ["Forest", "Hired Claw", ("Icetill Explorer", {"tapped": True}), "Demon Wall"]}, {})
    do(match, "Cast Llanowar Elves")
    assert kept_home(match) == {"Hired Claw": None, "Icetill Explorer": N.TAPPED, "Demon Wall": N.DEFENDS, "Llanowar Elves": N.CAME}
    scene = Scene(mine=("Vorstclaw", "Grave Titan", "Wall of Omens"), colours="G")
    scene.obj("Grave Titan").tapped = True
    assert kept_home(drafting(scene)) == {"Vorstclaw": None, "Grave Titan": N.TAPPED, "Wall of Omens": N.DEFENDS}


# ── a creature over the table ────────────────────────────────────────────────
COUNTS = re.compile(r"\bequal to\b|\bfor each\b|\bas long as\b|\benters with\b|\bincrement\b|\bevolve\b", re.I)


def of_the_decks() -> list[str]:
    played = {e.card_name for key in DECKS for e in registry._decks()[key].mainboard}
    return sorted(n for n in played if (c := CARDS.get(n)) and CardType.CREATURE in c.characteristics.types
                  and (c.characteristics.power is None or COUNTS.search(c.text or "")))


def of_the_cube() -> list[str]:
    return sorted(n for n, c in D.CARDS.items() if c.creature and (c.pt is not None or COUNTS.search(c.text)))


def in_magic(name: str) -> Match:
    """Beside an elf, with lands (Fecund Greenshell looks at them) and creatures in the graveyard."""
    lands = [land for land in LANDS.values() for _ in range(4)]
    return table({"hand": [name], "board": ["Llanowar Elves", *lands], "graveyard": ["Llanowar Elves", "Shock"]}, {})


def in_the_cube(name: str) -> Match:
    """Beside Angel of Invention, who makes the others larger, with creatures and spells in the graveyard."""
    return drafting(Scene(hand=[name], mine=["Angel of Invention"], grave=["Grave Titan", "Attended Knight", "Solemn Simulacrum", "Doom Blade", "Lightning Bolt"],
                          colours="".join(sorted(D.card_named(name).colors)) or "W", lands=12))


# The critic, 23: Splinterfright was a 0/0 over the table and arrived as a 1/1. Every creature whose numbers count something.
@pytest.mark.parametrize("deal, all_of_them", [(in_magic, of_the_decks), (in_the_cube, of_the_cube)], ids=["mtg", "draft"])
def test_what_counts_something_is_shown_over_the_table_as_it_will_stand(deal, all_of_them):
    wrong, cards = {}, all_of_them()
    for name in cards:
        match = deal(name)
        cast = next(a for a in match.legal() if a.source and not a.targets and not a.disabled_reason and a.label.startswith(f"Cast {name}"))

        def stands(board: dict[str, Any]) -> tuple:
            card = board["cards"].get(cast.source, {})
            return card.get("power"), card.get("toughness"), cast.source in board["you"]["creatures"]
        over = stands(match.preview(cast.id)["board"])
        assert match.act(cast.id) is None
        theirs(match)
        if over != stands(match.board()) or not over[2]:
            wrong[name] = over, stands(match.board())
    assert len(cards) > 3 and wrong == {}


# ── the top of a library ─────────────────────────────────────────────────────
def top(match: Match) -> list[str]:
    board = match.board()
    return [board["cards"][i]["name"] for i in board["you"]["top"]]


# Known until it is drawn, and only to who looked.
def test_what_was_left_on_top_is_known_until_it_is_drawn_and_only_to_who_looked():
    match = table({"board": ["Island"] * 3 + ["Aang's Iceberg"], "library": ["Shock", "Forest", *ISLANDS]}, {})
    do(match, "Aang's Iceberg: Waterbend")
    do(match, "Keep both on top")
    assert top(match) == ["Shock", "Forest"] and match.board(seat=next(p for p in match.game.state.players if p != match.you))["foe"]["top"] == []
    do(match, "End turn")
    assert "Shock" in names(match, "you", "hand") and top(match) == ["Forest"], "the one after it is still known"


# A shuffle is the end of it, and a card searched for and put on top is known.
def test_a_shuffle_is_the_end_of_it_and_what_is_put_on_top_is_known():
    match = table({"board": ["Swamp", "Swamp", "Fabled Passage"], "library": ["Forest", *ISLANDS[:9], "Swamp"]}, {})
    do(match, "Fabled Passage")  # it looks through the whole library
    assert top(match)[0] == "Forest"
    while match.board()["ask"]["kind"] != "main":
        do(match, next((m.label for m in match.legal() if "Swamp" in m.label), None) or next(m.label for m in match.legal() if not m.disabled_reason))
    assert top(match) == []
    match = table({"board": ["Swamp"] * 3, "hand": ["Insatiable Avarice"], "library": ["Forest", *ISLANDS[:9], "Shock"]}, {})
    do(match, "Cast Insatiable Avarice: Search your library for a card, shuffle, then put that card on top")
    do(match, "Choose your Shock")
    assert top(match) == ["Shock"]


def test_the_draft_knows_the_top_as_long():
    game, rules = DraftGame(Scene(hand=["Faerie Seer"], library=["Island", "Mulldrifter"], colours="U").cast("Faerie Seer").g, (0,)), drafted.GAME
    while game.g.ask.kind != "main":
        rules.port.apply(game, rules.port.legal(game, rules.port.decision(game))[0])
    on_top = lambda seat, of: rules.board(game, seat)[of]["top"]
    assert len(on_top(SEATS[0], "you")) == 2 and on_top(SEATS[1], "foe") == []
    D.shuffle(game.g, 0)
    assert on_top(SEATS[0], "you") == []

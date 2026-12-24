"""Every line of a tutorial says what is so on the board it stands over, also for somebody who does other things than it says.

``SAYS`` holds what each line claims, a game at a time: the beginning of a line, and what has to be true of the board, of the moves it lights
and of what they lead to, by the rules' own preview. A new line needs its claim here. "Take Golden Oath back" stood over an empty side, was
followed, and lost a critic their first match 28 to 0 (2026-12-24)."""
from __future__ import annotations

import random
from typing import Any, Callable

import pytest

from src.table.match import Match
from tests.table import lesson_play

PEOPLE, STRAY = 14, 0.35  # so many go through each tutorial, and do any other thing at that share of their moves


class Over:
    """A line over a board."""

    def __init__(self, match: Match, lit: list[Any]):
        self.match, self.board = match, match.board()
        self.you, self.foe, self.cards = self.board["you"], self.board["foe"], self.board["cards"]
        self.open = [m for m in match.legal() if not m.disabled_reason]
        self.kinds = {m.kind for m in self.open}
        self.lit = lit  # the moves it means; all there are where it says to do as one likes

    def all(self, kind: str) -> bool:
        return {m.kind for m in self.lit} == {kind}

    def card(self, move: Any) -> dict[str, Any]:
        return self.cards[move.source]

    def leads(self, claim: Callable[[dict[str, Any], Any], bool]) -> bool:
        """Whether ``claim`` holds of the board after each move it means."""
        return all(claim(self.match.preview(m.id)["board"], m) for m in self.lit)

    def then(self, move: Any, kind: str) -> list[Any]:
        """What the same card can do next once ``move`` is made."""
        return [m for m in self.match.moves_after([move.id], self.match.you) if m.kind == kind and m.source == move.source and not m.disabled_reason]


Says = dict[str, Callable[[Over], bool]]
ANYTHING: Says = {"Do anything else you like, then end your turn.": lambda o: any(m.kind in ("end", "end_turn") for m in o.open)}


def _hearth_done(o: Over) -> bool:
    return o.all("end") and not o.kinds & {"burn", "power"} and not any(
        m.placement == "table" or m.kind == "attack" and o.foe["hero"] in m.targets for m in o.open)


SAYS: dict[str, Says] = {
    "hearthstone": {
        "Burn The Field Marshal, and it gives 1 mana every turn.": lambda o: o.all("burn") and o.leads(lambda b, _: b["you"]["stones"] == o.you["stones"] + 1),
        "Burn another card, and you have 1 more mana every turn.": lambda o: o.all("burn") and o.leads(lambda b, _: b["you"]["mana_next_turn"] == o.you["mana_next_turn"] + 1),
        "Burn Banner Bearer, whose Glow gives your Retainers 1 more Attack.": lambda o: o.all("burn") and all(o.card(m)["glow"] == "Your Retainers have +1 Attack." for m in o.lit),
        "Burn Wandering Healer, whose Ember restores 3 health to your hero.": lambda o: o.all("burn") and all(o.card(m)["ember"] == "Restore 3 Health to your hero." for m in o.lit),
        "Spend that mana on one of the cards you kept.": lambda o: o.all("play") and all(m.placement == "table" for m in o.lit),
        "Spend that mana on your hero power.": lambda o: o.all("power"),
        "You have mana left, so play another card.": lambda o: o.all("play") and all(m.placement == "table" for m in o.lit),
        "You have mana left, so use your hero power.": lambda o: o.all("power"),
        "Your minion can attack now, so point it at their hero.": lambda o: o.all("attack") and all(o.foe["hero"] in m.targets for m in o.lit),
        "You burn or take back one card a turn, so end your turn.": _hearth_done,
        "Take {card} back, because it got 1 cheaper every turn.": lambda o: o.all("take") and all(o.card(m)["cost"] <= o.card(m)["printed_cost"] - 3 and o.then(m, "play") for m in o.lit),
        "Its mana is gone, so play {card} now.": lambda o: o.all("play"),
    },
}


@pytest.mark.parametrize("game", SAYS)
def test_every_line_has_its_claim(game):
    lesson = lesson_play.lesson_of(game)
    told = [t for step in lesson["steps"] for t in (step, *step.get("else", []))] + lesson.get("else", [])
    assert {t["say"] for t in told} | {lesson["later"]} == {*SAYS[game], *(ANYTHING if lesson["later"] in ANYTHING else {})}


@pytest.mark.parametrize("game", SAYS)
def test_every_line_is_true_where_it_stands(game):
    claims = {line.replace("{card}", "").strip(): claim for line, claim in {**SAYS[game], **ANYTHING}.items()}
    said: set[str] = set()
    for person in range(PEOPLE):
        rng = random.Random(person)

        def sense(match: Match, lit: list[Any], told: str) -> Any:
            over = Over(match, lit)
            plain = told
            for name in {over.cards[m.source]["name"] for m in lit if m.source in over.cards}:
                plain = plain if plain in claims else told.replace(name, "")
            said.add(plain)
            assert claims[plain](over), (told, [m.label for m in lit][:6], [m.label for m in over.open][:12])
            return rng.choice(over.open) if rng.random() < STRAY else None

        lesson_play.play(game, "regular", choose=rng.choice, sense=sense)
    assert len(said) >= 0.6 * len(claims), said

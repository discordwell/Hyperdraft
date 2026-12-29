"""Each game's tutorial on the real rules, by the deal it is given in (``lesson_play.py``): it can be followed to its end, whoever follows it wins,
and what it says is so, also to somebody who does other things. The owner, 24 December 2026: every game has a tutorial that one can click on."""
from __future__ import annotations

import random
import re
from typing import Any, Callable

import pytest

from src.ai.core.fork import fork
from src.table.game import GAME_IDS
from src.table.match import Match
from tests.table import lesson_play
from tests.table.matches import _Random


def test_every_game_has_a_tutorial():
    """The draft's begins with its first pack (test_draft_tutorial.py)."""
    assert {*lesson_play.taught(), "draft"} == set(GAME_IDS)


# 24: Finance's was won 1 time in 40 when Regular's bot played on from the lesson's end, Yu-Gi-Oh!'s never. The bots think by the clock and do not play
# the same every time: once in four is enough to say that it can be followed and won.
@pytest.mark.parametrize("game", lesson_play.taught())
def test_whoever_follows_a_lesson_comes_to_its_end_and_wins_the_match(game):
    ends = []
    while len(ends) < 4 and (True, None) not in ends:
        won, _, why = lesson_play.after_lesson(game, len(ends))
        ends.append((won, why))
    assert (True, None) in ends, f"{ends}. Look for another deal with `python -m tests.table.lesson_play {game}` and put its seed in lesson.json"


# The owner's measure, 23: "six small steps on the real board: one thing to do, one sentence"; what is squeezed into a line has to be read twice.
@pytest.mark.parametrize("game", lesson_play.taught())
def test_a_lesson_is_four_to_six_short_sentences(game):
    lesson = lesson_play.lesson_of(game)
    assert 4 <= len(lesson["steps"]) <= 6
    told = [t for step in lesson["steps"] for t in (step, *step.get("else", []))] + lesson.get("else", [])
    assert [s for s in (lesson["later"], *(t["say"] for t in told)) if len(s.split()) > 16 or len(re.findall(r"[.!?:;]", re.sub(r"\{.+?\}", "", s))) != 1] == []


# ── what it says is so ───────────────────────────────────────────────────────
class Over:
    """A line over a board: the moves it means (``lit``; all there are where it says to do as one likes) and all that are open."""

    def __init__(self, game: str, match: Match, lit: list[Any]):
        self.game, self.match, self.board, self.lit = game, match, match.board(), lit
        self.open = [m for m in match.legal() if not m.disabled_reason]
        self.kinds = {m.kind for m in self.open}

    def card(self, move: Any) -> dict[str, Any]:
        return lesson_play.card_of(self.board, move.source)

    def turn_is_done(self) -> bool:
        """Nothing is left that a newcomer should have been told of first."""
        first = {"pokemon": {"attack"}, "yugioh": {"summon", "play", "use", "flip"}, "mtg": {"land"}, "draft": {"land"}, "hearthstone": {"burn", "power"}, "depths": {"guard"}}
        monster = [m for m in self.open if self.game == "minecraft" and m.kind == "play" and m.placement == "lane2" and self.card(m)["kind"] == "monster"]
        return self.can_end() and not self.kinds & first.get(self.game, set()) and not monster

    def can_end(self) -> bool:
        return any(m.kind.startswith("end") for m in self.open) and (self.game != "pokemon" or "attack" not in self.kinds)

    def played_at_once(self) -> bool:
        return all(any(m.kind == "play" and m.source == taken.source and not m.disabled_reason for m in self.match.moves_after([taken.id], self.match.you)) for taken in self.lit)

    def after(self, move: Any) -> dict[str, Any]:
        world = fork(self.match.game)
        self.match.rules.port.apply(world, move)
        return self.match.rules.board(world, self.match.you)

    def stronger(self) -> bool:
        """No attack that it means is one that loses, as far as one can see."""
        theirs = [(self.card(m), self.board["cards"][m.targets[0]]) for m in self.lit]
        return all(foe.get("hidden") or mine["atk"] >= foe["atk" if foe["stands"] == "atk" else "def"] for mine, foe in theirs)

    def beats(self, what: str) -> bool:
        return any(beat["what"] == what for step in self.match.steps for beat in step.beats)


#: By words of a line: what then has to be so. Each was once said and was not (24).
IS_SO: list[tuple[str, Callable[[Over], bool]]] = [
    (r"so end your turn\b(?! when)|, and end yours|so end this one", Over.turn_is_done),              # while a Zombie, a trap, a land could still be laid
    (r"then end your turn", Over.can_end),                                                           # while an attack could still be made
    (r"^They (attack|fire)", lambda o: o.board["active"] == "foe"),
    (r"^End your turn, ", Over.turn_is_done),
    (r"^Hearth Keeper lets", lambda o: any(o.board["cards"][i]["name"] == "Hearth Keeper" for i in o.board["you"]["minions"])),
    (r"kills it and lives", lambda o: all(set(m.targets) & set(b["foe"]["minions"]) == set() and m.source in b["you"]["minions"] for m in o.lit for b in [o.after(m)])),
    (r"take back .+ and play it", lambda o: all(m.kind == "play" and o.match.board()["you"]["mana"] <= o.board["you"]["stones"] for m in o.lit)),  # taken back before anything was paid, it cost 1 mana more
    (r"^Take .+ back", Over.played_at_once),                                                         # "Take Golden Oath back" stood over an empty side, was followed, and lost a critic their first match 28 to 0
    (r"That was a lie", lambda o: o.beats("lie")),                                                   # told of before any had been opened
    (r"^Take two", lambda o: o.board["ask"]["source"] == "Tandem Unit"),                             # over the choices of any other card that asks
    (r"weaker one is destroyed", Over.stronger),
    (r"No monster is in the way|way is free", lambda o: not any(o.board["foe"]["monsters"])),
    (r"wins for sure", lambda o: all(all(w for *_, w in o.board["bets"][m.source]["rivals"]) for m in o.lit)),
    (r"None of your cats can win", lambda o: not any((o.board["marks"].get(m.source) or {}).get("wins") for m in o.open)),
    (r"their Bed is gone", lambda o: not any(o.board["cards"][s["piece"]]["name"] == "Bed" for s in o.board["foe"]["base"] if s["piece"])),
    (r"ready to fight alone", lambda o: all(m.source in b["you"]["robots"] and b["cards"][m.source]["ready"] for m in o.lit for b in [o.after(m)])),
    (r"none of theirs can block|nobody can block", lambda o: all(o.board["cards"][i].get("tapped") for i in o.board["foe"]["creatures"])),
]


# Three people go through each tutorial and do any other thing at every third of their moves; the other side moves at random.
@pytest.mark.parametrize("game", lesson_play.taught())
def test_a_tutorial_says_only_what_is_so_also_to_who_does_something_else(game, monkeypatch):
    sit, said = lesson_play.sit, set()

    def sit_with(*asked: Any) -> Match:
        match = sit(*asked)
        match.bots = {seat: _Random(person) for seat in match.bots}
        return match
    monkeypatch.setattr(lesson_play, "sit", sit_with)
    for person in range(3):
        rng = random.Random(person)

        def sense(match: Match, lit: list[Any], told: str) -> Any:
            over = Over(game, match, lit)
            said.add(told)
            for words, claim in IS_SO:
                assert not re.search(words, told) or claim(over), (told, [m.label for m in lit][:6], [m.label for m in over.open][:12])
            return rng.choice(over.open) if rng.random() < 0.35 else None
        lesson_play.play(game, "regular", None if person % 2 else 100 + person, choose=rng.choice, sense=sense)
    assert len(said) > 4


# 24: the door and the lesson told of lies, and the first match had none in thirteen rounds.
def test_scp_opens_a_lie_in_its_tutorial():
    for n in range(3):
        sat: list[Match] = []
        lesson_play.play("scp", "regular", None, choose=random.Random(n).choice, sat=sat.append)
        if any(beat["what"] == "lie" for step in sat[0].steps for beat in step.beats):
            return
    raise AssertionError("three times through, and no lie was opened")

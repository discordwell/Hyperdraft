"""Each game's first lesson can still be followed on the real rules, by the deal it is given in (``lesson_play.py``)."""
from __future__ import annotations

import re

import pytest

from src.table.game import LEVELS
from src.table.match import Match
from tests.table import lesson_play

HELP = "The lesson no longer holds. Look for another deal with `python -m tests.table.lesson_play {game}` and put its seed in lesson.json: {why}"


@pytest.mark.parametrize("level", LEVELS)
@pytest.mark.parametrize("game", lesson_play.taught())
def test_a_lesson_can_be_followed_to_its_end(game, level):
    why = "never tried"
    for _ in range(3):  # the bots think by the clock and do not play the same every time: once is enough to say that it can be done
        if (why := lesson_play.play(game, level)) is None:
            break
    assert why is None, HELP.format(game=game, why=why)


@pytest.mark.parametrize("game", lesson_play.taught())
def test_a_lesson_is_four_to_six_short_sentences(game):
    """The owner's measure, 2026-12-23: "six small steps on the real board: one thing to do, one sentence". Twelve words were our own
    measure, and what was squeezed into them had to be read twice (the owner, 2026-12-23: "trying too hard to compress too much")."""
    lesson = lesson_play.lesson_of(game)
    assert 4 <= len(lesson["steps"]) <= 6
    told = [t for step in lesson["steps"] for t in (step, *step.get("else", []))] + lesson.get("else", [])
    said = [lesson["later"], *(t["say"] for t in told)]
    assert [s for s in said if len(s.split()) > 16 or len(re.findall(r"[.!?:;]", s)) != 1] == []


@pytest.mark.parametrize("level", LEVELS)
def test_minecraft_never_ends_a_turn_in_which_a_monster_can_still_come(level, monkeypatch):
    """The first ten minutes of a new player, 2026-12-24: "end your turn" was said while the Zombie could still be laid."""
    said, act = [], Match.act

    def watched(match, move, *more):
        open_moves = {m.id: m for m in match.legal() if not m.disabled_reason}
        if open_moves[move].kind == "end_turn":
            laid = [m.label for m in open_moves.values() if m.kind == "play" and m.placement == "lane2" and match.board()["cards"][m.source]["kind"] == "monster"]
            assert not laid or "Save wood for tonight" in said[-1], (said[-1], laid)
        return act(match, move, *more)

    monkeypatch.setattr(Match, "act", watched)
    lesson_play.play("minecraft", level, None, said.append)
    assert any("end this one" in s for s in said)

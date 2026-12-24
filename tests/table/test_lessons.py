"""Each game's first lesson can still be followed on the real rules, by the deal it is given in (``lesson_play.py``)."""
from __future__ import annotations

import random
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


def test_pokemon_says_what_is_so_to_one_who_plays_something_else():
    """It said "Take two, and they come straight to your Bench." over the choices of Electric Generator and Arven, and "so end your turn"
    while an attack could be made (2026-12-24). Whoever does not follow it is told nothing that is not so, at any of its steps."""
    lesson, said = lesson_play.lesson_of("pokemon"), set()
    for seed in range(6):
        rng, match = random.Random(seed), lesson_play.sit("pokemon", "regular", None if seed < 2 else 100 + seed)
        while not match.ended and len(match.steps) < 160:
            lesson_play.wait(match)
            open_moves, board = [m for m in match.legal() if not m.disabled_reason], match.board()
            if match.ended or not open_moves:
                break
            kinds, ask = {m.kind for m in open_moves}, board["ask"]
            for at in range(1 if board["phase"] == "setup" else len(lesson["steps"]) - 1):
                told, fits = lesson_play.says(lesson, at, board, open_moves)
                said.add(told)
                if told == lesson["later"]:
                    assert ask is None and "end" in kinds and "attack" not in kinds, (at, ask, kinds)
                if "Take two" in told:
                    assert ask["source"] == "Tandem Unit", (at, ask["words"])
                if "attack onto" in told:
                    assert {m.kind for m in fits} == {"attack"}
                if "Ready" in told:
                    assert board["phase"] == "setup", (at, ask["words"])
            others = [m for m in open_moves if m.kind != "end"]
            match.act(rng.choice(others if others and rng.random() < .85 else open_moves).id)
    assert len(said) >= 10, said


def test_nine_fires_ends_no_turn_in_which_something_is_left_to_do():
    """It said "so end your turn" while a minion could still attack, and "play another card" with a spell lit that would have been wasted on
    a 1/1 (2026-12-24). Whoever goes their own way is told nothing else either, at any of its steps."""
    lesson, said = lesson_play.lesson_of("hearthstone"), set()
    for seed in range(6):
        rng, match = random.Random(seed), lesson_play.sit("hearthstone", "regular", None if seed < 2 else 100 + seed)
        while not match.ended and len(match.steps) < 120:
            lesson_play.wait(match)
            open_moves, board = [m for m in match.legal() if not m.disabled_reason], match.board()
            if match.ended or not open_moves:
                break
            for at in range(len(lesson["steps"])):
                told, fits = lesson_play.says(lesson, at, board, open_moves)
                said.add(told)
                if "so end your turn" in told:
                    left = [m.label for m in open_moves if m.kind == "power" or m.placement == "table" or (m.kind == "attack" and board["foe"]["hero"] in m.targets)]
                    assert left == [], (told, left)
                if "play" in told.lower() and "Now play it" not in told:
                    assert all(m.placement == "table" for m in fits), told
                if "It needs a minion" in told:
                    assert board["you"]["minions"] == []
            others = [m for m in open_moves if m.kind != "end"]
            match.act(rng.choice(others if others and rng.random() < .85 else open_moves).id)
    assert len(said) >= 10, said


def test_yugioh_tells_only_what_is_so():
    """Whoever goes their own way in it is told nothing that is not so, at any of its steps: no attack that loses, no "end your turn" over
    a monster that could be summoned or a trap that could be laid."""
    lesson, said = lesson_play.lesson_of("yugioh"), set()
    for seed in range(8):
        rng, match = random.Random(seed), lesson_play.sit("yugioh", "regular", None if seed < 2 else 100 + seed)
        while not match.ended and len(match.steps) < 120:
            lesson_play.wait(match)
            open_moves, board = [m for m in match.legal() if not m.disabled_reason], match.board()
            if match.ended or not open_moves:
                break
            cards, kinds = board["cards"], {m.kind for m in open_moves}
            for at in range(len(lesson["steps"])):
                told, fits = lesson_play.says(lesson, at, board, open_moves)
                said.add(told)
                if "so end your turn" in told:
                    assert not kinds & {"summon", "play", "use", "flip"}
                    assert not any(m.kind == "set" and cards[m.source]["kind"] == "trap" for m in open_moves)
                if told == lesson["later"]:
                    assert "end" in kinds
                if "The way is free" in told:
                    assert not any(board["foe"]["monsters"])
                if "the weaker one is destroyed" in told:
                    for m in fits:
                        theirs = cards[m.targets[0]]
                        assert theirs.get("hidden") or cards[m.source]["atk"] >= theirs["atk" if theirs["stands"] == "atk" else "def"]
                if "Lay your trap" in told:
                    assert all(cards[m.source]["kind"] == "trap" for m in fits)
                if "a right guess" in told:
                    assert all(m.source in board["foe"]["backs"] and cards[m.source]["hidden"] for m in fits)
            others = [m for m in open_moves if m.kind != "end"]
            match.act(rng.choice(others if others and rng.random() < .85 else open_moves).id)
    assert len(said) >= 9, said

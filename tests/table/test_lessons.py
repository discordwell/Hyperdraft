"""Each game's first lesson can still be followed on the real rules, by the deal it is given in (``lesson_play.py``)."""
from __future__ import annotations

import random
import re

import pytest

from src.table.game import GAME_IDS, LEVELS
from src.table.match import Match
from tests.table import lesson_play

HELP = "The lesson no longer holds. Look for another deal with `python -m tests.table.lesson_play {game}` and put its seed in lesson.json: {why}"


def test_every_game_has_a_tutorial():
    """The owner, 2026-12-24: "every game should have [...] a tutorial that you can click on". The draft's is no lesson.json
    (test_draft_tutorial.py)."""
    assert {*lesson_play.taught(), "draft"} == set(GAME_IDS)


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


@pytest.mark.parametrize("level, tries, least", [("regular", 4, 3), ("hard", 4, 1)])
def test_scp_steals_a_monster_first_and_then_opens_a_lie(level, tries, least, monkeypatch):
    """The door and the lesson told of lies, and the first match had none in 13 rounds (2026-12-24). It is said when one is opened, and not before."""
    sat, sit, held = [], lesson_play.sit, []
    monkeypatch.setattr(lesson_play, "sit", lambda *a: sat.append(sit(*a)) or sat[-1])
    for n in range(tries):
        said: list[str] = []
        ended = lesson_play.play("scp", level, None, said.append, random.Random(n).choice)
        steps = sat[-1].steps
        rounds = {what: [steps[i - 1].board["turn"] for i, step in enumerate(steps) if any(b["what"] == what for b in step.beats)] for what in ("steal", "lie")}
        told = [i for i, line in enumerate(said) if "That was a lie" in line]
        opened = [i for i, line in enumerate(said) if ") Break in again" in line]
        assert not told or rounds["lie"] and min(told) > max(opened), said
        held.append(ended is None and rounds["steal"][0] == 1 and rounds["lie"][0] in (2, 3, 4))
        if sum(held) >= least:
            break
    assert sum(held) >= least, (held, HELP.format(game="scp", why="the first break-in must steal, and a lie be opened in rounds 2 to 4"))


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


def test_magic_blocks_and_shoots_in_their_second_turn(monkeypatch):
    """What nobody expects who has not played it: the last two things are done while the other side attacks. Until then that side only lays
    lands and one creature, so nothing it does wants a word of its own."""
    sat, sit, held = [], lesson_play.sit, []
    monkeypatch.setattr(lesson_play, "sit", lambda *a: sat.append(sit(*a)) or sat[-1])
    for n in range(3):  # the bot thinks by the clock
        ended, steps = lesson_play.play("mtg", "regular", None, choose=random.Random(n).choice), sat[-1].steps
        there = {name: steps[i - 1].board for i, s in enumerate(steps) for name in ("Shock", "blocks") if s.by == "you" and s.kind in ("cast", "guard") and name in s.label}
        theirs = {s.board["cards"][i]["name"] for s in steps for i in s.board["foe"]["creatures"]}
        held.append(ended is None and set(there) == {"Shock", "blocks"} and all(b["active"] == "foe" and b["turn"] == 4 for b in there.values()) and theirs == {"Llanowar Elves"})
        if held[-1]:
            break
    assert any(held), HELP.format(game="mtg", why="they must attack in their second turn, and do nothing else before it")


@pytest.mark.parametrize("idle", (1, 2))
def test_magic_still_teaches_whoever_ends_their_first_turns_at_once(idle, monkeypatch):
    """One press of "End turn" and the tutorial was gone (2026-12-24): their turns were counted as one's own."""
    says = lesson_play.says

    def told(lesson, at, board, moves, it=None):
        line, fits = says(lesson, at, board, moves, it)
        return line, [m for m in moves if m.kind == "end" and board["turn"] < 2 * idle] or fits

    monkeypatch.setattr(lesson_play, "says", told)
    ends = [lesson_play.play("mtg", "regular")]
    while ends[-1] and len(ends) < 3:  # the bot thinks by the clock
        ends.append(lesson_play.play("mtg", "regular"))
    assert ends[-1] is None, ends


def test_magic_tells_only_what_is_so(monkeypatch):
    """Ten people who do something else every third time. A line that names what a button does stands only while the big button does it, and
    nobody is told to end a turn in which a land or a creature could still be played."""
    sat, sit, said = [], lesson_play.sit, set()
    monkeypatch.setattr(lesson_play, "sit", lambda *a: sat.append(sit(*a)) or sat[-1])

    def moves():
        return [m for m in sat[-1].legal() if not m.disabled_reason and m.kind not in ("stop", "hold", "mana")]

    def read(line):
        if not line.startswith("  ("):
            return
        told, board, open_moves = line.split(") ", 1)[1].split("   [")[0], sat[-1].board(), moves()
        said.add(told)
        you, foe, cards, kinds = board["you"], board["foe"], board["cards"], {m.kind for m in open_moves}
        button = next((m for kind in ("done", "attack", "block", "pass", "end") for m in open_moves if m.kind == kind), None)  # `endMove` of the page; none over a question
        assert button or told == "Choose what you are asked for.", told
        up = [i for i in foe["creatures"] if not cards[i].get("tapped")]
        sent = [lane["attacker"] for lane in (board["combat"] or {"lanes": []})["lanes"]]
        if "end your turn" in told or "end yours" in told:
            assert button.kind == "end" and "land" not in kinds, told
        if "It can attack from your next turn on" in told:
            assert any(cards[i].get("sick") for i in you["creatures"])
        if "Press Attack" in told:
            assert button.kind == "attack" and button.attackers
        if "whether one of theirs blocks" in told:
            assert up
        if "nobody can block" in told:
            signs = [cards[i].get("keywords") or [] for i in sent]
            assert {*sent} <= {*you["creatures"]}, "it was shot by its own side after it was sent"
            assert len(up) < (2 if all("menace" in s for s in signs) else 1) or all("flying" in s for s in signs)
        if "They attack" in told or "onto theirs to block" in told:
            assert board["active"] == "foe" and board["combat"]["by"] == "foe" and sent
        if "Save Shock" in told:
            assert not any(m.kind == "cast" and "Creature" in cards[m.source]["types"] for m in open_moves)
        if "Shock works in their turn" in told:
            assert board["active"] == "foe"
        if "Press Block" in told or "press No blocks" in told:
            assert button.kind == "block" and bool(button.blocks) == ("Press Block" in told)
        if "let it happen" in told:
            assert button.kind == "pass" and board["stack"][0]["by"] == "foe"
        if "press Go on" in told:
            assert button.kind == "pass" and not board["stack"] and len(kinds) > 1
        assert told not in ("Attack again, or end your turn and keep them home to block.",) or "send" in kinds

    for seed in range(10):
        rng = random.Random(seed)
        lesson_play.play("mtg", "regular", None, read, lambda fits: rng.choice(fits if rng.random() < .67 else moves()))
    assert len(said) >= 10, said

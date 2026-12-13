"""The Cats puzzle file: every position builds, its expected action is legal, its avoided
actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"). The checks are plain
functions so the planted-fault tests at the bottom can run them on broken copies.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import state_digest
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats import _ensure_zone
from src.engine.types import ZoneType
from tests.ai.cats.puzzle_setup import (
    DECISIONS,
    KINDS,
    PILES,
    SEATS,
    PuzzleError,
    build,
    legal_now,
    load_document,
    matches,
    seat_view,
)

ROOT = Path(__file__).resolve().parents[3]
GAME = Path(__file__).parent.name
MIN_POSITIONS = 16  # PUZ-cats.md "Target"; the schema's floor is 12.

# The play note's bot-blunder bullets (PUZ-cats.md, "The play-note bullets"). Line 156 is
# the heading of 157-158.
BLUNDER_LINES = (153, 154, 155, 157, 158, 159, 160, 161)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include"}

DOC = load_document()
POSITIONS = DOC["positions"]
IDS = [p["id"] for p in POSITIONS]


def _words(text: str) -> int:
    return len(text.split())


def _collapse(text: str) -> str:
    return " ".join(text.split())


def _note_lines(note: str, doc: dict = DOC) -> list[str]:
    return (ROOT / doc["notes"][note]).read_text().splitlines()


def _section(lines: list[str], start: str, end: str | None) -> range:
    """1-based line numbers from the heading that starts with ``start`` to the one that starts with ``end``."""
    first = next(i for i, line in enumerate(lines, 1) if line.startswith(start))
    last = next((i for i, line in enumerate(lines, 1) if end and i > first and line.startswith(end)), len(lines) + 1)
    return range(first, last)


# ---------------------------------------------------------------------------
# The checks
# ---------------------------------------------------------------------------

def check_shape(doc: dict) -> None:
    """Check 1: the file's keys, values and references."""
    assert set(doc) <= {"schema", "game", "notes", "not_positions", "positions"}, sorted(doc)
    assert doc["schema"] == 1
    assert doc["game"] == GAME
    assert set(doc["notes"]) == {"play", "reader"}
    for path in doc["notes"].values():
        assert (ROOT / path).is_file(), path
    positions = doc["positions"]
    assert len(positions) >= MIN_POSITIONS, f"{len(positions)} positions, need {MIN_POSITIONS}"
    ids = [p["id"] for p in positions]
    assert len(ids) == len(set(ids)), "duplicate ids"
    plan = (ROOT / "docs/draft-door/PLAN.md").read_text()
    for p in positions:
        pid = p["id"]
        assert re.fullmatch(rf"{GAME}-[a-z0-9]+(-[a-z0-9]+)*", pid), pid
        assert REQUIRED_KEYS <= set(p) <= POSITION_KEYS, (pid, sorted(set(p) ^ REQUIRED_KEYS))
        assert ("expect" in p) or ("avoid" in p), f"{pid}: needs expect or avoid"
        assert p["class"] in ("blunder", "play_well"), pid
        assert p["seat"] in SEATS, pid
        assert p["decision"] in DECISIONS, pid
        src = p["source"]
        assert set(src) == {"note", "line", "quote"}, pid
        assert src["note"] == {"blunder": "play", "play_well": "reader"}[p["class"]], pid
        assert isinstance(src["line"], int), pid
        assert 0 < _words(src["quote"]) <= 25, f"{pid}: quote has {_words(src['quote'])} words"
        assert 0 < _words(p["why"]) <= 30, f"{pid}: why has {_words(p['why'])} words"
        for kind in ("expect", "avoid"):
            for pattern in p.get(kind, []):
                assert isinstance(pattern, dict) and pattern, pid
                assert set(pattern) <= PATTERN_KEYS, (pid, sorted(set(pattern) - PATTERN_KEYS))
                assert pattern.get("kind", KINDS[0]) in KINDS, pid
                assert pattern.get("placement", "pile_nap") in PILES.values(), pid
        for unit in p.get("after", []):
            assert re.search(rf"\b{re.escape(unit)}\b", plan), f"{pid}: {unit} is not in PLAN.md"
        if "guarded" in p:
            path, _, name = p["guarded"].partition("::")
            assert path.startswith("tests/") and (ROOT / path).is_file(), p["guarded"]
            assert f"def {name}(" in (ROOT / path).read_text(), p["guarded"]
        if any(pl.get("commander") for pl in p["setup"]["players"].values()):
            assert "CATS-4" in p.get("after", []), f"{pid}: Commanders get effects in CATS-4"
    for entry in doc.get("not_positions") or []:
        assert set(entry) == {"line", "why"} and entry["why"].strip(), entry


def check_citation(position: dict, doc: dict = DOC) -> None:
    """Check 2: the quote is on the cited line, inside the section its class comes from."""
    src = position["source"]
    lines = _note_lines(src["note"], doc)
    assert 1 <= src["line"] <= len(lines), position["id"]
    assert _collapse(src["quote"]) in _collapse(lines[src["line"] - 1]), (
        f"{position['id']}: line {src['line']} does not contain the quote")
    if position["class"] == "blunder":
        section = _section(lines, PLAY_SECTION, None)
    else:
        section = _section(lines, "## 2.", "## 3.")
    assert src["line"] in section, f"{position['id']}: line {src['line']} is outside {section}"


def check_blunders_covered(doc: dict) -> None:
    """Check 3: each play-note bullet has a blunder position or a written reason for none."""
    covered = {p["source"]["line"] for p in doc["positions"] if p["class"] == "blunder"}
    covered |= {e["line"] for e in doc.get("not_positions") or [] if e["why"].strip()}
    missing = [line for line in BLUNDER_LINES if line not in covered]
    assert not missing, f"play-note lines with no position and no reason: {missing}"


def _matching(built, pattern: dict) -> list[dict]:
    try:
        return [a for a in legal_now(built) if matches(a, pattern, built)]
    except PuzzleError as e:
        raise AssertionError(f"pattern {pattern}: {e}") from e


def check_expect_legal(position: dict, built) -> None:
    """Check 6: every expect pattern matches a legal action."""
    for pattern in position.get("expect", []):
        assert _matching(built, pattern), f"{position['id']}: {pattern} matches no legal action"


def check_avoid_real(position: dict, built) -> None:
    """Check 7: avoided actions are legal (or all refused when guarded), and some legal action is not avoided."""
    avoid = position.get("avoid", [])
    for pattern in avoid:
        found = _matching(built, pattern)
        if "guarded" in position:
            assert not found, f"{position['id']}: guarded, yet {pattern} is legal"
        else:
            assert found, f"{position['id']}: {pattern} matches no legal action"
    assert any(not any(matches(a, p, built) for p in avoid) for a in legal_now(built)), (
        f"{position['id']}: every legal action is avoided")


def _hidden(built) -> dict:
    """What the deciding seat cannot see: the other hand and both libraries, in order."""
    state = built.game.state
    name = lambda oid: state.objects[oid].name  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {
        "other_hand": sorted(map(name, _ensure_zone(state, ZoneType.HAND, other).objects)),
        "libraries": {s: list(map(name, _ensure_zone(state, ZoneType.LIBRARY, pid).objects))
                      for s, pid in built.seats.items()},
    }


def check_twins(doc: dict) -> None:
    """Check 8: a twin group shares one view and differs in something the seat cannot see."""
    groups: dict[str, list[dict]] = {}
    for p in doc["positions"]:
        if "twin" in p:
            groups.setdefault(p["twin"], []).append(p)
    for name, members in groups.items():
        assert len(members) >= 2, f"twin {name} has one position"
        assert len({(m["seat"], m["decision"]) for m in members}) == 1, name
        built = [build(m) for m in members]
        views = [seat_view(b) for b in built]
        assert all(v == views[0] for v in views), f"twin {name}: views differ"
        hidden = [_hidden(b) for b in built]
        assert any(h != hidden[0] for h in hidden), f"twin {name}: nothing hidden differs"


# ---------------------------------------------------------------------------
# The tests
# ---------------------------------------------------------------------------

def test_shape():
    check_shape(DOC)


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_citation(position):
    check_citation(position)


def test_every_blunder_bullet_is_accounted_for():
    check_blunders_covered(DOC)


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_builds(position):
    built = build(position)  # build checks its own invariants and raises PuzzleError
    assert built.seat == built.seats[position["seat"]]
    assert legal_now(built), f"{position['id']}: the seat has no legal action"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_deterministic(position):
    first, second = build(position), build(position)
    assert state_digest(first.game) == state_digest(second.game)
    assert seat_view(first) == seat_view(second)


@pytest.mark.parametrize("position", [p for p in POSITIONS if "expect" in p],
                         ids=[p["id"] for p in POSITIONS if "expect" in p])
def test_expected_action_is_legal(position):
    built = build(position)
    try:
        check_expect_legal(position, built)
    except AssertionError:
        if position.get("after"):
            pytest.xfail(f"needs {', '.join(position['after'])}")
        raise


@pytest.mark.parametrize("position", [p for p in POSITIONS if "avoid" in p],
                         ids=[p["id"] for p in POSITIONS if "avoid" in p])
def test_avoided_actions_are_real(position):
    check_avoid_real(position, build(position))


def test_twins():
    check_twins(DOC)


# ---------------------------------------------------------------------------
# Check 9: the checks bite (planted faults, on copies in memory)
# ---------------------------------------------------------------------------

def _hand_entry(entry, ref: str) -> bool:
    if isinstance(entry, str):
        return entry == ref
    return ref in (entry.get("label"), entry.get("card"))


_WITH_SOURCE = [p for p in POSITIONS if any("source" in pat for pat in p.get("expect", []))]


@pytest.mark.parametrize("position", _WITH_SOURCE, ids=[p["id"] for p in _WITH_SOURCE])
def test_removing_the_expected_card_fails_check_6(position):
    for pattern in position["expect"]:
        broken = copy.deepcopy(position)
        hand = broken["setup"]["players"][broken["seat"]]["hand"]
        kept = [e for e in hand if not _hand_entry(e, pattern["source"])]
        assert len(kept) == len(hand) - 1, f"{position['id']}: {pattern['source']} is not one hand card"
        broken["setup"]["players"][broken["seat"]]["hand"] = kept
        built = build(broken)
        with pytest.raises(AssertionError, match="matches no legal action|names no card"):
            check_expect_legal({**broken, "expect": [pattern]}, built)


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_changing_a_quote_word_fails_check_2(position):
    broken = copy.deepcopy(position)
    words = broken["source"]["quote"].split()
    broken["source"]["quote"] = " ".join(["zzzz"] + words[1:])
    with pytest.raises(AssertionError, match="does not contain the quote"):
        check_citation(broken)


def test_duplicating_an_id_fails_check_1():
    broken = copy.deepcopy(DOC)
    broken["positions"].append(copy.deepcopy(broken["positions"][0]))
    with pytest.raises(AssertionError, match="duplicate ids"):
        check_shape(broken)


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_a_card_outside_the_deck_fails_build(position):
    broken = copy.deepcopy(position)
    player = broken["setup"]["players"][broken["seat"]]
    deck_names = {cd.name for cd in CATS_DECKS[player["deck"]][1]}
    every_name = {cd.name for _, cards in CATS_DECKS.values() for cd in cards}
    player["library"] = list(player.get("library") or []) + [sorted(every_name - deck_names)[0]]
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_dropping_a_blunder_bullet_fails_check_3():
    broken = copy.deepcopy(DOC)
    broken["positions"] = [p for p in broken["positions"] if p["source"]["line"] != BLUNDER_LINES[0]]
    with pytest.raises(AssertionError, match=str(BLUNDER_LINES[0])):
        check_blunders_covered(broken)

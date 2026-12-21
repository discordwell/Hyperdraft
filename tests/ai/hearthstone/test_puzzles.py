"""The Hearthstone puzzle file: every position builds, its expected action is legal,
its avoided actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test") and the guard proof of
docs/draft-door/wave-2/PUZ-hs.md. The checks are plain functions, so the planted-fault
tests at the bottom run them on broken copies.

The legal list lists every move: each card at each legal target, Choose One option
(``modes``) and board place (``placement``), and the Hero Power at each legal target.
A position marked ``after`` waits for a named unit: where its pattern's targets match
no listed action, it is checked against the list's play of that card only (the pattern
without its targets), then xfails until that unit lands.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import state_digest
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from tests.ai.hearthstone.puzzle_setup import (
    DECISIONS,
    GAME_PATTERN_KEYS,
    KINDS,
    SEATS,
    PuzzleError,
    apply_now,
    build,
    legal_now,
    load_document,
    matches,
    seat_view,
)

ROOT = Path(__file__).resolve().parents[3]
GAME = Path(__file__).parent.name
MIN_POSITIONS = 14  # PUZ-hs.md "Target"; the schema's floor is 12.

# The play note's bot-blunder bullets (PUZ-hs.md, "The play-note bullets").
BLUNDER_LINES = (110, 111, 112, 114, 115, 117)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include",
                *GAME_PATTERN_KEYS}
TARGET_KEYS = ("targets", "targets_include")

DOC = load_document()
POSITIONS = DOC["positions"]
IDS = [p["id"] for p in POSITIONS]


def _words(text: str) -> int:
    return len(text.split())


def _collapse(text: str) -> str:
    return " ".join(text.split())


def _section(lines: list[str], start: str, end: str | None) -> range:
    """1-based line numbers from the heading ``start`` up to the heading ``end`` (or the file's end)."""
    first = next(i for i, line in enumerate(lines, 1) if line.startswith(start))
    last = next((i for i, line in enumerate(lines, 1) if end and i > first and line.startswith(end)),
                len(lines) + 1)
    return range(first, last)


# ---------------------------------------------------------------------------
# The checks
# ---------------------------------------------------------------------------

def check_shape(doc: dict) -> None:
    """Check 1: the file's keys, values and references."""
    assert set(doc) <= {"schema", "game", "notes", "not_positions", "positions"}, sorted(doc)
    assert doc["schema"] == 1
    assert doc["game"] == GAME
    assert set(doc["notes"]) == {"play", "reader"} and all((ROOT / p).is_file() for p in doc["notes"].values())
    positions = doc["positions"]
    assert len(positions) >= MIN_POSITIONS, f"{len(positions)} positions, need {MIN_POSITIONS}"
    ids = [p["id"] for p in positions]
    assert len(ids) == len(set(ids)), f"duplicate ids: {sorted(i for i in ids if ids.count(i) > 1)}"
    plan = (ROOT / "docs/draft-door/PLAN.md").read_text()
    for p in positions:
        pid = p["id"]
        assert re.fullmatch(rf"{GAME}-[a-z0-9]+(-[a-z0-9]+)*", pid), pid
        assert REQUIRED_KEYS <= set(p) <= POSITION_KEYS, (pid, sorted(set(p) ^ REQUIRED_KEYS))
        assert "expect" in p or "avoid" in p, f"{pid}: needs expect or avoid"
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
                assert pattern.get("kind", KINDS[0]) in KINDS, (pid, pattern)
        for unit in p.get("after", []):
            assert re.search(rf"\b{re.escape(unit)}\b", plan), f"{pid}: {unit} is not in PLAN.md"
        if "guarded" in p:
            path, _, name = p["guarded"].partition("::")
            assert path.startswith("tests/") and (ROOT / path).is_file(), p["guarded"]
            assert f"def {name}(" in (ROOT / path).read_text(), p["guarded"]
        if "twin" in p:
            assert isinstance(p["twin"], str) and p["twin"], pid
    for entry in doc.get("not_positions") or []:
        assert set(entry) == {"line", "why"} and entry["why"].strip(), entry


def check_citation(position: dict, doc: dict = DOC) -> None:
    """Check 2: the quote is on the cited line, inside the section its class comes from."""
    src = position["source"]
    lines = (ROOT / doc["notes"][src["note"]]).read_text().splitlines()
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


def _waits_for_targets(position: dict, built, pattern: dict) -> str | None:
    """For a pattern whose targets the list cannot show yet: assert the list's play of that card
    matches the pattern without its targets, and return the units it waits for. Else None."""
    if not position.get("after") or not any(k in pattern for k in TARGET_KEYS):
        return None
    untargeted = {k: v for k, v in pattern.items() if k not in TARGET_KEYS}
    assert _matching(built, untargeted), (
        f"{position['id']}: {pattern} matches no legal action, even without its targets")
    return ", ".join(position["after"])


def check_expect_legal(position: dict, built) -> list[str]:
    """Check 6: every expect pattern matches a legal action. Returns the waits for later units."""
    waits = []
    for pattern in position.get("expect", []):
        if not _matching(built, pattern):
            wait = _waits_for_targets(position, built, pattern)
            assert wait, f"{position['id']}: {pattern} matches no legal action"
            waits.append(f"{pattern} needs {wait}")
    return waits


def check_avoid_real(position: dict, built) -> list[str]:
    """Check 7: avoided actions are legal (or none is, when guarded), and some legal action is
    avoided by no pattern. Returns the waits for later units."""
    avoid, waits = position.get("avoid", []), []
    for pattern in avoid:
        found = _matching(built, pattern)
        if "guarded" in position:
            assert not found, f"{position['id']}: guarded, yet {pattern} is legal"
        elif not found:
            wait = _waits_for_targets(position, built, pattern)
            assert wait, f"{position['id']}: {pattern} matches no legal action"
            waits.append(f"{pattern} needs {wait}")
    assert any(not any(matches(a, p, built) for p in avoid) for a in legal_now(built)), (
        f"{position['id']}: every legal action is avoided")
    return waits


def _hidden(built) -> dict:
    """What the deciding seat cannot see: the other hand, and both libraries in order."""
    state = built.game.state
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects]  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {"other_hand": sorted(names(f"hand_{other}")),
            "libraries": {seat: names(f"library_{pid}") for seat, pid in built.seats.items()}}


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
    assert built.game.state.active_player == built.seat
    assert legal_now(built), f"{position['id']}: the seat has no legal action"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_deterministic(position):
    first, second = build(position), build(position)
    assert state_digest(first.game) == state_digest(second.game)
    assert seat_view(first) == seat_view(second)


_WITH_EXPECT = [p for p in POSITIONS if "expect" in p]
_WITH_AVOID = [p for p in POSITIONS if "avoid" in p]


@pytest.mark.parametrize("position", _WITH_EXPECT, ids=[p["id"] for p in _WITH_EXPECT])
def test_expected_action_is_legal(position):
    waits = check_expect_legal(position, build(position))
    if waits:
        pytest.xfail("; ".join(waits))


@pytest.mark.parametrize("position", _WITH_AVOID, ids=[p["id"] for p in _WITH_AVOID])
def test_avoided_actions_are_real(position):
    waits = check_avoid_real(position, build(position))
    if waits:
        pytest.xfail("; ".join(waits))


def test_twins():
    assert any("twin" in p for p in POSITIONS), "no twin group to check"
    check_twins(DOC)


# --- PUZ-hs.md "Proofs": the guarded position -------------------------------

def _hero_attacks(built) -> list[dict]:
    hero = built.game.state.players[built.seats["p2"]].hero_id
    return [a for a in legal_hearthstone_actions(built.game, built.seat)
            if a["type"] == "HS_ATTACK" and a["payload"]["target_id"] == hero]


def test_guarded_mirror_images_keep_every_attack_off_the_hero():
    """No attack on the Mage while the Mirror Images stand; with them gone, both attackers may go face."""
    position = next(p for p in POSITIONS if "guarded" in p)
    assert _hero_attacks(build(position)) == []
    opened = copy.deepcopy(position)
    opened["setup"]["players"]["p2"]["board"] = []
    assert len(_hero_attacks(build(opened))) == 2


# --- Check 9: the checks bite --------------------------------------------------

def _labels_in_seat_zones(position: dict) -> dict[str, tuple[str, int]]:
    """label -> (zone, index) for the deciding seat's hand and board."""
    spec = position["setup"]["players"][position["seat"]]
    out = {}
    for zone in ("hand", "board"):
        for i, entry in enumerate(spec.get(zone) or []):
            if isinstance(entry, dict) and "label" in entry:
                out[entry["label"]] = (zone, i)
    return out


def test_removing_the_expected_source_card_fails_check_6():
    bitten = 0
    for position in _WITH_EXPECT:
        owned = _labels_in_seat_zones(position)
        for pattern in position["expect"]:
            if pattern.get("source") not in owned:
                continue
            broken = copy.deepcopy(position)
            zone, index = owned[pattern["source"]]
            del broken["setup"]["players"][position["seat"]][zone][index]
            with pytest.raises(AssertionError):
                check_expect_legal(broken, build(broken))
            bitten += 1
    assert bitten >= 10, f"only {bitten} expect patterns had a source card to remove"


def test_changing_a_quote_word_fails_check_2():
    for position in POSITIONS:
        broken = copy.deepcopy(position)
        words = broken["source"]["quote"].split()
        words[len(words) // 2] = "zzyzx"
        broken["source"]["quote"] = " ".join(words)
        with pytest.raises(AssertionError):
            check_citation(broken)


def test_a_line_outside_its_section_fails_check_2():
    broken = copy.deepcopy(POSITIONS[0])
    broken["class"] = "play_well"
    broken["source"]["note"] = "reader"
    broken["source"]["line"] = 3  # a §1 line: outside "## 2." to "## 3."
    broken["source"]["quote"] = (ROOT / DOC["notes"]["reader"]).read_text().splitlines()[2].split()[0]
    with pytest.raises(AssertionError):
        check_citation(broken)


def test_duplicating_an_id_fails_check_1():
    broken = copy.deepcopy(DOC)
    broken["positions"].append(copy.deepcopy(broken["positions"][0]))
    with pytest.raises(AssertionError):
        check_shape(broken)


def test_dropping_a_blunder_reason_fails_check_3():
    broken = copy.deepcopy(DOC)
    broken["not_positions"] = broken["not_positions"][1:]
    with pytest.raises(AssertionError):
        check_blunders_covered(broken)


@pytest.mark.parametrize("seat,cards", [
    ("p1", ["Fireball"]),                                    # the Warrior deck holds none
    ("p2", ["Flamestrike", "Flamestrike", "Flamestrike"]),   # the Mage deck holds two
])
def test_a_card_the_deck_does_not_hold_makes_build_raise(seat, cards):
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "hearthstone-taskmaster-spares-mirror-images"))
    spec = position["setup"]["players"][seat]
    spec["hand"] = list(spec.get("hand") or []) + cards
    with pytest.raises(PuzzleError, match="deck"):
        build(position)


def test_twins_that_differ_in_view_fail_check_8():
    broken = copy.deepcopy(DOC)
    twin = [p for p in broken["positions"] if p.get("twin")]
    twin[1]["setup"]["players"]["p1"]["hand"].append("Arcane Intellect")
    with pytest.raises(AssertionError):
        check_twins(broken)


def test_the_prelude_applies_listed_actions_through_the_engine():
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "hearthstone-attack-before-execute"))
    position["setup"]["prelude"] = [{"seat": "p1", "kind": "attack", "source": "korkron", "targets": ["ironbark"]}]
    built = build(position)
    ironbark = built.game.state.objects[built.labels["ironbark"]]
    assert ironbark.state.damage == 4
    assert built.labels["korkron"] not in built.game.state.zones["battlefield"].objects
    with pytest.raises(PuzzleError):
        apply_now(built, {"kind": "attack", "source": built.labels["korkron"], "targets": ("@p2",),
                          "modes": (), "placement": None, "x": None, "attackers": frozenset(), "blocks": {}})

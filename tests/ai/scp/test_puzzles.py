"""The SCP puzzle file: every position builds, its expected action is legal, its avoided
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
from src.engine import scp
from tests.ai.scp.puzzle_setup import (
    CENTRALS,
    DECISIONS,
    KINDS,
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
MIN_POSITIONS = 16  # PUZ-scp.md "Target"; the schema's floor is 12.
MIN_PER_FACTION = 6

# The play note's bot-blunder bullets (PUZ-scp.md, "The play-note bullets"). Line 105 is the
# paragraph that sums up 110 and 111.
BLUNDER_LINES = (105, 110, 111, 112, 113, 114)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include"}

DOC = load_document()
POSITIONS = DOC["positions"]
IDS = [p["id"] for p in POSITIONS]
WITH_EXPECT = [p for p in POSITIONS if "expect" in p]
WITH_AVOID = [p for p in POSITIONS if "avoid" in p]


def _collapse(text: str) -> str:
    return " ".join(text.split())


def _section(lines: list[str], start: str, end: str | None) -> range:
    """1-based line numbers from the heading that starts with ``start`` to the one that starts with ``end``."""
    first = next(i for i, line in enumerate(lines, 1) if line.startswith(start))
    last = next((i for i, line in enumerate(lines, 1) if end and i > first and line.startswith(end)),
                len(lines) + 1)
    return range(first, last)


def _cell_labels(position: dict) -> set[str]:
    return {cell["label"] for pl in position["setup"]["players"].values() for cell in pl.get("cells", [])}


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
    for faction in ("foundation", "insurgency"):
        tagged = [p for p in positions if faction in p.get("tags", [])]
        assert len(tagged) >= MIN_PER_FACTION, f"{len(tagged)} {faction} positions"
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
        faction = {"p1": "foundation", "p2": "insurgency"}[p["seat"]]
        assert faction in p.get("tags", []), f"{pid}: tag it {faction}"
        src = p["source"]
        assert set(src) == {"note", "line", "quote"}, pid
        assert src["note"] == {"blunder": "play", "play_well": "reader"}[p["class"]], pid
        assert isinstance(src["line"], int), pid
        assert 0 < len(src["quote"].split()) <= 25, f"{pid}: quote has {len(src['quote'].split())} words"
        assert 0 < len(p["why"].split()) <= 30, f"{pid}: why has {len(p['why'].split())} words"
        cells = _cell_labels(p)
        for kind in ("expect", "avoid"):
            for pattern in p.get(kind, []):
                assert isinstance(pattern, dict) and pattern, pid
                assert set(pattern) <= PATTERN_KEYS, (pid, sorted(set(pattern) - PATTERN_KEYS))
                assert pattern.get("kind", KINDS[0]) in KINDS, pid
                place = pattern.get("placement", "new_cell")
                assert place == "new_cell" or place in CENTRALS or place.removeprefix("cell:") in cells, (pid, place)
        for unit in p.get("after", []):
            assert re.search(rf"\b{re.escape(unit)}\b", plan), f"{pid}: {unit} is not in PLAN.md"
        if "guarded" in p:
            path, _, name = p["guarded"].partition("::")
            assert path.startswith("tests/") and (ROOT / path).is_file(), p["guarded"]
            assert f"def {name}(" in (ROOT / path).read_text(), p["guarded"]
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


def _matching(built, pattern: dict, legal: list[dict]) -> list[dict]:
    try:
        return [a for a in legal if matches(a, pattern, built)]
    except PuzzleError as e:
        raise AssertionError(f"pattern {pattern}: {e}") from e


def check_expect_legal(position: dict, built) -> None:
    """Check 6: every expect pattern matches a legal action."""
    legal = legal_now(built)
    for pattern in position.get("expect", []):
        assert _matching(built, pattern, legal), f"{position['id']}: {pattern} matches no legal action"


def check_avoid_real(position: dict, built) -> None:
    """Check 7: avoided actions are legal (or all refused when guarded), and some legal action is not avoided."""
    legal, avoid = legal_now(built), position.get("avoid", [])
    for pattern in avoid:
        found = _matching(built, pattern, legal)
        if "guarded" in position:
            assert not found, f"{position['id']}: guarded, yet {pattern} is legal"
        else:
            assert found, f"{position['id']}: {pattern} matches no legal action"
    assert any(not any(matches(a, p, built) for p in avoid) for a in legal), (
        f"{position['id']}: every legal action is avoided")


def _hidden(built) -> dict:
    """What the deciding seat cannot see: the other hand, both libraries in order, and the
    names of the other seat's face-down cards."""
    state = built.game.state
    name = lambda oid: state.objects[oid].name  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    facedown = sorted(name(oid) for oid in state.zones["battlefield"].objects
                      if scp.card_hidden_from(state, state.objects[oid], built.seat))
    return {
        "other_hand": sorted(map(name, scp.hand_ids(state, other))),
        "libraries": {s: list(map(name, scp.deck_ids(state, pid))) for s, pid in built.seats.items()},
        "face_down": facedown,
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
    assert built.game.state.active_player == built.seat
    assert legal_now(built), f"{position['id']}: the seat has no legal action"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_deterministic(position):
    first, second = build(position), build(position)
    assert state_digest(first.game) == state_digest(second.game)
    assert seat_view(first) == seat_view(second)
    assert _hidden(first) == _hidden(second)


@pytest.mark.parametrize("position", WITH_EXPECT, ids=[p["id"] for p in WITH_EXPECT])
def test_expected_action_is_legal(position):
    built = build(position)
    try:
        check_expect_legal(position, built)
    except AssertionError:
        if position.get("after"):
            pytest.xfail(f"needs {', '.join(position['after'])}")
        raise


@pytest.mark.parametrize("position", WITH_AVOID, ids=[p["id"] for p in WITH_AVOID])
def test_avoided_actions_are_real(position):
    check_avoid_real(position, build(position))


def test_twins():
    check_twins(DOC)


# ---------------------------------------------------------------------------
# Check 9: the checks bite (planted faults, on copies in memory)
# ---------------------------------------------------------------------------

def _without_card(position: dict, ref: str) -> dict:
    """A copy of the position with the card that ``ref`` names taken out of the setup."""
    broken = copy.deepcopy(position)
    spec = broken["setup"]["players"][broken["seat"]]

    def named(entry) -> bool:
        return entry == ref or (isinstance(entry, dict) and ref in (entry.get("card"), entry.get("label")))

    for zone in ("hand", "rig", "assets", "graveyard"):
        if any(named(e) for e in spec.get(zone, [])):
            spec[zone] = [e for e in spec[zone] if not named(e)]
            return broken
    for cell in spec.get("cells", []):
        if named(cell.get("anomaly")):
            del cell["anomaly"]
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not in the seat's hand or board")


def _without_cell(position: dict, label: str) -> dict:
    broken = copy.deepcopy(position)
    spec = broken["setup"]["players"]["p1"]
    spec["cells"] = [c for c in spec["cells"] if c["label"] != label]
    return broken


def _plants() -> list[tuple[str, dict]]:
    out = []
    for p in WITH_EXPECT:
        for pattern in p["expect"]:
            if "source" in pattern:
                out.append((f"{p['id']}-no-{pattern['source']}", _without_card(p, pattern["source"])))
            elif pattern.get("placement", "").startswith("cell:"):
                label = pattern["placement"].removeprefix("cell:")
                out.append((f"{p['id']}-no-{label}", _without_cell(p, label)))
    return out


PLANTS = _plants()


@pytest.mark.parametrize("broken", [b for _, b in PLANTS], ids=[i for i, _ in PLANTS])
def test_check_6_fails_without_the_expected_source(broken):
    with pytest.raises(AssertionError):
        check_expect_legal(broken, build(broken))


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_check_2_fails_on_a_changed_quote_word(position):
    broken = copy.deepcopy(position)
    words = broken["source"]["quote"].split()
    words[len(words) // 2] = "zebra"
    broken["source"]["quote"] = " ".join(words)
    with pytest.raises(AssertionError):
        check_citation(broken)


def test_check_1_fails_on_a_duplicate_id():
    broken = copy.deepcopy(DOC)
    broken["positions"].append(copy.deepcopy(broken["positions"][0]))
    with pytest.raises(AssertionError, match="duplicate ids"):
        check_shape(broken)


def test_check_3_fails_on_an_uncovered_bullet():
    broken = copy.deepcopy(DOC)
    broken["not_positions"] = [e for e in broken["not_positions"] if e["line"] != 114]
    with pytest.raises(AssertionError, match="114"):
        check_blunders_covered(broken)


# A card from the other faction's pool is in no deck of this seat.
FOREIGN = {"p1": "Wetwork", "p2": "Blast Door"}


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_build_refuses_a_card_the_deck_does_not_hold(position):
    broken = copy.deepcopy(position)
    seat = broken["seat"]
    broken["setup"]["players"][seat].setdefault("hand", []).append(FOREIGN[seat])
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_build_refuses_one_copy_too_many():
    # Site-19 Containment holds one SCP-169 Containment Leviathan.
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "scp-free-leviathan-behind-grid"))
    position["setup"]["players"]["p1"]["hand"] = ["SCP-169 Containment Leviathan"]
    with pytest.raises(PuzzleError, match="every copy is already placed"):
        build(position)


def test_twin_check_fails_when_the_seat_can_see_the_difference():
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "scp-trap-bare-cell-one-card-real"))
    position["setup"]["players"]["p1"]["cells"][0]["anomaly"]["facedown"] = False
    doc = {"positions": [p for p in POSITIONS if p.get("twin") == "scp-trap-read"
                         and p["id"] != position["id"]] + [position]}
    with pytest.raises(AssertionError, match="views differ"):
        check_twins(doc)


def test_prelude_applies_through_the_engine():
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "scp-no-bank-break-covered"))
    plain = build(position)
    position["setup"]["prelude"] = [{"seat": "p2", "kind": "gain"}]
    played = build(position)
    before = scp.ensure_scp_state(plain.game.state, plain.seat)
    after = scp.ensure_scp_state(played.game.state, played.seat)
    assert (after["credits"], after["ap"]) == (before["credits"] + 2, before["ap"] - 1)

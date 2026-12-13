"""The MTG puzzle file: every position builds, its expected action is legal, its avoided
actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"), plus the MTG brief's
proofs (docs/draft-door/wave-2/PUZ-mtg.md, "Proofs"). The checks are plain functions so
the planted-fault tests at the bottom can run them on broken copies.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import state_digest
from src.engine.combat import BlockDeclaration
from tests.ai.mtg.puzzle_setup import (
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
    resolve,
    seat_view,
    served_deck,
)

ROOT = Path(__file__).resolve().parents[3]
GAME = Path(__file__).parent.name
MIN_POSITIONS = 16  # PUZ-mtg.md "Target"; the schema's floor is 12.

# The play note's bot-blunder bullets (PUZ-mtg.md, "The play-note bullets").
BLUNDER_LINES = (247, 251, 254, 255, 257, 262, 266, 269)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include",
                *GAME_PATTERN_KEYS}

DOC = load_document()
POSITIONS = DOC["positions"]
IDS = [p["id"] for p in POSITIONS]
BY_ID = {p["id"]: p for p in POSITIONS}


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
        "other_hand": sorted(map(name, state.zones[f"hand_{other}"].objects)),
        "libraries": {s: list(map(name, state.zones[f"library_{pid}"].objects)) for s, pid in built.seats.items()},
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


def _xfail_if_after(position: dict) -> None:
    if position.get("after"):
        pytest.xfail(f"needs {', '.join(position['after'])}")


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


_WITH_EXPECT = [p for p in POSITIONS if "expect" in p]
_WITH_AVOID = [p for p in POSITIONS if "avoid" in p]


@pytest.mark.parametrize("position", _WITH_EXPECT, ids=[p["id"] for p in _WITH_EXPECT])
def test_expected_action_is_legal(position):
    built = build(position)
    try:
        check_expect_legal(position, built)
    except AssertionError:
        _xfail_if_after(position)
        raise


@pytest.mark.parametrize("position", _WITH_AVOID, ids=[p["id"] for p in _WITH_AVOID])
def test_avoided_actions_are_real(position):
    built = build(position)
    try:
        check_avoid_real(position, built)
    except AssertionError:
        _xfail_if_after(position)
        raise


def test_twins():
    check_twins(DOC)


# ---------------------------------------------------------------------------
# The MTG brief's proofs, on the engine path itself
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("position", _WITH_EXPECT, ids=[p["id"] for p in _WITH_EXPECT])
def test_expected_action_applies_through_the_engine(position):
    """``apply_now`` takes the expected action through ``_execute_action`` or combat's declaration."""
    built = build(position)
    found = [a for a in legal_now(built) if matches(a, position["expect"][0], built)]
    if not found:
        _xfail_if_after(position)
    apply_now(built, found[0])


_GUARDED = [p for p in POSITIONS if "guarded" in p]


@pytest.mark.parametrize("position", _GUARDED, ids=[p["id"] for p in _GUARDED])
def test_guarded_card_is_not_offered(position):
    """The engine's own list (``get_legal_actions``) offers no action of the avoided card."""
    built = build(position)
    for pattern in position["avoid"]:
        card = resolve(built, pattern["source"])
        offered = [la for la in built.game.priority_system.get_legal_actions(built.seat)
                   if card in (la.card_id, la.source_id)]
        assert offered == [], [la.description for la in offered]
        with pytest.raises(PuzzleError, match="not a legal action"):
            apply_now(built, {"kind": pattern["kind"], "source": card, "ability": None, "x": None, "targets": ()})


def test_sear_is_offered_with_nothing_to_target():
    """Why the Sear position has no ``guarded``: the engine still offers Sear on an empty board
    (Sear declares no ``target_requirements``; MTG-6 adds them)."""
    built = build(BY_ID["mtg-sear-needs-a-target"])
    sear = resolve(built, "Sear")
    assert [la.description for la in built.game.priority_system.get_legal_actions(built.seat)
            if la.card_id == sear] == ["Cast Sear"]


def test_check_blocks_accepts_the_regent_on_the_lynx():
    built = build(BY_ID["mtg-blocks-the-lynx-at-four-life"])
    regent, lynx = resolve(built, "regent"), resolve(built, "lynx")
    accepted, refused = built.game.combat_manager.check_blocks(built.seat, [BlockDeclaration(regent, lynx)])
    assert refused == [] and [(d.blocker_id, d.blocking_attacker_id) for d in accepted] == [(regent, lynx)]


def test_the_shockland_choice_is_pending_and_declining_taps_the_land():
    built = build(BY_ID["mtg-fountain-enters-tapped-at-seven-life"])
    state = built.game.state
    choice = state.pending_choice
    assert (choice.choice_type, choice.player, choice.options) == ("shockland", built.seat, [True, False])
    fountain = state.objects[resolve(built, "fountain")]
    assert not fountain.state.tapped
    apply_now(built, next(a for a in legal_now(built) if a["selected"] == [False]))
    assert fountain.state.tapped and state.players[built.seat].life == 7 and state.pending_choice is None


# ---------------------------------------------------------------------------
# Check 9: the checks bite (planted faults, on copies in memory)
# ---------------------------------------------------------------------------

def _entry_is(entry, ref: str) -> bool:
    if isinstance(entry, str):
        return entry == ref
    return ref in (entry.get("label"), entry.get("card"))


_WITH_SOURCE = [p for p in POSITIONS if any("source" in pat for pat in p.get("expect", []))]


@pytest.mark.parametrize("position", _WITH_SOURCE, ids=[p["id"] for p in _WITH_SOURCE])
def test_removing_the_expected_card_fails_check_6(position):
    for pattern in position["expect"]:
        broken = copy.deepcopy(position)
        player = broken["setup"]["players"][broken["seat"]]
        zone = next(z for z in ("hand", "battlefield") if any(_entry_is(e, pattern["source"]) for e in player.get(z) or []))
        kept = [e for e in player[zone] if not _entry_is(e, pattern["source"])]
        assert len(kept) == len(player[zone]) - 1, f"{position['id']}: {pattern['source']} is not one card"
        player[zone] = kept
        with pytest.raises((AssertionError, PuzzleError), match="matches no legal action|names no card|not legal"):
            check_expect_legal({**broken, "expect": [pattern]}, build(broken))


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
    deck_names = {cd.name for cd in served_deck(player["deck"])}
    other = next(key for key in ("mono_red_netdeck", "azorius_simulacrum_netdeck") if key != player["deck"])
    player["library"] = list(player.get("library") or []) + [sorted({cd.name for cd in served_deck(other)} - deck_names)[0]]
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_dropping_a_blunder_bullet_fails_check_3():
    broken = copy.deepcopy(DOC)
    broken["positions"] = [p for p in broken["positions"] if p["source"]["line"] != BLUNDER_LINES[0]]
    with pytest.raises(AssertionError, match=str(BLUNDER_LINES[0])):
        check_blunders_covered(broken)


async def test_a_prelude_builds_inside_an_event_loop():
    """A caller's async test can build a position whose prelude runs the engine's async handlers."""
    built = build(BY_ID["mtg-holds-no-more-lies"])
    assert [built.game.state.objects[o].name for o in built.game.state.zones["stack"].objects] == ["Sunspine Lynx"]

"""The Depths puzzle file: every position builds, its expected action is legal, its avoided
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
from src.engine.queries import get_power
from tests.ai.depths.puzzle_setup import (
    BANDS,
    DECISIONS,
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
)

ROOT = Path(__file__).resolve().parents[3]
GAME = Path(__file__).parent.name
MIN_POSITIONS = 12  # PUZ-dep.md "Target".

# The play note's bot-blunder bullets (PUZ-dep.md, "The play-note bullets"). Lines 182-185
# are sub-bullets of 181.
BLUNDER_LINES = (180, 181, 186)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include",
                "fire_from", "attack_targets", "sonar"}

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
        assert 0 < len(src["quote"].split()) <= 25, f"{pid}: quote has {len(src['quote'].split())} words"
        assert 0 < len(p["why"].split()) <= 30, f"{pid}: why has {len(p['why'].split())} words"
        for kind in ("expect", "avoid"):
            for pattern in p.get(kind, []):
                assert isinstance(pattern, dict) and pattern, pid
                assert set(pattern) <= PATTERN_KEYS, (pid, sorted(set(pattern) - PATTERN_KEYS))
                assert pattern.get("kind", KINDS[0]) in KINDS, pid
                assert pattern.get("placement", BANDS[0]) in BANDS, pid
                assert set(pattern.get("fire_from", {}).values()) <= set(BANDS), pid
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
    """What the deciding seat cannot see: the other hand and both libraries in order."""
    state = built.game.state
    names = lambda key: [state.objects[oid].name for oid in state.zones[key].objects]  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {"other_hand": sorted(names(f"hand_{other}")),
            "libraries": {s: names(f"library_{pid}") for s, pid in built.seats.items()}}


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
    assert built.game.state.active_player == built.seats[position["setup"]["active"]]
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


@pytest.mark.parametrize("position", WITH_EXPECT, ids=[p["id"] for p in WITH_EXPECT])
def test_expected_action_applies_on_the_real_game(position):
    """legal_now agrees with the engine: the first expected action applies without a refusal."""
    built = build(position)
    found = [a for a in legal_now(built) if matches(a, position["expect"][0], built)]
    if not found and position.get("after"):
        pytest.xfail(f"needs {', '.join(position['after'])}")
    if found[0]["kind"] == "end_turn":
        pytest.skip("end_turn runs the turn manager")
    apply_now(built, found[0])


# ---------------------------------------------------------------------------
# Check 9: the checks bite (planted faults, on copies in memory)
# ---------------------------------------------------------------------------

def _named(entry, ref: str) -> bool:
    return entry == ref or (isinstance(entry, dict) and ref in (entry.get("card"), entry.get("label")))


def _without_card(position: dict, ref: str) -> dict:
    """A copy of the position with the card that ``ref`` names taken out of the seat's hand or fleet."""
    broken = copy.deepcopy(position)
    spec = broken["setup"]["players"][broken["seat"]]
    for zone in ("hand", "fleet"):
        if any(_named(e, ref) for e in spec.get(zone, [])):
            spec[zone] = [e for e in spec[zone] if not _named(e, ref)]
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not in the seat's hand or fleet")


def _with_tapped(position: dict, ref: str) -> dict:
    """A copy of the position with the seat's fleet card that ``ref`` names tapped."""
    broken = copy.deepcopy(position)
    for entry in broken["setup"]["players"][broken["seat"]].get("fleet", []):
        if _named(entry, ref):
            entry["tapped"] = True
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not in the seat's fleet")


def _without_charges(position: dict, *pools: str) -> dict:
    broken = copy.deepcopy(position)
    for pool in pools:
        broken["setup"]["players"][broken["seat"]][pool] = 0
    return broken


def _plants() -> list[tuple[str, str, dict]]:
    """(position id, test id, broken copy): the seat loses what each expect pattern needs."""
    out = {}
    for p in WITH_EXPECT:
        for pattern in p["expect"]:
            if "source" in pattern:
                out[f"{p['id']}-no-{pattern['source']}"] = (p["id"], _without_card(p, pattern["source"]))
                # The card stays, but the engine refuses it: nothing left to pay with.
                out[f"{p['id']}-no-charges"] = (p["id"], _without_charges(p, "torpedo", "sonar"))
            elif pattern.get("attackers"):
                first = pattern["attackers"][0]
                out[f"{p['id']}-{first}-tapped"] = (p["id"], _with_tapped(p, first))
            elif pattern.get("blocks"):
                blocker = next(iter(pattern["blocks"]))
                out[f"{p['id']}-{blocker}-tapped"] = (p["id"], _with_tapped(p, blocker))
            elif pattern.get("sonar"):
                out[f"{p['id']}-no-sonar"] = (p["id"], _without_charges(p, "sonar"))
    return [(pid, name, broken) for name, (pid, broken) in out.items()]


PLANTS = _plants()


@pytest.mark.parametrize("broken", [b for _, _, b in PLANTS], ids=[i for _, i, _ in PLANTS])
def test_check_6_fails_without_the_expected_source(broken):
    with pytest.raises(AssertionError):
        check_expect_legal(broken, build(broken))


def test_every_expect_position_but_one_has_a_plant():
    # Detecting nothing stays legal whatever the seat loses, so that position has no plant.
    planted = {pid for pid, _, _ in PLANTS}
    assert [p["id"] for p in WITH_EXPECT if p["id"] not in planted] == ["depths-no-blocker-keep-the-sonar"]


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
    broken["not_positions"] = [e for e in broken["not_positions"] if e["line"] != 186]
    with pytest.raises(AssertionError, match="186"):
        check_blunders_covered(broken)


# Archive Submersible is an ABYS card that no served SUBS deck holds.
FOREIGN = "Archive Submersible"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_build_refuses_a_card_the_deck_does_not_hold(position):
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]].setdefault("hand", []).append(FOREIGN)
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_build_refuses_one_copy_too_many():
    # SUBS_carrier holds one Heavy Cruiser Escort, and the position already has it in play.
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "depths-shallow-attacker-picks-the-shallow-target"))
    position["setup"]["players"]["p2"]["hand"] = ["Heavy Cruiser Escort"]
    with pytest.raises(PuzzleError, match="every copy is already placed"):
        build(position)


def test_twin_check_fails_when_the_seat_can_see_the_difference():
    group = [copy.deepcopy(p) for p in POSITIONS if p.get("twin") == "depths-hull-over-power"]
    group[-1]["setup"]["players"]["p2"]["sonar"] = 2
    with pytest.raises(AssertionError, match="views differ"):
        check_twins({"positions": group})


def test_prelude_applies_through_the_engine():
    position = copy.deepcopy(next(p for p in POSITIONS if p["id"] == "depths-wall-blocks-the-small-attacker"))
    built = build(position)
    cub = built.game.state.objects[resolve(built, "cub")]
    assert (cub.state.tapped, cub.state.attacking, cub.state.detected) == (True, True, True)
    assert built.game.state.players[built.seat].sc == 1  # 2 Sonar, 1 spent detecting the cub
    position["setup"]["prelude"] = position["setup"]["prelude"][:1]
    position["decision"] = "respond"
    undetected = build(position)
    assert not undetected.game.state.objects[resolve(undetected, "cub")].state.detected
    assert undetected.game.state.players[undetected.seat].sc == 2


def test_loader_places_attachments_doctrines_and_attach_choices():
    """The fleet fields no position uses yet: a Crew attached to a Vessel, a Doctrine in
    play with its standing effect, and a Crew in hand offered for each of the seat's Vessels."""
    position = {
        "seat": "p1", "decision": "main",
        "setup": {"seed": 1, "turn": 9, "phase": "regroup", "active": "p1", "players": {
            "p1": {"deck": "SUBS_carrier", "torpedo": 1, "hand": ["Drone Pen Mate"],
                   "fleet": [{"card": "Escort Carrier", "label": "host",
                              "attached": [{"card": "Veteran Squadron Lead", "label": "lead"}]}]},
            "p2": {"deck": "SUBS_wolfpack",
                   "fleet": ["Wolfpack Doctrine", {"card": "Coastal Raider", "label": "raider"}]}}},
    }
    built = build(position)
    state = built.game.state
    host, lead, raider = (state.objects[resolve(built, ref)] for ref in ("host", "lead", "raider"))
    assert (lead.state.attached_to, host.state.attachments) == (host.id, [lead.id])
    assert get_power(raider, state) == 4  # Coastal Raider is 3/1; Wolfpack Doctrine gives +1/+0
    attaches = {a["targets"] for a in legal_now(built) if a["kind"] == "attach"}
    assert attaches == {(host.id,)}  # a Crew never attaches to a Flagship (DEP-10)
    fleet = seat_view(built)["players"]["p1"]["fleet"]
    assert [card["attached"] for card in fleet if card["name"] == "Escort Carrier"] == [["Veteran Squadron Lead"]]
    assert "Veteran Squadron Lead" not in [card["name"] for card in fleet]

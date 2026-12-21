"""The Finance puzzle file: every position builds, its expected action is legal, its avoided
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
from src.engine import finance
from src.engine.queries import get_power
from src.engine.types import ZoneType
from tests.ai.finance.puzzle_setup import (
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
MIN_POSITIONS = 14  # PUZ-fin.md, "Target".

# The play note's bot-blunder bullets (PUZ-fin.md, "The play-note bullets"). Lines 190 and
# 193 are headings of their sub-bullets.
BLUNDER_LINES = (191, 192, 194, 195, 196, 197, 198, 199, 200, 201)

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


def _by_id(pid: str) -> dict:
    return copy.deepcopy(next(p for p in POSITIONS if p["id"] == pid))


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
    apply_now(built, found[0])


# ---------------------------------------------------------------------------
# Check 9: the checks bite (planted faults, on copies in memory)
# ---------------------------------------------------------------------------

def _named(entry, ref: str) -> bool:
    return entry == ref or (isinstance(entry, dict) and ref in (entry.get("card"), entry.get("label")))


def _without_card(position: dict, ref: str) -> dict:
    """A copy of the position with the card that ``ref`` names taken out of the seat's hand."""
    broken = copy.deepcopy(position)
    spec = broken["setup"]["players"][broken["seat"]]
    if not any(_named(e, ref) for e in spec.get("hand", [])):
        raise AssertionError(f"{position['id']}: {ref!r} is not in the seat's hand")
    spec["hand"] = [e for e in spec["hand"] if not _named(e, ref)]
    return broken


def _with_tapped(position: dict, ref: str) -> dict:
    """A copy of the position with the seat's Trader that ``ref`` names tapped."""
    broken = copy.deepcopy(position)
    traders = broken["setup"]["players"][broken["seat"]]["traders"]
    for i, entry in enumerate(traders):
        if _named(entry, ref):
            traders[i] = {**({"card": entry} if isinstance(entry, str) else entry), "tapped": True}
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not among the seat's Traders")


def _without_liquidity(position: dict) -> dict:
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]]["liquidity"] = 0
    return broken


def _plants() -> list[tuple[str, str, dict]]:
    """(position id, test id, broken copy): the seat loses what each expect pattern needs."""
    out = {}
    for p in WITH_EXPECT:
        for pattern in p["expect"]:
            if "source" in pattern:
                out[f"{p['id']}-no-{pattern['source']}"] = (p["id"], _without_card(p, pattern["source"]))
                # The card stays, but the engine refuses it: nothing left to pay with.
                out[f"{p['id']}-no-liquidity"] = (p["id"], _without_liquidity(p))
            elif pattern.get("attackers"):
                first = pattern["attackers"][0]
                out[f"{p['id']}-{first}-tapped"] = (p["id"], _with_tapped(p, first))
            elif pattern.get("blocks"):
                for blocker in pattern["blocks"]:
                    out[f"{p['id']}-{blocker}-tapped"] = (p["id"], _with_tapped(p, blocker))
    return [(pid, name, broken) for name, (pid, broken) in out.items()]


PLANTS = _plants()


@pytest.mark.parametrize("broken", [b for _, _, b in PLANTS], ids=[i for _, i, _ in PLANTS])
def test_check_6_fails_without_the_expected_source(broken):
    with pytest.raises(AssertionError):
        check_expect_legal(broken, build(broken))


def test_every_expect_position_has_a_plant():
    planted = {pid for pid, _, _ in PLANTS}
    assert [p["id"] for p in WITH_EXPECT if p["id"] not in planted] == []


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
    broken["not_positions"] = [e for e in broken["not_positions"] if e["line"] != 200]
    with pytest.raises(AssertionError, match="200"):
        check_blunders_covered(broken)


# Flash Crash Event is a Finance card that no served deck holds.
FOREIGN = "Flash Crash Event"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_build_refuses_a_card_the_deck_does_not_hold(position):
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]].setdefault("hand", []).append(FOREIGN)
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_build_refuses_one_copy_too_many():
    # FINA_high_frequency holds one Direct Market Access, and the position already has it in hand.
    position = _by_id("finance-block-the-glass-cannon")
    position["setup"]["players"]["p1"]["traders"].append("Direct Market Access")
    with pytest.raises(PuzzleError, match="every copy is already placed"):
        build(position)


def test_twin_check_fails_when_the_seat_can_see_the_difference():
    group = [copy.deepcopy(p) for p in POSITIONS if p.get("twin") == "finance-leverage-clock"]
    group[-1]["setup"]["players"]["p1"]["capital"] = 6
    with pytest.raises(AssertionError, match="views differ"):
        check_twins({"positions": group})


# ---------------------------------------------------------------------------
# The loader on the engine
# ---------------------------------------------------------------------------

def test_prelude_applies_through_the_engine():
    """The glass cannon's prelude: Direct Market Access in play, Quote Stuffing Burst on the
    Algo through the human's target prompt, and the Algo attacking alone with Alpha Strike."""
    built = build(_by_id("finance-block-the-glass-cannon"))
    state = built.game.state
    algo = state.objects[resolve(built, "algo")]
    assert (get_power(algo, state), algo.state.attacking, algo.state.tapped) == (11, True, True)
    assert state.objects[resolve(built, "Direct Market Access")].zone == ZoneType.BATTLEFIELD
    assert state.objects[resolve(built, "qsb")].zone == ZoneType.GRAVEYARD
    assert state.players[built.seats["p1"]].mana_crystals_available == 0
    assert state.pending_choice is None
    assert built.game.turn_manager.fin_turn_state.attackers_declared == [algo.id]


def test_a_target_choice_gives_one_play_per_target():
    built = build(_by_id("finance-hold-quote-stuffing-burst"))
    plays = [a for a in legal_now(built) if a["kind"] == "play_card"]
    assert [(a["source"], a["targets"]) for a in plays] == [(resolve(built, "qsb"), (resolve(built, "spoof"),))]


def test_apply_now_refuses_an_illegal_block():
    built = build(_by_id("finance-block-the-glass-cannon"))
    bogus = {**legal_now(built)[-1], "blocks": {resolve(built, "clerk"): resolve(built, "clerk")}}
    with pytest.raises(PuzzleError, match="not legal"):
        apply_now(built, bogus)


def test_loader_places_the_desk_the_dark_pool_a_structure_and_attachments():
    """The setup fields no position uses yet: a Derivative on the Desk and one on a Trader, a
    Structure in play, a staged Dark Pool Order, a graveyard and a listed library top."""
    position = {
        "seat": "p1", "decision": "main",
        "setup": {"seed": 1, "turn": 7, "phase": "settlement", "active": "p1", "players": {
            "p1": {"deck": "FINA_derivatives", "library": ["Gamma Hedge"], "graveyard": ["Vega Spike"],
                   "deriv_desk": [{"card": "Protective Put", "label": "put"}],
                   "traders": [{"card": "Options Desk Intern", "label": "intern",
                                "derivatives": [{"card": "Theta Decay Collar", "label": "collar"}]},
                               "Derivatives Desk Console"]},
            "p2": {"deck": "FINA_dark_arbitrage", "dark_pool": {"card": "Block Trade Sweep", "label": "sweep"}}}},
    }
    built = build(position)
    state = built.game.state
    p1, p2 = built.seats["p1"], built.seats["p2"]
    intern, collar, put, sweep = (resolve(built, ref) for ref in ("intern", "collar", "put", "sweep"))
    assert (state.objects[collar].state.attached_to, state.objects[intern].state.attachments) == (intern, [collar])
    assert finance.get_deriv_desk(state, p1) == [put]
    assert finance.get_structure_count(state, p1) == 1
    assert finance.get_dark_pool(state) == sweep
    assert state.objects[sweep].zone == ZoneType.EXILE and sweep not in state.zones["exile"].objects
    assert state.objects[state.zones[f"library_{p1}"].objects[0]].name == "Gamma Hedge"
    assert [state.objects[o].name for o in state.zones[f"graveyard_{p1}"].objects] == ["Vega Spike"]
    assert len(state.zones[f"library_{p2}"].objects) == 39
    view = seat_view(built)
    assert view["dark_pool"] == {"seat": "p2", "card": None}
    assert view["players"]["p1"]["deriv_desk"] == ["Protective Put"]
    assert [t["derivatives"] for t in view["players"]["p1"]["traders"] if t["name"] == "Options Desk Intern"] == [
        ["Theta Decay Collar"]]


def test_build_refuses_a_seat_on_the_wrong_turn():
    position = _by_id("finance-spend-the-first-liquidity")
    position["setup"]["turn"] = 3
    with pytest.raises(PuzzleError, match="odd turns"):
        build(position)

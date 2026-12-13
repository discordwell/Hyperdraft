"""The Yu-Gi-Oh! puzzle file: every position builds, its expected action is legal,
its avoided actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"), for
docs/draft-door/wave-2/PUZ-ygo.md. The checks are plain functions, so the
planted-fault tests at the bottom run them on broken copies. The tests in the
middle apply a position's actions on the engine and show that the position
means what its ``why`` says.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import fork, state_digest
from tests.ai.yugioh.puzzle_setup import (
    DECISIONS,
    GAME_PATTERN_KEYS,
    KINDS,
    SEATS,
    Built,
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
MIN_POSITIONS = 14  # PUZ-ygo.md "Target"; the schema's floor is 12.

# The play note's bot-blunder bullets (PUZ-ygo.md, "The play-note bullets").
BLUNDER_LINES = (255, 258, 261, 263, 265, 267, 271, 273)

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


def _references(pattern: dict) -> list[str]:
    refs = []
    for key, want in pattern.items():
        if key == "source":
            refs.append(want)
        elif key in ("targets", "targets_include", "attackers", "attackers_include", "attackers_exclude",
                     "tributes"):
            refs.extend(want)
        elif key in ("blocks", "blocks_include"):
            refs.extend([*want, *want.values()])
    return refs


def _matching(built: Built, pattern: dict) -> list[dict]:
    """The legal actions the pattern matches; every reference in it must name a card of the setup."""
    try:
        for ref in _references(pattern):
            resolve(built, ref)
        return [a for a in legal_now(built) if matches(a, pattern, built)]
    except PuzzleError as e:
        raise AssertionError(f"pattern {pattern}: {e}") from e


def check_expect_legal(position: dict, built: Built) -> list[str]:
    """Check 6: every expect pattern matches a legal action. Returns what waits for later units."""
    waits = []
    for pattern in position.get("expect", []):
        if not _matching(built, pattern):
            assert position.get("after"), f"{position['id']}: {pattern} matches no legal action"
            waits.append(f"{pattern} needs {', '.join(position['after'])}")
    return waits


def check_avoid_real(position: dict, built: Built) -> None:
    """Check 7: avoided actions are legal (or none is, when guarded), and some legal action is avoided by none."""
    avoid = position.get("avoid", [])
    for pattern in avoid:
        found = _matching(built, pattern)
        if "guarded" in position:
            assert not found, f"{position['id']}: guarded, yet {pattern} is legal"
        else:
            assert found, f"{position['id']}: {pattern} matches no legal action"
    assert any(not any(matches(a, p, built) for p in avoid) for a in legal_now(built)), (
        f"{position['id']}: every legal action is avoided")


def _hidden(built: Built) -> dict:
    """What the deciding seat cannot see: the other hand, both libraries in order, the other
    seat's face-down monsters and set Spells and Traps."""
    state = built.game.state
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects if o]  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    set_cards = [state.objects[o].name if o and state.objects[o].state.face_down else None
                 for key in (f"monster_zone_{other}", f"spell_trap_zone_{other}") for o in state.zones[key].objects]
    return {"other_hand": sorted(names(f"hand_{other}")),
            "libraries": {seat: names(f"library_{pid}") for seat, pid in built.seats.items()},
            "set_cards": set_cards}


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
    if position["decision"] == "main":
        assert built.game.state.active_player == built.seat
        assert legal_now(built), f"{position['id']}: the seat has no legal action"
    else:
        assert built.game.state.active_player != built.seat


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
    check_avoid_real(position, build(position))


def test_twins():
    assert any("twin" in p for p in POSITIONS), "no twin group to check"
    check_twins(DOC)


# --- The positions on the engine: each action applied on a fork with apply_now ---------

def _position(pid: str) -> dict:
    return next(p for p in POSITIONS if p["id"] == pid)


def _trial(built: Built) -> Built:
    return Built(game=fork(built.game), seats=built.seats, labels=built.labels, seat=built.seat,
                 decision=built.decision, names=built.names)


def _apply(built: Built, pattern: dict) -> None:
    [action] = [a for a in legal_now(built) if matches(a, pattern, built)]
    apply_now(built, action)


def _lp(built: Built, seat: str) -> int:
    return built.game.state.players[built.seats[seat]].lp


def _monsters(built: Built, seat: str) -> list[str]:
    state = built.game.state
    return [state.objects[o].name for o in state.zones[f"monster_zone_{built.seats[seat]}"].objects if o]


def test_raigeki_first_then_both_lusters_take_all_their_lp():
    built = _trial(build(_position("yugioh-raigeki-before-attacking")))
    _apply(built, {"kind": "activate_spell", "source": "Raigeki"})
    assert _monsters(built, "p2") == []
    _apply(built, {"kind": "enter_battle"})
    _apply(built, {"kind": "declare_attack", "source": "luster-a", "targets": ["@p2"]})
    _apply(built, {"kind": "declare_attack", "source": "luster-b", "targets": ["@p2"]})
    assert _lp(built, "p2") == 0


def test_attacking_first_deals_800():
    built = _trial(build(_position("yugioh-raigeki-before-attacking")))
    _apply(built, {"kind": "enter_battle"})
    _apply(built, {"kind": "declare_attack", "source": "luster-a", "targets": ["Tribe-Infecting Virus"]})
    _apply(built, {"kind": "declare_attack", "source": "luster-b", "targets": ["Mystic Tomato"]})
    assert _lp(built, "p2") == 3800 - 300 - 500


def test_dark_hole_takes_the_bots_own_luster_dragon():
    built = _trial(build(_position("yugioh-dark-hole-into-own-luster")))
    _apply(built, {"kind": "activate_spell", "source": "Dark Hole"})
    assert _monsters(built, "p1") == [] and _monsters(built, "p2") == []


@pytest.mark.parametrize("trap", ["bottomless", "mirror"])
def test_the_traps_at_a_face_down_monster_hit_nothing(trap):
    built = _trial(build(_position("yugioh-traps-at-a-face-down-monster")))
    _apply(built, {"kind": "activate_trap", "source": trap})
    assert _monsters(built, "p1") == ["Mystic Tomato"]
    assert built.game.state.objects[built.labels[trap]].zone.name == "GRAVEYARD"


def test_solemn_judgment_with_nothing_to_negate_only_costs_half_the_lp():
    built = _trial(build(_position("yugioh-solemn-judgment-with-nothing-to-negate")))
    _apply(built, {"kind": "activate_trap", "source": "solemn", "targets": []})
    assert _lp(built, "p2") == 3850
    assert _monsters(built, "p1") == ["Tribe-Infecting Virus"]


def test_ring_of_destruction_on_luster_takes_their_last_lp():
    position = _position("yugioh-ring-of-destruction-as-the-finisher")
    built = _trial(build(position))
    _apply(built, position["expect"][0])
    assert (_lp(built, "p1"), _lp(built, "p2")) == (0, 1100)


def test_zaborg_destroys_their_best_monster():
    position = _position("yugioh-tribute-zaborg-onto-their-best")
    built = _trial(build(position))
    _apply(built, position["expect"][0])
    assert _monsters(built, "p1") == ["Zaborg the Thunder Monarch"]
    assert _monsters(built, "p2") == ["Masked Dragon"]


def test_the_respond_prelude_resolves_the_attack_today():
    """No response window before YGO-8: the declared attack resolves while the prelude applies it."""
    built = build(_position("yugioh-mirror-force-on-their-attack"))
    assert _lp(built, "p2") == 4000 - 1900
    assert legal_now(built) == []
    with pytest.raises(PuzzleError):
        apply_now(built, {"kind": "activate_trap", "source": built.labels["mirror"], "targets": (), "modes": (),
                          "placement": None, "x": None, "attackers": frozenset(), "blocks": {},
                          "tributes": frozenset()})


def test_an_unlisted_action_is_refused():
    built = build(_position("yugioh-set-the-virus-under-luster-dragon"))
    with pytest.raises(PuzzleError):
        apply_now(built, {"kind": "enter_battle", "source": None, "targets": (), "modes": (), "placement": None,
                          "x": None, "attackers": frozenset(), "blocks": {}, "tributes": frozenset()})


def test_a_trap_set_this_turn_is_not_listed():
    position = copy.deepcopy(_position("yugioh-magic-cylinder-on-own-turn"))
    position["setup"]["players"]["p2"]["spells_traps"][0]["turns_set"] = 0
    built = build(position)
    assert not [a for a in legal_now(built) if a["kind"] == "activate_trap"]


# --- Check 9: the checks bite -------------------------------------------------------

SEAT_ZONES = ("hand", "monsters", "spells_traps")


def _source_entry(position: dict, ref: str) -> tuple[str, int] | None:
    """(zone, index) of the seat's hand, monster or Spell & Trap entry that ``ref`` names, by label or card."""
    spec = position["setup"]["players"][position["seat"]]
    found = []
    for zone in SEAT_ZONES:
        for i, entry in enumerate(spec.get(zone) or []):
            if entry is None:
                continue
            card, label = (entry, None) if isinstance(entry, str) else (entry["card"], entry.get("label"))
            if ref in (label, card):
                found.append((zone, i))
    return found[0] if len(found) == 1 else None


def _fails_check_6(position: dict) -> bool:
    """Check 6 does not pass: it asserts, or (for a position with ``after``) it would xfail."""
    try:
        return bool(check_expect_legal(position, build(position)))
    except AssertionError:
        return True


def test_removing_the_expected_source_card_fails_check_6():
    """The source card goes to the seat's graveyard, label kept, so the pattern still resolves.
    Every expect pattern of a position whose check 6 passes today has its source in the seat's zones."""
    bitten = patterns = 0
    for position in _WITH_EXPECT:
        if _fails_check_6(position):  # waits for a later unit today; nothing to bite
            continue
        for pattern in position["expect"]:
            patterns += 1
            where = _source_entry(position, pattern.get("source", ""))
            if where is None:
                continue
            broken = copy.deepcopy(position)
            zone, index = where
            spec = broken["setup"]["players"][position["seat"]]
            entry = spec[zone][index]
            if zone == "hand":
                spec[zone].pop(index)
            else:
                spec[zone][index] = None
            entry = {"card": entry} if isinstance(entry, str) else {k: entry[k] for k in ("card", "label") if k in entry}
            spec["graveyard"] = list(spec.get("graveyard") or []) + [entry]
            assert _fails_check_6(broken), f"{position['id']}: {pattern} still legal with its source discarded"
            bitten += 1
    assert bitten == patterns >= 10, f"{bitten} of {patterns} expect patterns had a source card to remove"


def test_a_pattern_naming_no_card_of_the_setup_fails_check_6():
    position = copy.deepcopy(_position("yugioh-raigeki-before-attacking"))
    position["expect"] = [{"kind": "activate_spell", "source": "Dark Hole"}]
    with pytest.raises(AssertionError, match="names 0 cards"):
        check_expect_legal(position, build(position))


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
    broken["source"]["line"] = 7  # a line of the play note before its blunder section
    broken["source"]["quote"] = " ".join((ROOT / DOC["notes"]["play"]).read_text().splitlines()[6].split()[1:4])
    with pytest.raises(AssertionError):
        check_citation(broken)


def test_duplicating_an_id_fails_check_1():
    broken = copy.deepcopy(DOC)
    broken["positions"].append(copy.deepcopy(broken["positions"][0]))
    with pytest.raises(AssertionError):
        check_shape(broken)


def test_dropping_a_blunder_reason_fails_check_3():
    broken = copy.deepcopy(DOC)
    broken["not_positions"] = []
    with pytest.raises(AssertionError):
        check_blunders_covered(broken)


def test_an_avoid_pattern_matching_nothing_fails_check_7():
    position = copy.deepcopy(_position("yugioh-hold-raigeki-for-one-small-monster"))
    position["avoid"] = [{"kind": "activate_spell", "source": "Raigeki", "targets": ["Stealth Bird"]}]
    with pytest.raises(AssertionError):
        check_avoid_real(position, build(position))


@pytest.mark.parametrize("zone,cards", [
    ("hand", ["Blue-Eyes White Dragon"]),                                   # goat_control holds none
    ("hand", ["Mystic Tomato", "Mystic Tomato", "Mystic Tomato", "Mystic Tomato"]),  # it holds 3
    ("graveyard", ["Zaborg the Thunder Monarch"]),                          # a Monarch card
])
def test_a_card_the_deck_does_not_hold_makes_build_raise(zone, cards):
    position = copy.deepcopy(_position("yugioh-set-the-virus-under-luster-dragon"))
    spec = position["setup"]["players"]["p1"]
    spec[zone] = list(spec.get(zone) or []) + cards
    with pytest.raises(PuzzleError, match="deck"):
        build(position)


def test_twins_that_differ_in_view_fail_check_8():
    broken = copy.deepcopy(DOC)
    twin = [p for p in broken["positions"] if p.get("twin")]
    twin[1]["setup"]["players"]["p2"]["lp"] = 2900
    with pytest.raises(AssertionError):
        check_twins(broken)

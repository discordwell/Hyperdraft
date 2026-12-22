"""The Minecraft puzzle file: every position builds, its expected action is legal, its avoided
actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"). The checks are plain
functions so the planted-fault tests can run them on broken copies. The last section plays
each position's claim out on the engine, so a position's `why` is what the rules do.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import state_digest
from src.engine import minecraft as mc
from src.engine.types import ZoneType
from tests.ai.minecraft.puzzle_setup import (
    DECISIONS,
    GAME_KEYS,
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
MIN_POSITIONS = 14  # PUZ-mc.md, "Target".

# The play note's bot-blunder bullets (PUZ-mc.md, "The play-note bullets").
BLUNDER_LINES = (125, 126, 127, 128, 129, 130, 131, 132, 133)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include",
                *GAME_KEYS}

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
    """legal_now agrees with the engine: each expected action applies without a refusal."""
    for pattern in position["expect"]:
        built = build(position)
        found = [a for a in legal_now(built) if matches(a, pattern, built)]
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
    """A copy of the position with the seat's mob that ``ref`` names tapped."""
    broken = copy.deepcopy(position)
    mobs = broken["setup"]["players"][broken["seat"]]["mobs"]
    for i, entry in enumerate(mobs):
        if _named(entry, ref):
            mobs[i] = {**({"card": entry} if isinstance(entry, str) else entry), "tapped": True}
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not among the seat's mobs")


def _with_avatar_spent(position: dict) -> dict:
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]]["avatar_action_used"] = True
    return broken


def _without_materials(position: dict) -> dict:
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]]["materials"] = {}
    return broken


def _plants() -> list[tuple[str, str, dict]]:
    """(position id, test id, broken copy): the seat loses what each expect pattern needs."""
    out = {}
    for p in WITH_EXPECT:
        for pattern in p["expect"]:
            if "source" in pattern:
                out[f"{p['id']}-no-{pattern['source']}"] = (p["id"], _without_card(p, pattern["source"]))
                # The card stays, but the engine refuses it: nothing left to pay with.
                out[f"{p['id']}-no-materials"] = (p["id"], _without_materials(p))
            elif pattern.get("kind") == "play_card":
                out[f"{p['id']}-no-materials"] = (p["id"], _without_materials(p))
            elif pattern.get("kind") == "avatar_action":
                out[f"{p['id']}-avatar-spent"] = (p["id"], _with_avatar_spent(p))
            elif pattern.get("attackers"):
                first = pattern["attackers"][0]
                out[f"{p['id']}-{first}-tapped"] = (p["id"], _with_tapped(p, first))
    return [(pid, name, broken) for name, (pid, broken) in out.items()]


PLANTS = _plants()


@pytest.mark.parametrize("broken", [b for _, _, b in PLANTS], ids=[i for _, i, _ in PLANTS])
def test_check_6_fails_without_what_the_expected_action_needs(broken):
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
    broken["not_positions"] = [e for e in broken["not_positions"] if e["line"] != 132]
    with pytest.raises(AssertionError, match="132"):
        check_blunders_covered(broken)


# Ghast is a Minecraft card that no served deck holds.
FOREIGN = "Ghast"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_build_refuses_a_card_the_deck_does_not_hold(position):
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]].setdefault("hand", []).append(FOREIGN)
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_build_refuses_one_copy_too_many():
    # The raider deck holds two Diamond Swords: one is equipped, so two more in hand is one too many.
    position = _by_id("minecraft-keep-the-diamond-sword")
    position["setup"]["players"]["p2"]["hand"] += ["Diamond Sword", "Diamond Sword"]
    with pytest.raises(PuzzleError, match="every copy is already placed"):
        build(position)


def test_twin_check_fails_when_the_seat_can_see_the_difference():
    group = [copy.deepcopy(p) for p in POSITIONS if p.get("twin") == "minecraft-no-face-hidden-hand"]
    group[-1]["setup"]["players"]["p1"]["life"] = 5
    with pytest.raises(AssertionError, match="views differ"):
        check_twins({"positions": group})


# ---------------------------------------------------------------------------
# The loader on the engine
# ---------------------------------------------------------------------------

def test_row_two_is_the_front():
    """The comment at the top of puzzles.yaml: a column attack hits row 2 first, then row 1, then row 0."""
    built = build(_by_id("minecraft-no-face-while-bed-stands"))
    state, p1 = built.game.state, built.seats["p1"]
    front = [state.objects[mc.column_target(state, p1, 1)].name]
    for row in (2, 1):
        state.minecraft_grid[p1][row][1] = None
        front.append(state.objects[mc.column_target(state, p1, 1)].name)
    assert front == ["Cobblestone Wall", "Iron Door", "Bed"]


def test_build_refuses_a_day_that_does_not_fit_the_turn():
    position = _by_id("minecraft-play-a-card-on-turn-two")
    position["setup"]["day"] = "night"
    with pytest.raises(PuzzleError, match="turn 2 is day"):
        build(position)


def test_prelude_declares_the_attack_the_block_answers():
    built = build(_by_id("minecraft-no-chump-while-bed-stands"))
    combat = built.game.state.minecraft_combat
    assert combat["phase"] == "declare_blockers" and combat["defending_player"] == built.seats["p2"]
    assert combat["attackers"] == [{"attacker_id": resolve(built, "Enderman"), "target_id": built.seats["p2"],
                                    "target_column": 0}]


def test_an_avatar_attack_names_what_its_column_hits():
    built = build(_by_id("minecraft-no-face-while-bed-stands"))
    attacks = {a["target_column"]: a["targets"] for a in legal_now(built) if a["avatar"] == "attack"}
    wall = resolve(built, "Cobblestone Wall")
    assert attacks == {0: ("@p1",), 1: (wall,), 2: ("@p1",)}


def test_apply_now_refuses_an_action_that_is_not_legal():
    built = build(_by_id("minecraft-keep-the-diamond-sword"))
    creeper = resolve(built, "Creeper")  # S2, with no stone
    with pytest.raises(PuzzleError, match="not legal"):
        apply_now(built, {**legal_now(built)[0], "source": creeper})


# ---------------------------------------------------------------------------
# Each position's claim, played out on the engine
# ---------------------------------------------------------------------------

def _first(built, pattern: dict) -> dict:
    return next(a for a in legal_now(built) if matches(a, pattern, built))


def _player(built, seat: str):
    return built.game.state.players[built.seats[seat]]


def _board(built, seat: str) -> list[str]:
    state, pid = built.game.state, built.seats[seat]
    return sorted(state.objects[o].name for o in state.zones["battlefield"].objects
                  if state.objects[o].controller == pid)


def _next_turn(built, seat: str) -> None:
    """Hand the turn to ``seat`` as MinecraftTurnManager.run_turn starts one, without its draw."""
    state = built.game.state
    pid = built.seats[seat]
    state.active_player = built.game.turn_manager.turn_state.active_player_id = pid
    state.turn_number += 1
    mc.reset_for_turn(state, pid)
    mc.maybe_flip_day_night(state, pid)


def test_a_face_hit_while_a_bed_stands_respawns_the_avatar():
    built = build(_by_id("minecraft-no-face-while-bed-stands"))
    apply_now(built, _first(built, {"kind": "avatar_action", "avatar": "attack", "targets": ["@p1"]}))
    assert (_player(built, "p1").life, _player(built, "p1").has_lost) == (20, False)


def test_one_declaration_kills_the_bed_and_the_avatar_but_a_face_hit_alone_respawns():
    position = _by_id("minecraft-bed-and-face-in-one-declaration")
    for pattern in position["expect"]:
        built = build(position)
        apply_now(built, _first(built, pattern))
        mc.declare_blockers(built.game, built.seats["p1"], [])
        assert _player(built, "p1").has_lost, pattern
    for pattern in position["avoid"]:
        built = build(position)
        apply_now(built, _first(built, pattern))
        mc.declare_blockers(built.game, built.seats["p1"], [])
        assert (_player(built, "p1").life, _player(built, "p1").has_lost) == (20, False), pattern


def test_the_spider_climbs_the_wall_and_kills_the_bed():
    built = build(_by_id("minecraft-spider-climbs-to-the-bed"))
    apply_now(built, _first(built, {"kind": "declare_attackers", "attackers": ["Spider"], "columns": {"Spider": 1}}))
    mc.declare_blockers(built.game, built.seats["p1"], [])
    assert not mc.has_bed(built.game.state, built.seats["p1"])
    assert "Cobblestone Wall" in _board(built, "p1")


def test_the_crusader_over_the_blocks_wins_on_oil():
    built = build(_by_id("minecraft-infect-flyer-over-the-blocks"))
    apply_now(built, _first(built, {"kind": "declare_attackers", "attackers": ["Phyrexian Crusader"],
                                    "columns": {"Phyrexian Crusader": 1}}))
    mc.declare_blockers(built.game, built.seats["p1"], [])
    p1 = _player(built, "p1")
    assert (p1.mc_oil_counters, p1.has_lost, mc.has_bed(built.game.state, p1.id)) == (5, True, True)


def test_the_golem_burn_with_a_bed_standing_respawns_the_avatar():
    built = build(_by_id("minecraft-hold-the-golem-burn"))
    apply_now(built, _first(built, {"kind": "play_card", "source": "Iron Golem"}))
    assert (_player(built, "p1").life, _player(built, "p1").has_lost) == (20, False)


def test_the_weak_swing_cannot_kill_the_bed_and_both_die_to_blocks():
    built = build(_by_id("minecraft-no-weak-swing-at-a-guarded-bed"))
    state = built.game.state
    power = sum(mc._mob_attack_power(state.objects[resolve(built, r)], state) for r in ("llama", "armadillo"))
    bed = state.objects[resolve(built, "Bed")]
    assert power < bed.characteristics.toughness
    apply_now(built, _first(built, _by_id("minecraft-no-weak-swing-at-a-guarded-bed")["avoid"][0]))
    attackers = [a["attacker_id"] for a in state.minecraft_combat["attackers"]]
    blockers = [resolve(built, "Enderman"), resolve(built, "Ravager")]
    mc.declare_blockers(built.game, built.seats["p1"],
                        [{"attacker_id": a, "blocker_id": b} for a, b in zip(attackers, blockers)])
    assert _board(built, "p2") == []


def test_the_answer_to_the_crusader_can_block_it():
    built = build(_by_id("minecraft-answer-the-infect-flyer"))
    apply_now(built, _first(built, {"kind": "play_card", "source": "Dragon Herald"}))
    state = built.game.state
    herald, crusader = (state.objects[resolve(built, r)] for r in ("Dragon Herald", "Phyrexian Crusader"))
    assert herald in mc.legal_blockers(state, built.seats["p2"]) and mc.can_block(herald, crusader)


def test_the_chump_saves_two_life_and_loses_the_worker():
    position = _by_id("minecraft-no-chump-while-bed-stands")
    results = {}
    for chump in (True, False):
        built = build(position)
        apply_now(built, next(a for a in legal_now(built) if bool(a["blocks"]) == chump))
        results[chump] = (_player(built, "p2").life, "Steve's Helper" in _board(built, "p2"))
    assert results == {True: (17, False), False: (15, True)}


def test_sending_every_mob_loses_to_their_next_attack_and_keeping_them_home_does_not():
    position = _by_id("minecraft-keep-blockers-home")
    their = {"Spider": 1, "Ravager": 0, "Zombie": 2}
    for all_in in (True, False):
        built = build(position)
        if all_in:
            apply_now(built, _first(built, position["avoid"][0]))
            mc.declare_blockers(built.game, built.seats["p1"], [])
        _next_turn(built, "p1")
        attacks = [{"attacker_id": resolve(built, name), "target_column": col} for name, col in their.items()]
        ok, _, _ = mc.declare_attackers(built.game, built.seats["p1"], attacks, auto_block=True)
        assert ok
        assert _player(built, "p2").has_lost == all_in


def test_the_sweeper_kills_three_of_ours_and_one_of_theirs():
    built = build(_by_id("minecraft-no-sweeper-into-own-board"))
    before = {seat: _board(built, seat) for seat in SEATS}
    apply_now(built, _first(built, {"kind": "play_card", "source": "Sickening Dreams", "targets": []}))
    lost = {seat: len(before[seat]) - len(_board(built, seat)) for seat in SEATS}
    assert lost == {"p1": 1, "p2": 3}


def test_the_furnace_costs_one_stone_on_day():
    built = build(_by_id("minecraft-build-on-the-day-discount"))
    apply_now(built, _first(built, {"kind": "play_card", "source": "furnace"}))
    assert _player(built, "p2").mc_materials["stone"] == 0


def test_research_leaves_us_the_shorter_library():
    built = build(_by_id("minecraft-stop-drawing-near-deck-out"))
    state = built.game.state
    library = lambda seat: len(state.zones[f"library_{built.seats[seat]}"].objects)  # noqa: E731
    assert (library("p1"), library("p2")) == (4, 4)
    apply_now(built, _first(built, {"kind": "play_card", "source": "research", "targets": []}))
    assert (library("p1"), library("p2")) == (4, 1)


def test_without_a_bed_their_board_kills_us_next_turn():
    position = _by_id("minecraft-play-the-bed")
    their = {"Zombie": 1, "Spider": 1, "Creeper": 1}  # columns 0 and 2 hold our structures
    for bed in (False, True):
        built = build(position)
        if bed:
            apply_now(built, _first(built, {"kind": "play_card", "source": "our-bed", "placement": "cell:1,0"}))
        _next_turn(built, "p1")
        attacks = [{"attacker_id": resolve(built, name), "target_column": col} for name, col in their.items()]
        mc.declare_attackers(built.game, built.seats["p1"], attacks, auto_block=True)
        assert _player(built, "p2").has_lost != bed


def test_a_bed_in_the_back_of_the_trap_column_is_not_the_frontmost():
    built = build(_by_id("minecraft-bed-behind-a-block"))
    apply_now(built, _first(built, {"kind": "play_card", "source": "Bed", "placement": "cell:1,1"}))
    state = built.game.state
    assert state.objects[mc.column_target(state, built.seats["p2"], 1)].name == "TNT Trap"
    assert state.objects[resolve(built, "Bed")].zone == ZoneType.BATTLEFIELD

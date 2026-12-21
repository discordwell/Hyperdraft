"""The Clankers puzzle file: every position builds, its expected action is legal, its avoided
actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"). The checks are plain
functions so the planted-fault tests can run them on broken copies. The tests at the bottom
play the combat positions on through the engine's own combat and turn loop, to show each
`why` holds on the board it names.
"""
from __future__ import annotations

import copy
import math
import re
from pathlib import Path

import pytest

from src.ai.core.fork import state_digest
from src.engine import clankers
from tests.ai.clankers.puzzle_setup import (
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
MIN_POSITIONS = 12  # PUZ-clk.md, "Target".

# The play note's bot-blunder bullets (PUZ-clk.md, "The play-note bullets"). Lines 138-141
# are sub-bullets of 137.
BLUNDER_LINES = (136, 137, 142, 143)

PLAY_SECTION = "## What the bot did that a person would find stupid or unfair"
POSITION_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup",
                 "expect", "avoid", "after", "guarded", "twin", "tags"}
REQUIRED_KEYS = {"id", "class", "source", "seat", "decision", "why", "setup"}
PATTERN_KEYS = {"kind", "source", "targets", "targets_include", "modes", "placement", "x",
                "attackers", "attackers_include", "attackers_exclude", "blocks", "blocks_include",
                "host", "ability", "refill"}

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
    """A copy of the position with the card that ``ref`` names taken out of the seat's hand or floor."""
    broken = copy.deepcopy(position)
    spec = broken["setup"]["players"][broken["seat"]]
    for zone in ("hand", "floor"):
        if any(_named(e, ref) for e in spec.get(zone, [])):
            spec[zone] = [e for e in spec[zone] if not _named(e, ref)]
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not in the seat's hand or floor")


def _with_tapped(position: dict, ref: str) -> dict:
    """A copy of the position with the seat's floor unit that ``ref`` names tapped."""
    broken = copy.deepcopy(position)
    floor = broken["setup"]["players"][broken["seat"]]["floor"]
    for i, entry in enumerate(floor):
        if _named(entry, ref):
            floor[i] = {**({"card": entry} if isinstance(entry, str) else entry), "tapped": True}
            return broken
    raise AssertionError(f"{position['id']}: {ref!r} is not on the seat's floor")


def _without_compute(position: dict) -> dict:
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]]["compute"] = 0
    return broken


def _plants() -> list[tuple[str, str, dict]]:
    """(position id, test id, broken copy): the seat loses what each expect pattern needs."""
    out = {}
    for p in WITH_EXPECT:
        for pattern in p["expect"]:
            if "source" in pattern:
                out[f"{p['id']}-no-{pattern['source']}"] = (p["id"], _without_card(p, pattern["source"]))
                # The card stays, but the engine refuses it: no compute to pay with.
                out[f"{p['id']}-no-compute"] = (p["id"], _without_compute(p))
            elif pattern.get("attackers"):
                first = pattern["attackers"][0]
                out[f"{p['id']}-{first}-tapped"] = (p["id"], _with_tapped(p, first))
            elif pattern.get("attackers_exclude"):
                held = pattern["attackers_exclude"][0]
                out[f"{p['id']}-no-{held}"] = (p["id"], _without_card(p, held))
            elif pattern.get("blocks"):
                for blocker in pattern["blocks"]:
                    out[f"{p['id']}-{blocker}-tapped"] = (p["id"], _with_tapped(p, blocker))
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
    broken["not_positions"] = [e for e in broken["not_positions"] if e["line"] != 142]
    with pytest.raises(AssertionError, match="142"):
        check_blunders_covered(broken)


def test_check_7_fails_when_the_avoided_action_is_refused():
    # Big Swing stays in hand, but with no compute the engine refuses it.
    broken = _without_compute(_by_id("clankers-no-targetless-transient"))
    with pytest.raises(AssertionError, match="matches no legal action"):
        check_avoid_real(broken, build(broken))


# Standard Issue Blaster is a CLAN card that no starter deck holds.
FOREIGN = "Standard Issue Blaster"


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_build_refuses_a_card_the_deck_does_not_hold(position):
    broken = copy.deepcopy(position)
    broken["setup"]["players"][broken["seat"]].setdefault("hand", []).append(FOREIGN)
    with pytest.raises(PuzzleError, match="is not in"):
        build(broken)


def test_build_refuses_one_copy_too_many():
    # CLAN_forge holds two Bolt-Driver Mk-II; the position already has one in hand.
    position = _by_id("clankers-bolt-driver-for-lethal")
    position["setup"]["players"]["p1"]["hand"] += ["Bolt-Driver Mk-II", "Bolt-Driver Mk-II"]
    with pytest.raises(PuzzleError, match="every copy is already placed"):
        build(position)


def test_twin_check_fails_when_the_seat_can_see_the_difference():
    group = [copy.deepcopy(p) for p in POSITIONS if p.get("twin") == "clankers-free-kill"]
    group[-1]["setup"]["players"]["p1"]["integrity"] = 19
    with pytest.raises(AssertionError, match="views differ"):
        check_twins({"positions": group})


# ---------------------------------------------------------------------------
# The loader on the engine
# ---------------------------------------------------------------------------

def test_build_places_parts_damage_and_the_records():
    built = build(_by_id("clankers-spread-weapons-against-forge"))
    state = built.game.state
    heavy, foreman = resolve(built, "heavy"), resolve(built, "foreman")
    saw = resolve(built, "BUZZSAW MK-III")
    assert (state.objects[saw].state.attached_to, state.objects[heavy].state.attachments) == (heavy, [saw])
    assert (clankers.compute_effective_power(state, heavy), clankers.compute_effective_integrity(state, heavy)) == (9, 6)
    assert sorted(state.clankers_assemblies[built.seats["p1"]]) == sorted([heavy, foreman])
    assert state.clankers_compute_pool[built.seats["p1"]] == 2
    view = seat_view(built)
    assert view["players"]["p1"]["hand"][0] == "Apex Coilgun" and view["players"]["p2"]["hand"] == 5
    assert view["players"]["p2"]["library"] == 60 - 2 - 5
    hurt = build(_by_id("clankers-patch-the-damaged-wall"))
    assert hurt.game.state.objects[resolve(hurt, "hurt")].state.damage_marked == 5


def test_prelude_declares_the_attack_through_the_combat_manager():
    built = build(_by_id("clankers-block-free-kill"))
    foreman = built.game.state.objects[resolve(built, "foreman")]
    assert (foreman.state.attacking, foreman.state.tapped) == (True, True)
    assert built.game.state.clankers_current_phase == "combat"


def test_a_part_is_offered_solo_and_on_each_chassis_with_a_free_slot():
    built = build(_by_id("clankers-spread-weapons-against-forge"))
    bolt = resolve(built, "Bolt-Driver Mk-II")
    hosts = {a["host"] for a in legal_now(built) if a["kind"] == "play_card" and a["source"] == bolt}
    assert hosts == {None, resolve(built, "heavy"), resolve(built, "foreman")}


def test_build_refuses_a_part_over_the_slots():
    position = _by_id("clankers-spread-weapons-against-forge")
    # Heavy Assembly has 3 weapon slots: BUZZSAW MK-III (1), Apex Coilgun (2) and Forge-Cannon (2) need 5.
    position["setup"]["players"]["p1"]["hand"].remove("Apex Coilgun")
    position["setup"]["players"]["p1"]["hand"].remove("Forge-Cannon")
    position["setup"]["players"]["p1"]["floor"][0]["parts"] += ["Apex Coilgun", "Forge-Cannon"]
    with pytest.raises(PuzzleError, match="weapon"):
        build(position)


def test_build_refuses_a_unit_its_damage_would_have_destroyed():
    position = _by_id("clankers-block-free-kill")
    position["setup"]["players"]["p1"]["floor"][0]["damage"] = 5
    with pytest.raises(PuzzleError, match="would have destroyed"):
        build(position)


def test_build_refuses_combat_before_turn_three():
    position = _by_id("clankers-race-a-faster-clock")
    position["setup"]["turn"] = 1
    with pytest.raises(PuzzleError, match="turn 3"):
        build(position)


def test_apply_now_refuses_a_block_by_a_tapped_unit():
    built = build(_by_id("clankers-block-free-kill"))
    bogus = {**legal_now(built)[-1], "blocks": {resolve(built, "foreman"): resolve(built, "foreman")}}
    with pytest.raises(PuzzleError, match="not legal"):
        apply_now(built, bogus)


# ---------------------------------------------------------------------------
# The positions played on through the engine's own combat and turn loop
# ---------------------------------------------------------------------------

class _Script:
    """A seat's decisions, answered as an AI handler answers ClankersCombatManager and
    ClankersTurnManager (the shape of the server's _HumanCombatShim)."""

    def __init__(self, attack=None, blocks=None):
        self.attack = attack or (lambda state, pid: [])
        self.blocks = blocks or {}

    def choose_refill(self, state, pid):
        return True

    def choose_assemble_action(self, state, pid):
        return {"action": "pass"}

    def choose_attackers(self, state, pid):
        return list(self.attack(state, pid))

    def choose_blockers(self, state, pid, attackers):
        return {a: b for a, b in self.blocks.items() if a in attackers}


def _every_unit(state, pid):
    floor = state.zones[f"clankers_assembly_floor_{pid}"].objects
    return [o for o in floor if not state.objects[o].state.tapped and state.objects[o].state.attached_to is None]


def _before_the_attack(position: dict) -> dict:
    """A block position cut one step earlier: the attacker's own attack decision."""
    earlier = copy.deepcopy(position)
    earlier["setup"].pop("prelude")
    earlier.update(decision="attack", seat=earlier["setup"]["active"])
    return earlier


def _fight(position: dict, blocks: dict) -> tuple:
    """Play the block position's combat through resolve_combat_phase with ``blocks``
    (blocker label -> attacker label). Returns the built game after combat."""
    attackers = position["setup"]["prelude"][0]["attackers"]
    built = build(_before_the_attack(position))
    tm, ids = built.game.turn_manager, lambda refs: [resolve(built, r) for r in refs]  # noqa: E731
    attacker, defender = built.seats[position["setup"]["active"]], built.seats[position["seat"]]
    tm.set_ai_handler(_Script(attack=lambda s, p: ids(attackers)), attacker)
    tm.set_ai_handler(_Script(blocks={resolve(built, a): resolve(built, b) for b, a in blocks.items()}), defender)
    built.game.combat_manager.resolve_combat_phase(attacker)
    return built, defender


def _where(built, ref: str) -> str:
    return built.game.state.objects[resolve(built, ref)].zone.name


def test_free_kill_block_kills_the_attacker_and_the_blocker_lives():
    built, defender = _fight(_by_id("clankers-block-free-kill"), {"frame": "foreman"})
    state = built.game.state
    assert (_where(built, "foreman"), _where(built, "frame")) == ("CLANKERS_SCRAP_HEAP", "CLANKERS_ASSEMBLY_FLOOR")
    assert state.objects[resolve(built, "frame")].state.damage_marked == 4
    assert state.clankers_workshop_integrity[defender] == 18


def test_chump_with_the_solo_part_saves_the_workshop_and_the_loaded_frame():
    position = _by_id("clankers-chump-with-a-solo-part")
    built, defender = _fight(position, {"spike": "hulk"})
    assert built.game.state.clankers_workshop_integrity[defender] == 6
    # Not asserted: where the spike goes. Today a solo part with lethal damage stays on the
    # floor (_apply_lethal_check moves nothing for parts); the core (CLK-3) brings that rule.
    assert (_where(built, "frame"), _where(built, "Logic Lance")) == ("CLANKERS_ASSEMBLY_FLOOR", "CLANKERS_ASSEMBLY_FLOOR")
    unblocked, defender = _fight(position, {})
    assert clankers.check_workshop_breached(unblocked.game.state) == defender
    frame_block, _ = _fight(position, {"frame": "hulk"})
    assert (_where(frame_block, "frame"), _where(frame_block, "Logic Lance"), _where(frame_block, "hulk")) == (
        "CLANKERS_SCRAP_HEAP", "CLANKERS_SCRAP_HEAP", "CLANKERS_ASSEMBLY_FLOOR")


def test_no_chump_the_loaded_frame_dies_with_its_lance_and_the_hit_was_affordable():
    position = _by_id("clankers-no-chump-with-a-loaded-chassis")
    chump, _ = _fight(position, {"frame": "hulk"})
    assert (_where(chump, "frame"), _where(chump, "Logic Lance"), _where(chump, "hulk")) == (
        "CLANKERS_SCRAP_HEAP", "CLANKERS_SCRAP_HEAP", "CLANKERS_ASSEMBLY_FLOOR")
    taken, defender = _fight(position, {})
    assert taken.game.state.clankers_workshop_integrity[defender] == 18 - 7


def _clock(hp: int, power: int) -> float:
    """Turns to kill: hp over power per turn, rounded up."""
    return math.ceil(hp / power) if power > 0 else math.inf


def hold_one_back_clocks() -> dict:
    """Each seat's clock in clankers-hold-one-back with and without Heavy Assembly held back,
    from compute_effective_power and the integrities. Their clock counts what gets through
    when the held chassis blocks their biggest attacker."""
    built = build(_by_id("clankers-hold-one-back"))
    state = built.game.state
    me, them = built.seats["p2"], built.seats["p1"]
    power = lambda oid: clankers.compute_effective_power(state, oid)  # noqa: E731
    mine = [power(o) for o in state.zones[f"clankers_assembly_floor_{me}"].objects]
    theirs = sorted((power(o) for o in state.zones[f"clankers_assembly_floor_{them}"].objects), reverse=True)
    held = power(resolve(built, "heavy"))
    my_hp, their_hp = state.clankers_workshop_integrity[me], state.clankers_workshop_integrity[them]
    return {
        "all in": {"ours": _clock(their_hp, sum(mine)), "theirs": _clock(my_hp, sum(theirs))},
        "hold Heavy Assembly": {"ours": _clock(their_hp, sum(mine) - held), "theirs": _clock(my_hp, sum(theirs[1:]))},
        "powers": {"ours": mine, "theirs": theirs, "integrity": {"ours": my_hp, "theirs": their_hp}},
    }


def test_hold_one_back_their_clock_is_faster():
    clocks = hold_one_back_clocks()
    assert clocks["powers"] == {"ours": [5, 1, 4], "theirs": [4, 1, 1], "integrity": {"ours": 3, "theirs": 11}}
    assert clocks["all in"] == {"ours": 2, "theirs": 1}
    assert clocks["hold Heavy Assembly"] == {"ours": 3, "theirs": 2}


def _crack_back(attackers: list[str], blocks: dict) -> tuple:
    """clankers-hold-one-back played on: our attack through resolve_combat_phase, the end
    of our turn, then their whole turn through ClankersTurnManager.run_turn, where they
    attack with every unit and we block as ``blocks`` says (our label -> their label)."""
    built = build(_by_id("clankers-hold-one-back"))
    game, tm = built.game, built.game.turn_manager
    me, them = built.seats["p2"], built.seats["p1"]
    ids = lambda refs: [resolve(built, r) for r in refs]  # noqa: E731
    tm.set_ai_handler(_Script(attack=lambda s, p: ids(attackers),
                              blocks={resolve(built, t): resolve(built, o) for o, t in blocks.items()}), me)
    tm.set_ai_handler(_Script(attack=_every_unit), them)
    game.combat_manager.resolve_combat_phase(me)
    after_our_attack = game.state.clankers_workshop_integrity[them]
    tm._phase_reassemble(me)
    tm._phase_cleanup(me)
    tm.run_turn(them)
    return built, after_our_attack, game.state.clankers_workshop_integrity[me]


def test_hold_one_back_all_in_falls_one_short_and_dies_to_the_crack_back():
    built, theirs, ours = _crack_back(["heavy", "salvager", "foreman"], {})
    assert (theirs, ours) == (1, 0)
    assert clankers.check_workshop_breached(built.game.state) == built.seats["p2"]


def test_hold_one_back_holding_heavy_assembly_survives_and_kills_loop_engine():
    built, theirs, ours = _crack_back(["salvager", "foreman"], {"heavy": "engine"})
    assert (theirs, ours) == (6, 1)
    assert (_where(built, "engine"), _where(built, "heavy")) == ("CLANKERS_SCRAP_HEAP", "CLANKERS_ASSEMBLY_FLOOR")


def test_bolt_driver_on_the_foreman_is_lethal_this_turn():
    position = _by_id("clankers-bolt-driver-for-lethal")
    built = build(position)
    play = next(a for a in legal_now(built) if matches(a, position["expect"][0], built))
    apply_now(built, play)
    tm, me = built.game.turn_manager, built.seats["p1"]
    tm.set_ai_handler(_Script(attack=lambda s, p: [resolve(built, "foreman")]), me)
    tm.set_ai_handler(_Script(), built.seats["p2"])
    built.game.combat_manager.resolve_combat_phase(me)
    assert clankers.check_workshop_breached(built.game.state) == built.seats["p2"]

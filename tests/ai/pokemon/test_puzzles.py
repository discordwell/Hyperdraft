"""The Pokémon puzzle file: every position builds, its expected action is legal,
its avoided actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test") and the free-KO
proof of docs/draft-door/wave-2/PUZ-pkm.md. The checks are plain functions, so the
planted-fault tests at the bottom run them on broken copies.
"""
from __future__ import annotations

import copy
import re
from pathlib import Path

import pytest

from src.ai.core.fork import fork, state_digest
from tests.ai.pokemon.puzzle_setup import (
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
MIN_POSITIONS = 14  # PUZ-pkm.md "Target"; the schema's floor is 12.

# The play note's bot-blunder bullets (PUZ-pkm.md, "The play-note bullets").
BLUNDER_LINES = (228, 232, 235, 238, 243, 247, 251, 253, 257)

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
        elif key in ("targets", "targets_include", "attackers", "attackers_include", "attackers_exclude"):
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
    """What the deciding seat cannot see: the other hand, both libraries in order, both Prize piles."""
    state = built.game.state
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects]  # noqa: E731
    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {"other_hand": sorted(names(f"hand_{other}")),
            "libraries": {seat: names(f"library_{pid}") for seat, pid in built.seats.items()},
            "prizes": {seat: sorted(names(f"prize_cards_{pid}")) for seat, pid in built.seats.items()}}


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


# --- PUZ-pkm.md "Proofs": the free KO, applied on a fork ---------------------------

def _position(pid: str) -> dict:
    return next(p for p in POSITIONS if p["id"] == pid)


def test_the_free_ko_takes_charmeleon_and_a_prize():
    """Water Gun, applied with apply_now on a fork, knocks out the 20-HP Charmeleon and takes one Prize."""
    position = _position("pokemon-free-ko")
    built = build(position)
    trial = Built(game=fork(built.game), seats=built.seats, labels=built.labels, seat=built.seat,
                  decision=built.decision, names=built.names)
    [attack] = [a for a in legal_now(trial) if matches(a, position["expect"][0], trial)]
    before = trial.game.state.players[built.seat].prizes_remaining
    apply_now(trial, attack)
    state = trial.game.state
    charmeleon = state.objects[built.labels["charmeleon"]]
    after = state.players[built.seat].prizes_remaining
    print(f"Charmeleon: zone {charmeleon.zone.name}, {charmeleon.state.damage_counters} damage counters, "
          f"{len(charmeleon.state.attached_energy)} Energy attached; Water's Prizes left {before} -> {after}")
    assert charmeleon.zone.name == "GRAVEYARD"
    assert charmeleon.id in state.zones[f"graveyard_{built.seats['p1']}"].objects
    assert after == before - 1
    original = built.game.state.objects[built.labels["charmeleon"]]
    assert original.zone.name == "ACTIVE_SPOT" and original.state.damage_counters == 8


def test_a_targeted_trainer_is_listed_once_per_target_and_applies_its_target():
    position = _position("pokemon-riolu-stranded-switch")
    built = build(position)
    switches = [a for a in legal_now(built) if a["kind"] == "play_item"]
    assert {a["targets"] for a in switches} == {(built.labels["squirtle"],), (built.labels["lapras"],)}
    [to_squirtle] = [a for a in switches if a["targets"] == (built.labels["squirtle"],)]
    apply_now(built, to_squirtle)
    state = built.game.state
    assert state.zones[f"active_spot_{built.seat}"].objects == [built.labels["squirtle"]]
    assert state.pending_choice is None


def test_the_prelude_applies_listed_actions_through_the_engine():
    built = build(_position("pokemon-boss-then-ko"))
    state = built.game.state
    opponent = built.seats["p2"]
    assert state.zones[f"active_spot_{opponent}"].objects == [built.labels["charmander"]]
    assert built.labels["arcanine"] in state.zones[f"bench_{opponent}"].objects
    assert state.players[built.seat].supporter_played_this_turn
    position = copy.deepcopy(_position("pokemon-boss-then-ko"))
    position["setup"]["prelude"] = [{"seat": "p1", "kind": "play_supporter", "source": "boss",
                                     "targets": ["wartortle"]}]
    with pytest.raises(PuzzleError):
        build(position)


def test_an_unlisted_action_is_refused():
    built = build(_position("pokemon-no-energy-on-riolu"))
    with pytest.raises(PuzzleError):
        apply_now(built, {"kind": "attack", "source": built.labels["squirtle"], "targets": (), "modes": (5,),
                          "placement": None, "x": None, "attackers": frozenset(), "blocks": {}})


# --- Check 9: the checks bite -------------------------------------------------------

def _labels_in_seat_zones(position: dict) -> dict[str, tuple[str, int | None]]:
    """label -> (zone, index) for the deciding seat's hand, Active and Bench."""
    spec = position["setup"]["players"][position["seat"]]
    out: dict[str, tuple[str, int | None]] = {}
    if isinstance(spec.get("active"), dict) and "label" in spec["active"]:
        out[spec["active"]["label"]] = ("active", None)
    for zone in ("hand", "bench"):
        for i, entry in enumerate(spec.get(zone) or []):
            if isinstance(entry, dict) and "label" in entry:
                out[entry["label"]] = (zone, i)
    return out


def _fails_check_6(position: dict) -> bool:
    """Check 6 does not pass: it asserts, or (for a position with ``after``) it would xfail."""
    try:
        return bool(check_expect_legal(position, build(position)))
    except AssertionError:
        return True


def test_removing_the_expected_source_card_fails_check_6():
    """The source card goes to the seat's discard pile, label kept, so the pattern still resolves."""
    bitten = 0
    for position in _WITH_EXPECT:
        owned = _labels_in_seat_zones(position)
        for pattern in position["expect"]:
            if pattern.get("source") not in owned:
                continue
            assert not _fails_check_6(position), position["id"]
            broken = copy.deepcopy(position)
            zone, index = owned[pattern["source"]]
            spec = broken["setup"]["players"][position["seat"]]
            entry = spec.pop(zone) if index is None else spec[zone].pop(index)
            spec["graveyard"] = list(spec.get("graveyard") or []) + [{"card": entry["card"], "label": entry["label"]}]
            assert _fails_check_6(broken), f"{position['id']}: {pattern} still legal with its source discarded"
            bitten += 1
    assert bitten >= 12, f"only {bitten} expect patterns had a source card to remove"


def test_a_pattern_naming_no_card_of_the_setup_fails_check_6():
    position = copy.deepcopy(_position("pokemon-free-ko"))
    position["expect"] = [{"kind": "attack", "source": "blastoise"}]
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
    broken["source"]["line"] = 7  # a section-1 line of the play note, before the blunder section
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
    broken["not_positions"] = broken["not_positions"][1:]
    with pytest.raises(AssertionError):
        check_blunders_covered(broken)


@pytest.mark.parametrize("zone,cards", [
    ("hand", ["Fighting Energy"]),                              # the Water deck holds none
    ("hand", ["Squirtle", "Squirtle", "Squirtle", "Squirtle"]),  # it holds 4, one is already Active
    ("graveyard", ["Charizard ex"]),                            # a Fire card
])
def test_a_card_the_deck_does_not_hold_makes_build_raise(zone, cards):
    position = copy.deepcopy(_position("pokemon-no-energy-on-riolu"))
    spec = position["setup"]["players"]["p2"]
    spec[zone] = list(spec.get(zone) or []) + cards
    with pytest.raises(PuzzleError, match="deck"):
        build(position)


def test_an_energy_the_deck_does_not_hold_cannot_be_attached():
    position = copy.deepcopy(_position("pokemon-retreat-riolu-to-lapras"))
    position["setup"]["players"]["p2"]["active"]["energy"] = ["Fighting Energy"]
    with pytest.raises(PuzzleError, match="deck"):
        build(position)


def test_twins_that_differ_in_view_fail_check_8():
    broken = copy.deepcopy(DOC)
    twin = [p for p in broken["positions"] if p.get("twin")]
    twin[1]["setup"]["players"]["p2"]["hand"] = ["Potion"]
    with pytest.raises(AssertionError):
        check_twins(broken)


# --- PKM-5: the loader builds what the engine builds --------------------------------

def _table(p2: dict) -> dict:
    """A position on game turn 6, Water (p2) to move against a Fire Charmander."""
    return {"id": "pkm-5", "seat": "p2", "decision": "main", "setup": {
        "seed": 5, "turn": 6, "active": "p2", "players": {
            "p1": {"deck": "fire", "active": "Charmander", "prizes_random": 6},
            "p2": {"deck": "water", "prizes_random": 6, **p2}}}}


def _beneath(state, pokemon) -> list:
    """The cards under ``pokemon``, top down, read from the stack links."""
    out, link = [], pokemon.state.evolved_from_id
    while link is not None and link in state.objects:
        out.append(state.objects[link])
        link = state.objects[link].state.evolved_from_id
    return out


@pytest.mark.parametrize("evolved_from,under", [
    (["Squirtle", "Wartortle"], ["Wartortle", "Squirtle"]),
    (["Squirtle"], ["Squirtle"]),  # Rare Candy: the Basic straight to the Stage 2
], ids=["stage_by_stage", "rare_candy"])
def test_an_evolved_pokemon_is_built_as_the_engines_stack(evolved_from, under):
    built = build(_table({"active": {"card": "Blastoise ex", "label": "blastoise", "evolved_from": evolved_from}}))
    state = built.game.state
    blastoise = state.objects[built.labels["blastoise"]]
    stack = _beneath(state, blastoise)
    assert [card.name for card in stack] == under
    assert blastoise.state.evolution_stage_num == 2
    for card in stack:
        assert card.zone.name == "BATTLEFIELD" and card.owner == built.seat
        assert not any(card.id in zone.objects for zone in state.zones.values())
    assert sum(obj.owner == built.seat for obj in state.objects.values()) == 60  # the whole Water deck


def _hand_play(built: Built, card: str) -> list[dict]:
    [card_id] = [i for i in built.game.state.zones[f"hand_{built.seat}"].objects
                 if built.game.state.objects[i].name == card]
    return [a for a in legal_now(built) if a["kind"] == "play_item" and a["source"] == card_id]


def test_ultra_ball_is_listed_once_per_search_option_after_its_own_discard_pick():
    position = _table({"active": "Squirtle", "hand": ["Ultra Ball", "Lapras", "Water Energy", "Pidgey"]})
    built = build(position)
    state = built.game.state
    library = [state.objects[i] for i in state.zones[f"library_{built.seat}"].objects]
    by_name = {}
    for obj in library:
        if "POKEMON" in {t.name for t in obj.characteristics.types}:
            by_name.setdefault(obj.name, obj.id)

    plays = _hand_play(built, "Ultra Ball")

    assert sorted(a["targets"] for a in plays) == sorted((i,) for i in by_name.values())
    [wartortle] = [a for a in plays if a["targets"] == (by_name["Wartortle"],)]
    apply_now(built, wartortle)
    assert state.pending_choice is None
    hand = sorted(state.objects[i].name for i in state.zones[f"hand_{built.seat}"].objects)
    assert len(hand) == 2 and "Wartortle" in hand
    assert len(state.zones[f"graveyard_{built.seat}"].objects) == 3  # the two discards and the Ball


def test_super_rod_is_listed_once_and_leaves_no_choice_open():
    position = _table({"active": "Squirtle", "hand": ["Super Rod"],
                       "graveyard": ["Squirtle", "Wartortle", "Water Energy", "Lapras"]})
    built = build(position)
    state = built.game.state

    [play] = _hand_play(built, "Super Rod")
    assert play["targets"] == ()
    apply_now(built, play)

    assert state.pending_choice is None
    assert [state.objects[i].name for i in state.zones[f"graveyard_{built.seat}"].objects] == ["Lapras", "Super Rod"]

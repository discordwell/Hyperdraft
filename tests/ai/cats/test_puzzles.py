"""The Cats puzzle file: every position builds, its expected action is legal, its avoided
actions are real, and every bot blunder in the play note is accounted for.

Checks 1-9 of docs/draft-door/wave-2/PUZ-schema.md ("The test"). The checks are plain
functions so the planted-fault tests at the bottom can run them on broken copies.
"""
from __future__ import annotations

import copy
import random
import re
from collections import Counter
from pathlib import Path

import pytest

from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT
from src.ai.core.fork import state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.cards.cats.CATS.decks import CATS_DECKS
from tests.ai.cats.puzzle_setup import (
    DECISIONS,
    KINDS,
    PILES,
    SEATS,
    PuzzleError,
    apply_now,
    build,
    legal_now,
    load_document,
    matches,
    normalized,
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
    names = lambda ids: [state.spec(cid).name for cid in ids]  # noqa: E731
    other = state.seats[1 - SEATS.index(built.seat)]
    return {
        "other_hand": sorted(names(other.hand)),
        "libraries": {s: names(state.seats[i].library) for i, s in enumerate(SEATS)},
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
    assert state_digest(first.game, PORT.facts(first.game)) == state_digest(second.game, PORT.facts(second.game))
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
# The hidden cards are the ones the seed deals (wave 3's item 8: the core's
# `position` puts unnamed cards in deck order, so the loader names them all)
# ---------------------------------------------------------------------------

def _placed(player: dict, seat: str, players: dict) -> Counter:
    """The names placed for `seat`'s deck: its hand, library and pile cards, and the other seat's pile cards it owns."""
    placed = Counter()
    for owner_seat, p in players.items():
        entries = [*(p.get("hand") or []), *(p.get("library") or [])] if owner_seat == seat else []
        entries += [e for pile in (p.get("piles") or {}).values() for e in pile or []]
        for e in entries:
            e = {"card": e} if isinstance(e, str) else e
            if e.get("owner", owner_seat) == seat:
                placed[e["card"]] += 1
    return placed


def _dealt_by_seed(position: dict) -> dict:
    """Each seat's (random hand cards, library below its listed cards), as PUZ-schema says the seed deals them."""
    players = position["setup"]["players"]
    rng = random.Random(position["setup"]["seed"])
    out = {}
    for s in SEATS:
        rest = sorted((Counter(cd.name for cd in CATS_DECKS[players[s]["deck"]][1]) - _placed(players[s], s, players))
                      .elements())
        rng.shuffle(rest)
        n = players[s].get("hand_random", 0)
        out[s] = (rest[:n], rest[n:])
    return out


def _before_prelude(position: dict) -> dict:
    """The position with no prelude: the non-lead's Pounce decision at the same round."""
    bare = copy.deepcopy(position)
    bare["setup"].pop("prelude", None)
    bare["seat"], bare["decision"] = ("p2" if bare["setup"]["turn"] % 2 else "p1"), "main"
    return bare


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_hidden_cards_are_the_ones_the_seed_deals(position):
    built = build(_before_prelude(position))
    state = built.game.state
    players = position["setup"]["players"]
    for i, s in enumerate(SEATS):
        seat = state.seats[i]
        hand = [state.spec(c).name for c in seat.hand]
        library = [state.spec(c).name for c in seat.library]
        listed_hand, listed_library = len(players[s].get("hand") or []), len(players[s].get("library") or [])
        random_hand, rest_library = _dealt_by_seed(position)[s]
        assert hand[listed_hand:] == random_hand
        assert library[listed_library:] == rest_library
        # Never deck order, where `cats_core.position` puts the cards it is not given by name.
        rank = {}
        for i, cd in enumerate(CATS_DECKS[players[s]["deck"]][1]):
            rank.setdefault(cd.name, i)
        if len(random_hand) + len(rest_library) >= 5:
            below = library[listed_library:]
            assert below != sorted(below, key=rank.__getitem__), f"{s}: the deck rest sits in deck order"


def test_the_twins_hold_the_hidden_hands_of_puz_cats_proof_6():
    hands = {}
    for p in POSITIONS:
        if p.get("twin") == "cats-hidden-hand":
            hands[p["id"]] = _hidden(build(p))["other_hand"]
    assert hands == {
        "cats-hidden-hand-holds-a-zero":
            ["Duchess Velvet", "Mittens McSophisticated", "Sergeant Snuggles", "The 3 a.m. Zoomies"],
        "cats-hidden-hand-holds-only-high-cats":
            ["Duchess Velvet", "Mittens McSophisticated", "Sergeant Snuggles", "The Brigadier"],
    }


def test_bartholomew_claimed_into_nap_draws_two():
    built = build(next(p for p in POSITIONS if p["id"] == "cats-bartholomew-claimed-into-nap"))
    hand = built.game.state.seats[1].hand
    apply_now(built, next(a for a in legal_now(built) if a["placement"] == "pile_nap"))
    assert len(built.game.state.seats[1].hand) == len(hand) + 2


# ---------------------------------------------------------------------------
# The Regular bot against the file (PUZ-schema, "How a bot passes a position")
# ---------------------------------------------------------------------------

def regular_choice(position: dict) -> tuple[dict, str]:
    """Regular's first action at the position, normalized, and its label."""
    built = build(position)
    action = Bot(built.seat, "regular", bot_rng(0)).decide(built.game, PORT.decision(built.game), PORT)
    return normalized(action), action.label


def passes(position: dict) -> bool:
    built = build(position)
    action, _ = regular_choice(position)
    expect = position.get("expect")
    return ((expect is None or any(matches(action, p, built) for p in expect))
            and not any(matches(action, p, built) for p in position.get("avoid", [])))


_BLUNDERS = [p for p in POSITIONS if p["class"] == "blunder"]


@pytest.mark.parametrize("position", _BLUNDERS, ids=[p["id"] for p in _BLUNDERS])
def test_regular_passes_every_blunder_position(position):
    assert passes(position), f"{position['id']}: Regular chose {regular_choice(position)[1]}"


def test_regular_makes_one_choice_across_each_twin_group():
    groups: dict[str, set[str]] = {}
    for p in POSITIONS:
        if "twin" in p:
            groups.setdefault(p["twin"], set()).add(regular_choice(p)[1])
    assert groups and all(len(labels) == 1 for labels in groups.values()), groups


def test_regular_on_the_play_well_positions():
    # Reported, not judged: 90% of these is the Hard bot's bar (CATS-7).
    for p in POSITIONS:
        if p["class"] == "play_well":
            print(f"{'passes' if passes(p) else 'FAILS '} {p['id']}: Regular chose {regular_choice(p)[1]}")


# ---------------------------------------------------------------------------
# The Hard bot against the file (CATS-7): every position, the twin pair among them
# ---------------------------------------------------------------------------

def hard_choice(position: dict, bot_seed: int | None = None) -> tuple[dict, str]:
    """Hard's first action at the position, with bot seed `seed_for(1, <position id>, 0)` unless one is given."""
    built = build(position)
    seed = seed_for(1, position["id"], 0) if bot_seed is None else bot_seed
    action = Bot(built.seat, "hard", bot_rng(seed)).decide(built.game, PORT.decision(built.game), PORT)
    return normalized(action), action.label


def hard_passes(position: dict, bot_seed: int | None = None) -> bool:
    built = build(position)
    action, _ = hard_choice(position, bot_seed)
    expect = position.get("expect")
    return ((expect is None or any(matches(action, p, built) for p in expect))
            and not any(matches(action, p, built) for p in position.get("avoid", [])))


@pytest.mark.parametrize("position", POSITIONS, ids=IDS)
def test_hard_passes_every_position(position):
    assert hard_passes(position), f"{position['id']}: Hard chose {hard_choice(position)[1]}"


def test_hard_makes_one_choice_across_each_twin_group():
    groups: dict[str, set[str]] = {}
    for p in POSITIONS:
        if "twin" in p:
            groups.setdefault(p["twin"], set()).add(hard_choice(p)[1])
    assert groups and all(len(labels) == 1 for labels in groups.values()), groups


def test_hard_on_every_position_over_bot_seeds_0_to_4():
    # Reported, not judged: the bar is the run above, at seed_for(1, <position id>, 0).
    for p in POSITIONS:
        results = [hard_passes(p, seed) for seed in range(5)]
        print(f"{sum(results)}/5 {p['id']}: Hard chose {', '.join(hard_choice(p, seed)[1] for seed in range(5))}")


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

"""The Clankers port over the rules-as-data core (PLAN §1.3): decisions, actions, apply, view, chance and replay."""
from __future__ import annotations

import dataclasses
import json
import os
import random
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from src.ai.clankers.port import KIND, PORT, ClankersGame, known_top
from src.ai.core.fork import state_digest
from src.ai.core.port import Decision, Outcome
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import DECKS, deck, enabled, game, walk
from tests.cards.clankers.core_setup import build, seat

REPO = Path(__file__).resolve().parents[3]
CORE_ID = re.compile(r"^o\d+$")


def act(g: ClankersGame, kind: str, source: str | None = None, **fields) -> None:
    """Apply through the port the one enabled action of `kind` (and `source`, and any other fields given)."""
    d = PORT.decision(g)
    found = [a for a in enabled(g, d) if a.kind == kind and (source is None or a.source == source)
             and all(getattr(a, k) == v for k, v in fields.items())]
    assert len(found) == 1, [a.id for a in enabled(g, d)]
    result = PORT.apply(g, found[0])
    assert result.ok, result.reason


def hook_choice() -> tuple[ClankersGame, dict]:
    """p1's Apex Hulk attacks; p2 blocks with the Heuristic Sentry that carries Recursion Hook, which dies and asks
    p2 which transient to return (CLK-4's test of the card)."""
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Heuristic Sentry", "parts": ["Recursion Hook"]}],
                     scrap_heap=["Patch", "Bulwark Frame", "Heuristic Loop", "Patch"]), turn=5, phase=core.ATTACK)
    g = ClankersGame(pos.state)
    act(g, "declare_attacker", pos["Apex Hulk"])
    act(g, "confirm_attack")
    act(g, "declare_blocker", pos["Heuristic Sentry"])
    act(g, "confirm_blocks")
    return g, pos.ids


def scry_waiting() -> tuple[ClankersGame, dict]:
    """p1 plays Diagnostic Sweep onto a known library: a scry of 3 waits (CLK-4's open item, the brief's item 2)."""
    pos = build(seat("ETHOS-7", hand=["Diagnostic Sweep"], compute=5,
                     library=["Apex Hulk", "Patch", "Heuristic Loop", "Bulwark Frame"] + ["Workshop Prototype"] * 10),
                seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    act(g, "play", pos["Diagnostic Sweep"])
    return g, pos.ids


# ── decisions and actions ────────────────────────────────────────────────────


def test_each_core_kind_maps_to_its_decision_and_the_refill_is_a_choice_of_take_or_decline():
    seen = Counter()
    for i in range(8):
        g = game(i)
        for d, actions, _ in walk(g, random.Random(i)):
            p = core.pending(g.state)
            assert d == Decision(p.seat, KIND[p.kind])
            seen[(p.kind, d.kind)] += 1
            if p.kind == "refill":
                assert [a.kind for a in actions] == ["take_refill", "decline_refill"]
    assert set(seen) == {("main", "main"), ("attack", "attack"), ("block", "block"), ("refill", "choice"),
                         ("choice", "choice")}, seen


def test_a_choice_can_belong_to_the_seat_whose_turn_it_is_not():
    g, ids = hook_choice()
    assert g.state.active == "p1"
    assert PORT.decision(g) == Decision("p2", "choice")
    assert [a.label for a in PORT.legal(g, Decision("p2", "choice"))] == [
        "Return Patch to your hand", "Return Heuristic Loop to your hand"]
    assert PORT.legal(g, Decision("p1", "choice")) == [] and PORT.legal(g, Decision("p2", "main")) == []


def test_the_scry_waits_as_a_choice_of_its_player_open_item_2():
    g, ids = scry_waiting()
    assert PORT.decision(g) == Decision("p1", "choice")
    seen = g.state.choice["seen"]
    assert [g.state.objects[o].card for o in seen] == ["Apex Hulk", "Patch", "Heuristic Loop"]
    first = PORT.legal(g, PORT.decision(g))[0]
    assert first.kind == "choose" and first.label == "Keep Apex Hulk, then Patch, then Heuristic Loop on top"
    assert PORT.facts(g)["choice"]["seen"] == seen


def test_legal_maps_every_core_action_field_for_field_and_nothing_off_the_decision():
    fields = ("id", "label", "kind", "source", "targets", "modes", "placement", "x", "disabled_reason")
    checked = 0
    for i in range(4):
        g = game(i)
        for d, actions, _ in walk(g, random.Random(i)):
            listed = core.legal_actions(g.state, d.seat)
            assert [tuple(getattr(a, f) for f in fields) for a in actions] == [
                tuple(getattr(a, f) for f in fields) for a in listed]
            assert all(not a.attackers and not a.blocks for a in actions)
            assert all(not a.chance for a in actions if a.disabled_reason)
            other = "p2" if d.seat == "p1" else "p1"
            assert PORT.legal(g, Decision(other, d.kind)) == []
            assert PORT.legal(g, Decision(d.seat, "respond")) == []
            checked += len(actions)
    assert checked > 1000


def test_apply_refuses_a_disabled_or_unlisted_action_with_the_cores_reason_and_changes_nothing():
    refused = 0
    for i in range(6):
        g = game(i)
        rng = random.Random(i)
        while (d := PORT.decision(g)) is not None:
            actions = PORT.legal(g, d)
            before, digest, known = state_digest(g, PORT.facts(g)), g.digest, json.dumps(g.known, sort_keys=True)
            for a in [a for a in actions if a.disabled_reason][:2]:
                assert PORT.apply(g, a).reason == a.disabled_reason and not PORT.apply(g, a).ok
                refused += 1
            unlisted = dataclasses.replace(actions[0], id="play o999")
            assert PORT.apply(g, unlisted).reason == "Not a legal action now"
            assert (state_digest(g, PORT.facts(g)), g.digest, json.dumps(g.known, sort_keys=True)) == (
                before, digest, known)
            assert PORT.apply(g, rng.choice(enabled(g, d))).ok
        assert PORT.apply(g, actions[0]).reason == "The game is over"
    assert refused > 50


def test_apply_takes_an_enabled_action_and_names_the_core_events():
    g = game(0)
    d = PORT.decision(g)
    play = next(a for a in enabled(g, d) if a.kind == "play")
    copy = core.clone(g.state)
    expected = core.apply(copy, core.Action(play.id, play.label, play.kind))
    result = PORT.apply(g, play)
    assert result.ok and result.events == tuple(e["kind"] for e in expected.events) and "play" in result.events
    assert core.digest(g.state) == core.digest(copy)
    name = g.state.objects[play.source].card
    assert g.plays[0] == {name: 1} and g.plays[1] == {} and len(g.digest) == 64


def test_actions_are_hashable_json_and_their_ids_stable_across_two_builds():
    one, two = game(5), game(5)
    rng = random.Random(5)
    steps = 0
    while (d := PORT.decision(one)) is not None and steps < 60:
        steps += 1
        a1, a2 = PORT.legal(one, d), PORT.legal(two, d)
        assert a1 == a2 and len(set(a1)) == len(a1)
        for a in a1:
            hash(a)
            json.dumps(dataclasses.asdict(a))
        choice = rng.choice([a for a in a1 if a.disabled_reason is None])
        assert PORT.apply(one, choice).ok and PORT.apply(two, choice).ok


# ── chance ───────────────────────────────────────────────────────────────────


def test_chance_census_every_action_that_moved_or_showed_a_library_card_was_marked():
    """Over 200 random games of the CLAN_forge and CLAN_ethos pairings: an action that moved a card the acting seat
    did not know out of its own library, or showed it one (a scry's look), was marked `chance`."""
    tally, missed, over = Counter(), [], Counter()
    for i in range(200):
        g = game(i)
        rng = random.Random(1000 + i)
        while (d := PORT.decision(g)) is not None:
            a = rng.choice(enabled(g, d))
            state, seat = g.state, d.seat
            library, knew = list(state.seats[seat].library), set(known_top(g, seat))
            asked = state.choice is not None and state.choice["seat"] == seat and bool(state.choice["seen"])
            assert PORT.apply(g, a).ok
            now = set(state.seats[seat].library)
            moved = any(o not in now and o not in knew for o in library)
            shown = state.choice is not None and state.choice["seat"] == seat and bool(state.choice["seen"]) \
                and not asked
            tally[(a.chance, moved or shown)] += 1
            if (moved or shown) and not a.chance:
                missed.append((i, a.id, a.label))
            if a.chance and not (moved or shown):
                over[a.kind] += 1
    print(f"\nchance census, 200 games: marked and moved or showed {tally[(True, True)]}; marked, nothing moved or "
          f"shown {tally[(True, False)]} {dict(over)}; unmarked, nothing {tally[(False, False)]}; "
          f"unmarked and moved {tally[(False, True)]}")
    assert not missed, missed[:10]
    assert tally[(True, True)] > 1000


def test_chance_marks_a_scry_the_refill_and_the_heuristic_sentrys_yes_but_not_its_play_or_a_declaration():
    g, ids = scry_waiting()
    assert all(not a.chance for a in PORT.legal(g, PORT.decision(g)))  # the scry's own answer shows nothing new
    pos = build(seat("ETHOS-7", hand=["Diagnostic Sweep", "Heuristic Sentry", "Patch"], compute=9), seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    by_source = {a.source: a.chance for a in enabled(g, PORT.decision(g)) if a.kind == "play"}
    assert by_source[pos["Diagnostic Sweep"]] and not by_source[pos["Heuristic Sentry"]]
    act(g, "play", pos["Heuristic Sentry"])
    answers = {a.label: a.chance for a in enabled(g, PORT.decision(g))}
    assert answers == {"Keep your hand": False, "Scrap Diagnostic Sweep from your hand": True,
                       "Scrap Patch from your hand": True}


# ── the view ─────────────────────────────────────────────────────────────────


def ids_in(value) -> set[str]:
    """Every core id written anywhere in a JSON value, keys included."""
    found = set()
    todo = [value]
    while todo:
        v = todo.pop()
        if isinstance(v, str):
            if CORE_ID.match(v):
                found.add(v)
        elif isinstance(v, dict):
            todo.extend(v.keys())
            todo.extend(v.values())
        elif isinstance(v, list):
            todo.extend(v)
    return found


def hidden_from(g: ClankersGame, seat: str) -> set[str]:
    """The ids of every card `seat` cannot see: the other hand beyond what it knows, both libraries beyond its own
    known top."""
    state = g.state
    other = "p2" if seat == "p1" else "p1"
    knows = set(g.known.get(seat, {}).get("hand", []))
    top = set(known_top(g, seat))
    return ({o for o in state.seats[other].hand if o not in knows} | set(state.seats[other].library)
            | {o for o in state.seats[seat].library if o not in top})


def test_no_view_of_20_games_names_a_hidden_card_or_its_id():
    views = 0
    for i in range(20):
        g = game(i)
        for _ in walk(g, random.Random(i)):
            for who in ("p1", "p2"):
                data = PORT.view(g, who).data
                assert not ids_in(data) & hidden_from(g, who)
                assert "rng" not in json.dumps(data) and "next_id" not in data
                views += 1
    assert views > 2000


def swap_hidden(g: ClankersGame, seat: str) -> core.State:
    """A state `seat` cannot tell from `g`'s: an unknown card of the other hand swapped with one of the other
    library of another name (ids move between slots), the other library and the seat's own library below its
    known top reordered, and two hidden cards of the seat's library renamed into each other (ids stay)."""
    s = core.clone(g.state)
    other = "p2" if seat == "p1" else "p1"
    theirs, mine = s.seats[other], s.seats[seat]
    knows = set(g.known.get(seat, {}).get("hand", []))
    i = next(i for i, o in enumerate(theirs.hand) if o not in knows)
    j = next(j for j, o in enumerate(theirs.library) if s.objects[o].card != s.objects[theirs.hand[i]].card)
    theirs.hand[i], theirs.library[j] = theirs.library[j], theirs.hand[i]
    s.objects[theirs.hand[i]].zone, s.objects[theirs.library[j]].zone = core.HAND, core.LIBRARY
    random.Random(1).shuffle(theirs.library)
    pinned = len(known_top(g, seat))
    rest = mine.library[pinned:]
    random.Random(2).shuffle(rest)
    mine.library[pinned:] = rest
    a, b = next((a, b) for a in rest for b in rest if s.objects[a].card != s.objects[b].card)
    s.objects[a].card, s.objects[b].card = s.objects[b].card, s.objects[a].card
    return s


def test_two_states_that_differ_only_in_hidden_cards_give_one_view():
    for i in (3, 6, 9):
        g = game(i)
        rng = random.Random(i)
        for _ in range(40):
            assert PORT.apply(g, rng.choice(enabled(g, PORT.decision(g)))).ok
        for who in ("p1", "p2"):
            twin = ClankersGame(swap_hidden(g, who), json.loads(json.dumps(g.known)))
            assert core.digest(twin.state) != core.digest(g.state)
            assert PORT.view(twin, who) == PORT.view(g, who)


def test_at_a_waiting_scry_only_the_seat_that_scries_sees_the_cards():
    g, ids = scry_waiting()
    seen = g.state.choice["seen"]
    mine, theirs = PORT.view(g, "p1").data, PORT.view(g, "p2").data
    assert [c["id"] for c in mine["choice"]["seen"]] == seen
    assert [c["id"] for c in mine["library_top"]] == seen
    assert "seen" not in theirs["choice"] and not ids_in(theirs) & set(seen) and theirs["library_top"] == []


def test_after_a_scry_the_seat_knows_the_cards_it_kept_on_top_in_order_until_they_leave():
    pos = build(seat("ETHOS-7", hand=["Diagnostic Sweep", "Heavy Assembly"], floor=["Plant Foreman"], compute=10,
                     library=["Apex Hulk", "Patch", "Heuristic Loop", "Bulwark Frame"] + ["Workshop Prototype"] * 10),
                seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    act(g, "play", pos["Diagnostic Sweep"])
    act(g, "choose", label="Keep Heuristic Loop, then Apex Hulk on top; scrap Patch")
    top = [g.state.objects[o].card for o in known_top(g, "p1")]
    assert top == ["Heuristic Loop", "Apex Hulk"] and g.state.choice is None
    assert [c["name"] for c in PORT.view(g, "p1").data["library_top"]] == top
    assert PORT.view(g, "p2").data["library_top"] == []
    act(g, "play", pos["Heavy Assembly"])  # Plant Foreman draws the known Heuristic Loop
    assert [g.state.objects[o].card for o in known_top(g, "p1")] == ["Apex Hulk"]


def test_the_kept_cards_are_the_cores_whatever_targets_the_caller_sends():
    """A caller that sends a scry's answer by id alone (as a server may) keeps what the seat saw,
    and targets naming other library cards teach the seat nothing (CLK-B1's verifier)."""
    def answer(targets):
        g, _ids = scry_waiting()
        acts = PORT.legal(g, PORT.decision(g))
        keep = next(a for a in acts if a.label.startswith("Keep") and len(a.targets) == 3)
        scrap_all = next(a for a in acts if a.targets == ())
        chosen = {"keep": keep, "scrap": scrap_all}[targets[0]]
        sent = targets[1](g, chosen)
        assert PORT.apply(g, dataclasses.replace(chosen, targets=sent)).ok
        return g, chosen

    g, keep = answer(("keep", lambda g, a: ()))
    assert known_top(g, "p1") == list(keep.targets)
    g, _scrap = answer(("scrap", lambda g, a: tuple(g.state.seats["p1"].library[3:5])))
    assert known_top(g, "p1") == [] and PORT.view(g, "p1").data["library_top"] == []


def test_a_transient_returned_to_hand_by_garbage_collector_is_named_in_the_other_seats_view():
    pos = build(seat("ETHOS-7", hand=["Garbage Collector"], scrap_heap=["Patch", "Heuristic Loop"], compute=5),
                seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    act(g, "play", pos["Garbage Collector"], targets=(pos["Patch"],))
    theirs = PORT.view(g, "p2").data
    assert theirs["other_hand"] == [{"id": pos["Patch"], "name": "Patch"}]
    assert g.known["p2"]["hand"] == [pos["Patch"]] and g.known["p1"]["hand"] == []
    assert PORT.view(g, "p1").data["other_hand"] == []  # p2's hand is empty, and p2 knows nothing of p1's library


def test_a_known_card_is_forgotten_once_it_leaves_the_hand():
    pos = build(seat("ETHOS-7", hand=["Garbage Collector"], scrap_heap=["Forge Stoke"], floor=["Bulwark Frame"],
                     compute=9), seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    act(g, "play", pos["Garbage Collector"], targets=(pos["Forge Stoke"],))
    assert g.known["p2"]["hand"] == [pos["Forge Stoke"]]
    act(g, "play", pos["Forge Stoke"])
    assert g.known["p2"]["hand"] == [] and PORT.view(g, "p2").data["other_hand"] == []


# ── facts, outcome, known lists ──────────────────────────────────────────────


def test_facts_are_the_cores_json_and_the_digest_reads_them():
    g = game(2)
    assert PORT.facts(g) == core.to_json(g.state)
    before = state_digest(g, PORT.facts(g))
    assert PORT.apply(g, enabled(g, PORT.decision(g))[0]).ok
    assert state_digest(g, PORT.facts(g)) != before


def test_outcome_on_a_finished_game_matches_the_core():
    for i in range(4):
        g = game(i)
        assert PORT.outcome(g) is None
        for _ in walk(g, random.Random(i)):
            pass
        r = core.outcome(g.state)
        assert PORT.outcome(g) == Outcome(r.winner, r.cause, r.turns) and PORT.decision(g) is None


def test_known_lists_are_each_seats_60_cards_by_name():
    g = game(1)  # p1 CLAN_forge, p2 CLAN_ethos
    lists = PORT.known_lists(g)
    assert lists == {"p1": sorted(deck(DECKS[0])[1]), "p2": sorted(deck(DECKS[1])[1])}
    assert all(len(v) == core.DECK_SIZE for v in lists.values())


# ── determinism ──────────────────────────────────────────────────────────────

_REPLAY = """
import random
from src.ai.clankers.port import PORT
from src.ai.core.fork import state_digest
from tests.ai.clankers.seeded import enabled, game

g, rng = game(13), random.Random(13)
digests = []
while (d := PORT.decision(g)) is not None:
    assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    digests.append(state_digest(g, PORT.facts(g)))
print(len(digests), *digests)
"""


def _run(code: str, hash_seed: str) -> str:
    run = subprocess.run([sys.executable, "-c", code], cwd=REPO, capture_output=True, text=True, check=True,
                         env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed})
    return run.stdout.strip().splitlines()[-1]


def test_a_seeded_game_through_the_port_replays_step_for_step_across_hash_seeds():
    one, two = _run(_REPLAY, "1"), _run(_REPLAY, "2")
    count, *digests = one.split()
    print(f"\nreplay of game 13 under PYTHONHASHSEED 1 and 2: {count} steps, final digests {digests[-1]} and "
          f"{two.split()[-1]}")
    assert one == two
    assert int(count) == len(digests) > 50


def test_a_game_through_the_port_never_calls_the_global_random(monkeypatch):
    def refuse(*args, **kwargs):
        raise AssertionError("the global random was called")

    for name in ("random", "randint", "randrange", "choice", "choices", "shuffle", "sample", "uniform",
                 "getrandbits", "seed", "gauss"):
        monkeypatch.setattr(random, name, refuse)
    for i in (0, 3):
        g = game(i)
        for _ in walk(g, random.Random(i)):
            pass
        assert PORT.outcome(g) is not None

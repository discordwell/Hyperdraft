"""The Cats port over the pure core, and the core's one trick decision that the port's bot shares."""
from __future__ import annotations

import dataclasses
import json
import os
import random
import subprocess
import sys
from collections import Counter
from pathlib import Path

from src.ai.cats.port import PORT, SEATS, CatsGame, printed
from src.ai.core.fork import state_digest
from src.ai.core.port import Decision
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C
from tests.ai.cats.seeded import CARD_ID, PAIRINGS, game, walk

REPO = Path(__file__).resolve().parents[3]
DECKS = (CATS_DECKS["Couch Empire"], CATS_DECKS["Naptime Tyrants"])


def claim_position() -> CatsGame:
    """Round 1: p2 Pounces Mister Whiskers 7, p1 holds The Brigadier 9 and a Snack pile of 4 (so Snack has no room)."""
    seats = ({"hand": ["The Brigadier", "Tabitha"],
              "snack": ["That One Thing Off The Counter", "The Whole Roast Chicken", ("Crumpet", 1), ("Tabitha", 1)]},
             {"hand": ["Biscuit"]})
    return CatsGame(C.position(DECKS, round=1, seats=seats, pounce="Mister Whiskers", seed=4))


def play(g: CatsGame, name: str) -> None:
    d = PORT.decision(g)
    action = next(a for a in PORT.legal(g, d) if a.label == name)
    assert PORT.apply(g, action).ok


# ── Step 1: the core's trick decision ──────────────────────────────────────


def test_decide_trick_names_every_trick_as_apply_resolves_it():
    rules = Counter()
    for i in range(100):
        a, b = PAIRINGS[i % len(PAIRINGS)]
        state, rng = C.new_game((CATS_DECKS[a], CATS_DECKS[b]), seed=i), random.Random(i)
        while C.to_move(state) is not None:
            action = rng.choice(C.legal_actions(state))
            call = None
            if state.phase == C.COUNTER:
                lead = state.lead
                hands = [len(s.hand) for s in state.seats]
                hands[lead] -= 1  # the Counter's card leaves its hand as the trick resolves
                call = C.decide_trick(state.spec(state.trick.pounce), state.spec(action.card), lead=lead,
                                      piles=(C.pile_cards(state, 0), C.pile_cards(state, 1)), hands=tuple(hands),
                                      printed=printed(state))
            step = C.apply(state, action)
            if call is not None:
                e = next(e for e in step.events if isinstance(e, C.TrickResolved))
                assert call == (e.rule, e.set_by, e.values, e.tie, e.winner, e.forfeit), (i, state.round)
                rules[e.rule if not e.forfeit else "forfeit"] += 1
            state = step.state
    # Every rule the served cards set is met: the four Categories, the Counter Moods' first tests and the Trinket
    # forfeit. No served Mood decides by highest Value first (CATS-10's retune); tests/test_cats_core.py holds it.
    assert {"Sleek", "Fluffy", "Scrappy", "Sneaky", "forfeit", C.LOWEST, C.FEWER_HAND, C.MORE_PILES,
            C.FEWER_PILES} <= set(rules), rules


def test_decide_trick_reads_only_its_numbers():
    whiskers, pomf = (C.spec_of(next(c for c in DECKS[0][1] if c.name == n)) for n in ("Mister Whiskers", "Empress Pomf"))
    fluffy_tie = C.CardSpec("Fluffy 9", C.CAT, 9, "Fluffy")
    # Under Fluffy a tie goes to the seat with fewer pile cards; seat 0 leads and Counters here.
    assert C.decide_trick(pomf, fluffy_tie, lead=0, piles=(2, 4), hands=(3, 3), printed=(False, False))[4] == 0
    assert C.decide_trick(pomf, fluffy_tie, lead=0, piles=(4, 2), hands=(3, 3), printed=(False, False))[4] == 1
    assert C.decide_trick(whiskers, pomf, lead=1, piles=(0, 0), hands=(4, 4), printed=(False, False))[:5] == (
        "Sleek", "Sleek", (7, 9), None, 1)


def test_decide_trick_reads_only_which_seat_has_more_pile_cards_and_more_cards_in_hand():
    # The contract the Regular bot's cached rows rest on (plans._Pair): any numbers give the answer their orders give.
    specs = list({c.name: C.spec_of(c) for _, cards in CATS_DECKS.values() for c in cards}.values())
    rng = random.Random(5)

    def order(pair):
        return (1, 0) if pair[0] > pair[1] else (0, 1) if pair[0] < pair[1] else (0, 0)

    for _ in range(5000):
        pounce, counter = rng.choice(specs), rng.choice(specs)
        lead, printed_ = rng.randrange(2), (rng.random() < 0.5, rng.random() < 0.5)
        piles, hands = (rng.randrange(19), rng.randrange(19)), (rng.randrange(8), rng.randrange(8))
        exact = C.decide_trick(pounce, counter, lead=lead, piles=piles, hands=hands, printed=printed_)
        by_order = C.decide_trick(pounce, counter, lead=lead, piles=order(piles), hands=order(hands), printed=printed_)
        assert (exact[0], exact[3], exact[4]) == (by_order[0], by_order[3], by_order[4]), (pounce.name, counter.name)


# ── Step 2: the port ───────────────────────────────────────────────────────


def test_a_new_game_waits_on_p2s_pounce_and_lists_its_hand_in_order():
    g = game(0)
    d = PORT.decision(g)
    assert d == Decision("p2", "main")
    actions = PORT.legal(g, d)
    hand = g.state.seats[1].hand
    assert [a.id for a in actions] == [f"play:{cid}" for cid in hand]
    assert [(a.kind, a.source, a.label, a.chance, a.disabled_reason) for a in actions] == [
        ("play_card", cid, g.state.spec(cid).name, False, None) for cid in hand]


def test_the_counter_is_respond_and_each_play_is_a_chance():
    g = claim_position()
    d = PORT.decision(g)
    assert d == Decision("p1", "respond")
    actions = PORT.legal(g, d)
    assert [a.label for a in actions] == ["The Brigadier", "Tabitha"]
    assert all(a.chance and a.kind == "play_card" for a in actions)


def test_a_claim_lists_every_pile_with_the_cores_reason_on_each_it_does_not_offer():
    g = claim_position()
    play(g, "The Brigadier")
    d = PORT.decision(g)
    assert d == Decision("p1", "choice")
    actions = PORT.legal(g, d)
    assert [a.id for a in actions] == ["claim:territory", "claim:nap", "claim:snack", "claim:attention"]
    assert [a.placement for a in actions] == ["pile_territory", "pile_nap", "pile_snack", "pile_attention"]
    assert all(a.kind == "choose_pile" and a.chance for a in actions)
    reasons = {a.placement: a.disabled_reason for a in actions}
    for pile in C.PILES:
        assert reasons[f"pile_{pile}"] == C.check(g.state, C.Action(C.CLAIM_PILE, 0, pile=pile))
    assert reasons == {"pile_territory": None, "pile_nap": None,
                       "pile_snack": "Your Snack has no room for 2 more cards.",
                       "pile_attention": "Attention takes a claim only when no other pile has room."}


def test_apply_refuses_a_disabled_action_with_its_reason_and_keeps_the_state_object():
    g = claim_position()
    play(g, "The Brigadier")
    state = g.state
    digest = g.digest
    snack = next(a for a in PORT.legal(g, PORT.decision(g)) if a.placement == "pile_snack")
    result = PORT.apply(g, snack)
    assert (result.ok, result.reason) == (False, snack.disabled_reason)
    assert g.state is state and g.digest == digest


def test_apply_takes_an_enabled_action_and_names_the_events():
    g = claim_position()
    play(g, "The Brigadier")
    nap = next(a for a in PORT.legal(g, PORT.decision(g)) if a.placement == "pile_nap")
    result = PORT.apply(g, nap)
    assert result.ok and result.events[0] == "Claimed" and "RoundEnded" in result.events
    assert g.state.seats[0].pile(C.NAP) and PORT.decision(g) == Decision("p1", "main")
    assert g.plays == [{"The Brigadier": 1}, {}]  # the Pounce was set by the position, not played here


def test_actions_are_hashable_json_and_stable_across_two_builds():
    for build in (claim_position, lambda: game(5)):
        first, second = build(), build()
        a1, a2 = PORT.legal(first, PORT.decision(first)), PORT.legal(second, PORT.decision(second))
        assert a1 == a2 and len({hash(a) for a in a1}) == len(a1)
        for a in a1:
            json.dumps(dataclasses.asdict(a))


def _visible(state: C.CatsState, me: int) -> set[str]:
    s, other = state.seats[me], state.seats[1 - me]
    seen = {*s.hand, *s.known, *(c for seat in state.seats for zone in (*seat.piles, *seat.attached) for c in zone),
            *(c for seat in state.seats for c in seat.discard), *state.trick.claim}
    seen |= {c for c in (state.trick.pounce, state.trick.counter) if c}
    assert not (seen & set(s.library)) and not (seen & set(other.library))
    return seen


def test_the_view_names_no_card_the_seat_cannot_see():
    checked = 0
    for i in range(20):
        g = game(i)
        for _ in walk(g, random.Random(i)):
            for me, seat in enumerate(SEATS):
                ids = set(CARD_ID.findall(PORT.view(g, seat).facts))
                assert ids <= _visible(g.state, me), (i, seat, ids - _visible(g.state, me))
                checked += 1
    assert checked > 1000


def test_two_states_that_differ_only_in_hidden_cards_give_one_view():
    for i in range(20):
        g = game(i)
        rng = random.Random(i)
        for n, _ in enumerate(walk(g, rng)):
            if n % 5:
                continue
            for seat in SEATS:
                other = CatsGame(g.state)
                PORT.redeal(other, seat, random.Random(n))
                assert PORT.view(other, seat) == PORT.view(g, seat)
                me = SEATS.index(seat)
                hidden = [g.state.seats[me].library, g.state.seats[1 - me].library, g.state.seats[1 - me].hand]
                moved = [other.state.seats[me].library, other.state.seats[1 - me].library,
                         other.state.seats[1 - me].hand]
                if sum(map(len, hidden)) > 3:
                    assert moved != hidden


def test_facts_are_the_cores_json():
    g = game(3)
    for _ in walk(g, random.Random(3)):
        assert PORT.facts(g) == C.to_json(g.state)
    assert PORT.facts(g) == C.to_json(g.state)


def test_outcome_on_a_finished_game_matches_the_core():
    causes = Counter()
    for i in range(36):
        g = game(i)
        assert PORT.outcome(g) is None
        for _ in walk(g, random.Random(i)):
            pass
        result, core = PORT.outcome(g), C.outcome(g.state)
        assert result.winner == (None if core.winner is None else SEATS[core.winner])
        assert result.turns == C.ROUNDS
        expected = ("higher total" if core.totals[0] != core.totals[1]
                    else "more Attention" if core.attention[0] != core.attention[1] else "draw")
        assert result.cause == expected
        causes[result.cause] += 1
    assert causes["higher total"] > 20


def test_known_lists_are_each_seats_deck_by_name():
    g = game(1)
    a, b = PAIRINGS[1]
    assert PORT.known_lists(g) == {"p1": [c.name for c in CATS_DECKS[a][1]], "p2": [c.name for c in CATS_DECKS[b][1]]}


_REPLAY = """
import random, sys
from src.ai.cats.port import PORT
from src.ai.core.fork import state_digest
from tests.ai.cats.seeded import game
g = game(11)
out = [state_digest(g, PORT.facts(g))]
rng = random.Random(11)
while (d := PORT.decision(g)) is not None:
    a = rng.choice([x for x in PORT.legal(g, d) if x.disabled_reason is None])
    assert PORT.apply(g, a).ok
    out.append(state_digest(g, PORT.facts(g)))
sys.stdout.write(str(len(out)) + " " + " ".join(out))
"""


def _run(code: str, hash_seed: str) -> str:
    run = subprocess.run([sys.executable, "-c", code], cwd=REPO, capture_output=True, text=True, check=True,
                         env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed})
    return run.stdout.strip().splitlines()[-1]


def test_a_seeded_game_through_the_port_replays_step_for_step_across_hash_seeds():
    one, two = _run(_REPLAY, "1"), _run(_REPLAY, "2")
    assert one == two
    count, *digests = one.split()
    assert int(count) == len(digests) > 20 and len(set(digests)) == len(digests)


def test_state_digest_reads_the_facts():
    g = game(2)
    before = state_digest(g, PORT.facts(g))
    d = PORT.decision(g)
    PORT.apply(g, PORT.legal(g, d)[0])
    assert state_digest(g, PORT.facts(g)) != before

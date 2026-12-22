"""The Cats pure core: one test per rule of src/engine/cats_core.py's docstring."""

from __future__ import annotations

import json
import os
import random
import subprocess
import sys

import pytest

import src.engine.cats_core as C
from src.cards.cats.CATS import ALL_CARDS
from src.cards.cats.CATS.decks import CATS_DECKS

CARDS: dict = {c.name: c for c in ALL_CARDS}  # card definitions, and the sample CardSpecs below
FILLER = "Toby the Tubster"  # Fluffy 1, no effect


def sample(name: str, *effects, kind: str = C.CAT, value: int = 5, category: str | None = "Sleek",
           sneaky: int | None = None, pile: str | None = None) -> C.CardSpec:
    """A test-only card with the given effects, usable by name in `table`."""
    if kind != C.CAT:
        category = None
    CARDS[name] = C.CardSpec(name, kind, value, category, sneaky, pile, tuple(effects))
    return CARDS[name]


# ── Building states by card name ────────────────────────────────────────────


def _names(data: dict, seat: int):
    """(name, owner) for every card a position's seat data names."""
    for key in ("hand", "library", "discard", *C.PILES):
        for entry in data.get(key, ()):
            yield (entry, seat) if isinstance(entry, str) else entry
    for names in (data.get("attached") or {}).values():
        for name in names:
            yield name, seat


def table(seats=({}, {}), *, round=1, pounce=None, commanders=(None, None), seed=0) -> C.CatsState:
    """A position whose decks are exactly the cards it names (plus each seat's `library`)."""
    decks = ([], [])
    for seat, data in enumerate(seats):
        for name, owner in _names(data, seat):
            decks[owner].append(CARDS[name])
    if pounce is not None:
        decks[1 - (0 if round % 2 else 1)].append(CARDS[pounce])
    pairs = tuple((CARDS[c] if c else None, d) for c, d in zip(commanders, decks))
    return C.position(pairs, round=round, seats=seats, pounce=pounce, seed=seed)


def card(state: C.CatsState, seat: int, name: str, where: str = "hand") -> str:
    zone = getattr(state.seats[seat], where) if where in ("hand", "library", "discard") else state.seats[seat].pile(where)
    return next(cid for cid in zone if state.spec(cid).name == name)


def play(state: C.CatsState, seat: int, name: str) -> C.Step:
    step = C.apply(state, C.Action(C.PLAY, seat, card=card(state, seat, name)))
    assert step.ok, step.reason
    return step


def first(events, kind):
    return next(e for e in events if isinstance(e, kind))


def resolve(pounce: str, counter: str, *, seats=({}, {}), **kw):
    """Round 1: seat 1 Pounces `pounce`, seat 0 Counters with `counter`. Returns (TrickResolved, step)."""
    s0 = {**seats[0], "hand": [counter, FILLER, *seats[0].get("hand", ())]}
    s1 = {**seats[1], "hand": [FILLER, *seats[1].get("hand", ())]}
    step = play(table((s0, s1), pounce=pounce, **kw), 0, counter)
    return first(step.events, C.TrickResolved), step


def deck_pairs(a: int, b: int):
    decks = list(CATS_DECKS.values())
    return decks[a], decks[b]


# ── Rules 1 and 2: seats, hands, rounds and the lead ────────────────────────


def test_a_new_game_deals_five_cards_to_each_seat_and_waits_on_seat_1s_pounce():
    state = C.new_game(deck_pairs(0, 1), seed=3)
    assert [len(s.hand) for s in state.seats] == [5, 5]
    assert [len(s.library) for s in state.seats] == [25, 25]
    assert (state.round, C.to_move(state)) == (1, (1, C.POUNCE))
    assert all(state.spec(c).name for s in state.seats for c in s.hand)


def test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first():
    state, rng = C.new_game(deck_pairs(2, 3), seed=5), random.Random(5)
    schedule = []
    while C.to_move(state) is not None:
        seat, phase = C.to_move(state)
        if phase == C.POUNCE:
            schedule.append((state.round, seat))
        if phase == C.COUNTER:
            assert seat == (0 if state.round % 2 else 1)
        state = C.apply(state, rng.choice(C.legal_actions(state))).state
    assert schedule == [(r, 1 if r % 2 else 0) for r in range(1, 10)]


# ── Rule 3: the Category rules and their ties ───────────────────────────────


def test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter():
    ev, _ = resolve("Duchess Velvet", "Mister Whiskers")  # Sleek 6 against 7
    assert (ev.rule, ev.values, ev.winner, ev.tie) == ("Sleek", (6, 7), 0, None)
    ev, _ = resolve("Mister Whiskers", "Crumpet")  # 7 against 4
    assert ev.winner == 1
    ev, _ = resolve("Mister Whiskers", "Biscuit")  # 7 against 7
    assert (ev.winner, ev.tie) == (0, "the Counter")


def test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter():
    ev, _ = resolve("Biscuit", "Crumpet")  # Fluffy 7 against 4
    assert (ev.rule, ev.winner) == ("Fluffy", 1)
    behind = ({"territory": ["Tabitha", "Crumpet"]}, {})
    ev, _ = resolve("Biscuit", "Mister Whiskers", seats=behind)  # 7 against 7; seat 0 holds more pile cards
    assert (ev.winner, ev.tie) == (1, "fewer pile cards")
    ev, _ = resolve("Biscuit", "Mister Whiskers", seats=({}, {"nap": ["Tabitha", "Crumpet"]}))
    assert (ev.winner, ev.tie) == (0, "fewer pile cards")
    ev, _ = resolve("Biscuit", "Mister Whiskers")
    assert (ev.winner, ev.tie) == (0, "the Counter")


def test_scrappy_lowest_value_wins_with_fluffys_ties():
    ev, _ = resolve("Gary Junior", "Tabitha")  # Scrappy 1 against 2
    assert (ev.rule, ev.winner) == ("Scrappy", 1)
    ev, _ = resolve("The Yowling Stranger", "Tabitha")  # 8 against 2
    assert ev.winner == 0
    ev, _ = resolve("One-Tooth Eduardo", "Crumpet", seats=({"snack": ["Tabitha"]}, {}))  # 4 against 4
    assert (ev.winner, ev.tie) == (1, "fewer pile cards")
    ev, _ = resolve("One-Tooth Eduardo", "Crumpet")
    assert (ev.winner, ev.tie) == (0, "the Counter")


def test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value():
    ev, _ = resolve("Whispertoes", "Sergeant Snuggles")  # hidden 9 against printed 8
    assert (ev.rule, ev.values, ev.winner) == ("Sneaky", (9, 8), 1)
    ev, _ = resolve("Whispertoes", "The Brigadier")  # 9 against 9
    assert (ev.winner, ev.tie) == (0, "the Counter")
    ev, _ = resolve("Madam Inkblot", "Knives")  # hidden 2 against hidden 6
    assert (ev.values, ev.winner) == ((2, 6), 0)


def test_a_pounce_with_no_category_sets_sleek_and_a_mood_is_worth_0():
    ev, _ = resolve("Tuna Can", "Tabitha")  # a Snack: Sleek, 1 against 2
    assert (ev.rule, ev.values, ev.winner) == ("Sleek", (1, 2), 0)
    ev, _ = resolve("The Quiet Interrogation", "Tuna Can")  # a Mood Pounce: Sleek, 0 against 1
    assert (ev.rule, ev.values, ev.winner) == ("Sleek", (0, 1), 0)


# ── Rules 4, 6 and 17: the Snack force and where a claim may go ─────────────


def test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply():
    ev, step = resolve("Tabitha", "Catnip Mouse")  # Sleek 2 against 2: the Counter's Snack wins
    claimed = first(step.events, C.Claimed)
    assert (ev.winner, claimed.pile, claimed.forced) == (0, C.SNACK, C.FORCED_BY_SNACK)
    assert claimed.points == 6 and len(step.state.seats[0].pile(C.SNACK)) == 2
    assert step.state.round == 2 and C.to_move(step.state) == (0, C.POUNCE)


def test_the_losers_snack_forces_nothing():
    ev, step = resolve("Tuna Can", "Tabitha")
    assert ev.winner == 0 and not any(isinstance(e, C.Claimed) for e in step.events)
    assert C.to_move(step.state) == (0, C.CLAIM)
    assert C.claim_piles(step.state) == ((C.TERRITORY, C.NAP, C.SNACK), None)


FULL = {"territory": ["Tabitha"] * 8, "nap": ["Crumpet"] * 6}


def test_snack_at_4_is_not_offered_to_a_free_claim_and_check_says_why():
    _, step = resolve("Tabitha", "Mister Whiskers", seats=({"snack": ["Tuna Can"] * 4}, {}))
    assert C.claim_piles(step.state) == ((C.TERRITORY, C.NAP), None)
    assert C.check(step.state, C.Action(C.CLAIM_PILE, 0, pile=C.SNACK)) == "Your Snack has no room for 2 more cards."
    assert "Attention" in C.check(step.state, C.Action(C.CLAIM_PILE, 0, pile=C.ATTENTION))


def test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card():
    # One-Tooth Eduardo sets Scrappy, so the Counter's Tuna Can 1 wins and its own Snack forces the claim.
    _, step = resolve("One-Tooth Eduardo", "Tuna Can", seats=({"snack": ["A Single Crumb"] * 4}, {}))
    claimed = first(step.events, C.Claimed)
    assert (claimed.pile, claimed.forced) == (C.SNACK, C.FORCED_BY_SNACK)
    assert len(step.state.seats[0].pile(C.SNACK)) == 6 and C.score(step.state, 0).snack == 6
    assert claimed.points == 6 - 12


def test_a_forced_claim_with_snack_full_goes_to_attention():
    _, step = resolve("One-Tooth Eduardo", "Tuna Can", seats=({"snack": ["A Single Crumb"] * 6}, {}))
    claimed = first(step.events, C.Claimed)
    assert (claimed.pile, claimed.forced, claimed.points) == (C.ATTENTION, C.FORCED_SNACK_FULL, 0)


# ── forced_claim: where a win would be claimed, asked before the card is played ──


def _counter_with(pounce: str, snack_pile: list[str] = (), hand: str = "Catnip Mouse") -> C.CatsState:
    """Round 1 at the Counter: seat 1 Pounced `pounce`; seat 0 holds `hand` and a filler."""
    return table(({"hand": [hand, FILLER], "snack": list(snack_pile)}, {"hand": [FILLER]}), pounce=pounce)


@pytest.mark.parametrize("snack_pile, pile", [([], C.SNACK), (["A Single Crumb"] * 4, C.SNACK),
                                              (["A Single Crumb"] * 6, C.ATTENTION)])
def test_forced_claim_of_a_counter_that_wins_is_the_claim_apply_makes(snack_pile, pile):
    state = _counter_with("Tabitha", snack_pile)  # Sleek 2 against Catnip Mouse 2: the Counter wins the tie
    mouse = card(state, 0, "Catnip Mouse")
    claimed = first(play(state, 0, "Catnip Mouse").events, C.Claimed)
    assert C.forced_claim(state, 0, mouse) == (claimed.pile, claimed.cards) == (pile, (state.trick.pounce, mouse))


def test_forced_claim_of_a_counter_that_loses_is_the_win_it_would_be_with_the_pounce_on_the_table():
    state = _counter_with("The Brigadier")  # Sleek 9: Catnip Mouse 2 loses the real trick
    mouse = card(state, 0, "Catnip Mouse")
    assert first(play(state, 0, "Catnip Mouse").events, C.TrickResolved).winner == 1
    assert C.forced_claim(state, 0, mouse) == (C.SNACK, (state.trick.pounce, mouse))


def test_forced_claim_after_a_trinket_pounce_claims_the_card_alone():
    state = play(table(({"hand": ["Catnip Mouse", FILLER]}, {"hand": ["Yarn Ball", FILLER]})), 1, "Yarn Ball").state
    mouse = card(state, 0, "Catnip Mouse")
    claimed = first(play(state, 0, "Catnip Mouse").events, C.Claimed)
    assert C.forced_claim(state, 0, mouse) == (claimed.pile, claimed.cards) == (C.SNACK, (mouse,))


def test_forced_claim_at_a_pounce_counts_a_second_copy_of_the_card_and_other_names_the_other_card():
    state = table(({"hand": [FILLER]}, {"hand": ["Catnip Mouse", "Tabitha"], "snack": ["A Single Crumb"] * 5}))
    mouse, tabitha = card(state, 1, "Catnip Mouse"), card(state, 1, "Tabitha")
    assert C.to_move(state) == (1, C.POUNCE)
    assert C.forced_claim(state, 1, mouse) == (C.ATTENTION, (mouse, mouse))  # Snack full: Attention
    assert C.forced_claim(state, 1, mouse, other=tabitha) == (C.ATTENTION, (mouse, tabitha))
    counter = _counter_with("Tabitha")
    assert C.forced_claim(counter, 0, card(counter, 0, "Catnip Mouse"), other=card(counter, 0, "Catnip Mouse")) == (
        C.SNACK, (card(counter, 0, "Catnip Mouse"),) * 2)


def test_forced_claim_of_a_card_that_is_not_a_snack_is_none_while_two_piles_have_room():
    state = _counter_with("Tabitha", hand="Mister Whiskers")
    assert C.forced_claim(state, 0, card(state, 0, "Mister Whiskers")) is None
    full = table(({"hand": ["Mister Whiskers", FILLER], "territory": ["Tabitha"] * 8, "snack": ["Tuna Can"] * 4},
                  {"hand": [FILLER]}), pounce="Tabitha")
    whiskers = card(full, 0, "Mister Whiskers")
    assert C.forced_claim(full, 0, whiskers) == (C.NAP, (full.trick.pounce, whiskers))  # only Nap has room


def test_no_room_anywhere_offers_only_attention_and_claims_it_at_once():
    seats = ({**FULL, "snack": ["Tuna Can"] * 4}, {})
    state = table(({**seats[0], "hand": ["Mister Whiskers", FILLER]}, {"hand": [FILLER]}), pounce="Tabitha")
    assert C._claim_piles(state, 0, card(state, 0, "Mister Whiskers"), 2) == ((C.ATTENTION,), C.FORCED_NO_ROOM)
    claimed = first(play(state, 0, "Mister Whiskers").events, C.Claimed)
    assert (claimed.pile, claimed.forced) == (C.ATTENTION, C.FORCED_NO_ROOM)


def test_one_pile_with_room_is_claimed_without_asking():
    _, step = resolve("Tabitha", "Mister Whiskers", seats=({"territory": ["Tabitha"] * 8, "snack": ["Tuna Can"] * 4}, {}))
    claimed = first(step.events, C.Claimed)
    assert (claimed.pile, claimed.forced, claimed.points) == (C.NAP, C.FORCED_ONE_PILE, 4)


def test_a_free_claim_with_two_piles_is_the_winners_choice():
    _, step = resolve("Tabitha", "Mister Whiskers")
    state = step.state
    assert C.legal_actions(state) == tuple(C.Action(C.CLAIM_PILE, 0, pile=p) for p in (C.TERRITORY, C.NAP, C.SNACK))
    after = C.apply(state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP))
    claimed = first(after.events, C.Claimed)
    assert (claimed.pile, claimed.points, claimed.forced) == (C.NAP, 4, None)
    assert after.state.round == 2


# ── Rule 5 and 15: scores ───────────────────────────────────────────────────


def test_pile_scores():
    state = table(({"territory": ["Tabitha"] * 6, "nap": ["Crumpet"] * 3, "snack": ["Tuna Can"] * 4,
                    "attention": ["Biscuit"] * 2, "marks": 1, "bonus": 3},
                   {"territory": ["Tabitha"] * 5, "snack": ["Tuna Can"] * 6}))
    assert C.score(state, 0) == C.Score(territory=11, nap=6, snack=12, bonus=3, attention=3, total=32)
    assert C.score(state, 1) == C.Score(territory=5, nap=0, snack=6, bonus=0, attention=0, total=11)


def test_nap_scores_2_a_card_with_no_separate_maximum():
    state = table(({"nap": ["Crumpet"] * 8}, {}))
    assert C.score(state, 0).nap == 16


# ── Rule 7: refill, the no-card forfeit and the reshuffle ───────────────────


def test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards():
    state = table(({"hand": ["Mister Whiskers"], "library": ["Crumpet"] * 7},
                   {"hand": [FILLER, "Biscuit"]}), pounce="Tabitha")
    won = play(state, 0, "Mister Whiskers")  # the trick is decided here; the claim is still owed
    assert won.state.phase == C.CLAIM and len(won.state.seats[0].hand) == 5
    kinds = [type(e) for e in won.events]
    assert kinds.index(C.TrickResolved) < kinds.index(C.Drew)
    drew = first(won.events, C.Drew)
    assert (drew.seat, drew.count, drew.cause) == (0, 5, "refill")
    after = C.apply(won.state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP)).state
    assert len(after.seats[0].hand) == 5 and len(after.seats[0].library) == 2
    assert [after.spec(c).name for c in after.seats[1].hand] == [FILLER, "Biscuit"]


def test_a_seat_with_no_card_at_all_loses_every_trick_left_and_no_card_moves():
    state = table(({"hand": ["Mister Whiskers"]}, {"hand": [FILLER, "Biscuit", "Crumpet"]}), pounce="Tabitha")
    step = C.apply(play(state, 0, "Mister Whiskers").state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP))
    forfeits = [e for e in step.events if isinstance(e, C.TrickResolved) and e.forfeit]
    assert [(e.round, e.winner, e.pounce, e.counter) for e in forfeits] == [(r, 1, None, None) for r in range(2, 10)]
    assert step.state.phase == C.OVER and C.outcome(step.state).winner == 0  # Nap 4 against 0
    assert len(step.state.seats[1].hand) == 3


def test_a_draw_from_an_empty_library_shuffles_the_discard_in_from_the_states_own_random():
    def after(seed):  # the refill, and so the shuffle, comes as the trick is decided
        state = table(({"hand": ["Mister Whiskers"], "discard": ["Crumpet", "Biscuit", "Tabitha"]},
                       {"hand": [FILLER, "Biscuit"]}), pounce="Tabitha", seed=seed)
        return play(state, 0, "Mister Whiskers")

    step = after(1)
    assert first(step.events, C.Shuffled) == C.Shuffled(0, 3)
    assert len(step.state.seats[0].hand) == 3 and step.state.seats[0].discard == ()
    assert step.state.rng == 1
    orders = {tuple(after(seed).state.seats[0].hand) for seed in range(8)}
    assert len(orders) > 1 and after(1).state == step.state


def _next_round_hand(step: C.Step, seat: int = 0) -> tuple[int, list]:
    """The seat's hand size once the next round has started, and the round's draws for it, in order."""
    state, events = step.state, list(step.events)
    if state.phase == C.CLAIM:  # the winner claims into Nap
        claim = C.apply(state, C.Action(C.CLAIM_PILE, state.trick.winner, pile=C.NAP))
        state, events = claim.state, events + list(claim.events)
    assert state.phase == C.POUNCE and any(isinstance(e, C.RoundEnded) for e in events)
    draws = [(e.cause, e.count) for e in events if isinstance(e, C.Drew) and e.seat == seat]
    return len(state.seats[seat].hand), draws


# CATS-7: a draw that reached a hand the trick emptied, before the round's end, stopped its refill; the seat
# then played one card a round. Each printed draw now adds to the refilled hand.


def test_a_behind_seat_whose_hand_the_round_empties_starts_the_next_round_with_a_full_hand_and_pillow_princess_card():
    state = table(({"hand": ["Tabitha"], "library": [FILLER] * 8, "nap": ["Pillow Princess"]},
                   {"hand": [FILLER], "territory": ["Crumpet"] * 4}), pounce="Biscuit")
    size, draws = _next_round_hand(play(state, 0, "Tabitha"))  # Biscuit 7 takes Tabitha 2; seat 0 is behind
    assert draws == [("refill", 5), ("Pillow Princess", 1)]
    assert size == 6


def test_a_last_card_that_loses_and_draws_leaves_a_full_hand_and_its_card():
    state = table(({"hand": ["Lord Tufts"], "library": [FILLER] * 8}, {"hand": [FILLER]}), pounce="Biscuit")
    size, draws = _next_round_hand(play(state, 0, "Lord Tufts"))
    assert draws == [("refill", 5), ("Lord Tufts", 1)]
    assert size == 6


@pytest.mark.parametrize("last, pounce, drawn", [
    ("The Whole Roast Chicken", "Tabitha", 2),          # a Snack: the claim is forced into Snack in the same apply
    ("The Magnificent Bartholomew", "Crumpet", 2),       # a free claim, into Nap
])
def test_an_on_enter_draw_into_a_hand_the_trick_emptied_adds_to_the_refill(last, pounce, drawn):
    state = table(({"hand": [last], "library": [FILLER] * 8}, {"hand": [FILLER]}), pounce=pounce)
    size, draws = _next_round_hand(play(state, 0, last))
    assert draws == [("refill", 5), (last, drawn)]
    assert size == 5 + drawn


def test_cinnamon_buns_draw_after_round_3_adds_to_a_hand_the_round_emptied():
    state = table(({"hand": ["Tabitha"], "library": [FILLER] * 8, "nap": ["Cinnamon Bun"]},
                   {"hand": [FILLER]}), round=3, pounce="Biscuit")
    size, draws = _next_round_hand(play(state, 0, "Tabitha"))
    assert draws == [("refill", 5), ("Cinnamon Bun", 1)]
    assert size == 6


# ── Rules 8 and 13: the end, and Attention breaking a tie ───────────────────


def _last_round(marks0: int = 0, marks1: int = 0):
    full = {**FULL, "snack": ["Tuna Can"] * 4}
    state = table(({**full, "hand": ["Mister Whiskers", FILLER], "marks": marks0},
                   {**full, "hand": [FILLER], "marks": marks1}), round=9, pounce="Tabitha")
    return play(state, 0, "Mister Whiskers")  # seat 0 wins; the claim can only go to Attention


def test_after_round_9_equal_totals_go_to_more_attention_then_a_draw():
    step = _last_round()
    assert step.state.phase == C.OVER and C.to_move(step.state) is None and C.legal_actions(step.state) == ()
    result = C.outcome(step.state)
    assert result == C.Outcome(winner=0, totals=(37, 37), attention=(2, 0))
    assert step.events[-1] == C.GameEnded(0, (37, 37), (2, 0))
    assert C.outcome(_last_round(marks1=3).state).winner == 1  # marks count as Attention
    assert C.outcome(_last_round(marks1=2).state).winner is None


def test_the_higher_total_wins():
    state = table(({"hand": ["Mister Whiskers", FILLER], "nap": ["Crumpet"] * 2},
                   {"hand": [FILLER], "territory": ["Tabitha"] * 2}), round=9, pounce="Tabitha")
    step = C.apply(play(state, 0, "Mister Whiskers").state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP))
    assert C.outcome(step.state) == C.Outcome(winner=0, totals=(8, 2), attention=(0, 0))


def test_outcome_is_none_while_the_game_is_played():
    assert C.outcome(C.new_game(deck_pairs(0, 1), seed=1)) is None


# ── Rule 11: Trinkets attach and forfeit ────────────────────────────────────


def test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone():
    state = table(({"hand": ["Tabitha", FILLER]}, {"hand": ["Yarn Ball", FILLER]}))
    step = play(state, 1, "Yarn Ball")
    assert step.state.seats[1].trinkets(C.TERRITORY) == (card(state, 1, "Yarn Ball"),)
    assert first(step.events, C.TrinketPlayed).attached and C.to_move(step.state) == (0, C.COUNTER)
    step = play(step.state, 0, "Tabitha")
    ev = first(step.events, C.TrickResolved)
    assert (ev.winner, ev.forfeit, ev.rule) == (0, True, None)
    step = C.apply(step.state, C.Action(C.CLAIM_PILE, 0, pile=C.TERRITORY))
    assert first(step.events, C.Claimed).cards == (card(state, 0, "Tabitha"),)


def test_a_trinket_counter_forfeits_to_the_pounce():
    _, step = resolve("Tabitha", "Sunbeam")
    ev = first(step.events, C.TrickResolved)
    assert (ev.winner, ev.forfeit) == (1, True)
    assert len(step.state.seats[0].trinkets(C.NAP)) == 1
    assert [step.state.spec(c).name for c in step.state.trick.claim] == ["Tabitha"]


def test_a_trinket_with_no_room_goes_to_the_discard():
    state = table(({"hand": ["Tabitha", FILLER]},
                   {"hand": ["Yarn Ball", FILLER], "attached": {C.TERRITORY: ["Yarn Ball", "Window Perch"]}}))
    step = play(state, 1, "Yarn Ball")
    played = first(step.events, C.TrinketPlayed)
    assert not played.attached and step.state.seats[1].discard == (played.card,)
    assert len(step.state.seats[1].trinkets(C.TERRITORY)) == 2


def test_two_trinkets_win_no_one_and_claim_nothing():
    state = table(({"hand": ["The Cardboard Box", FILLER]}, {"hand": ["Sunbeam", FILLER]}))
    step = play(play(state, 1, "Sunbeam").state, 0, "The Cardboard Box")
    ev = first(step.events, C.TrickResolved)
    assert (ev.winner, ev.forfeit) == (None, True) and not any(isinstance(e, C.Claimed) for e in step.events)
    assert step.state.round == 2 and sum(C.pile_cards(step.state, s) for s in (0, 1)) == 0


def test_a_hand_of_only_trinkets_always_has_a_legal_play():
    state = table(({"hand": ["Tabitha"]}, {"hand": ["Yarn Ball", "Sunbeam"]}))
    assert len(C.legal_actions(state)) == 2


def test_a_trinket_card_in_a_pile_is_a_plain_card():
    state = table(({"territory": ["Yarn Ball", "Window Perch", "Tabitha", "Crumpet", "Biscuit", FILLER]}, {}))
    assert C.score(state, 0).territory == 11


# ── Refusals ────────────────────────────────────────────────────────────────


def _refused(state, action, words):
    step = C.apply(state, action)
    assert not step.ok and step.state is state and step.events == ()
    assert words in step.reason and step.reason == C.check(state, action)


def test_a_refused_action_leaves_the_state_as_it_was_and_names_a_reason():
    state = table(({"hand": ["Mister Whiskers", FILLER]}, {"hand": [FILLER]}), pounce="Tabitha")
    whiskers = card(state, 0, "Mister Whiskers")
    _refused(state, C.Action(C.PLAY, 1, card=card(state, 1, FILLER)), "not your turn")
    _refused(state, C.Action(C.PLAY, 0, card="s1c00"), "not in your hand")
    _refused(state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP), "no trick to claim")
    claim = C.apply(state, C.Action(C.PLAY, 0, card=whiskers)).state
    _refused(claim, C.Action(C.PLAY, 0, card=card(claim, 0, FILLER)), "Claim a pile")
    _refused(claim, C.Action(C.CLAIM_PILE, 0, pile="sofa"), "no pile called")
    over = _last_round().state
    _refused(over, C.Action(C.PLAY, 1, card="s1c00"), "game is over")


def test_a_move_by_the_seat_that_does_not_owe_it_is_refused_in_a_players_words():
    # CATS-7: the reason named a seat number ("seat 1 is to play the Pounce").
    state = table(({"hand": [FILLER]}, {"hand": [FILLER]}))  # seat 1 owes the Pounce
    claim = play(table(({"hand": ["Mister Whiskers", FILLER]}, {"hand": [FILLER]}), pounce="Tabitha"),
                 0, "Mister Whiskers").state  # seat 0 owes the claim
    for at, action in ((state, C.Action(C.PLAY, 0, card=card(state, 0, FILLER))),
                       (state, C.Action(C.CLAIM_PILE, 0, pile=C.NAP)),
                       (claim, C.Action(C.CLAIM_PILE, 1, pile=C.NAP)),
                       (claim, C.Action(C.PLAY, 1, card=card(claim, 1, FILLER)))):
        reason = C.check(at, action)
        assert reason and "not your turn" in reason and "the other player" in reason
        assert "seat" not in reason.lower() and not any(ch.isdigit() for ch in reason), reason


# ── The state as JSON values ────────────────────────────────────────────────


def test_the_state_converts_to_json_values_and_equal_states_give_equal_values():
    def played(seed):
        state, rng = C.new_game(deck_pairs(4, 5), seed=seed), random.Random(seed)
        for _ in range(7):
            state = C.apply(state, rng.choice(C.legal_actions(state))).state
        return state

    a, b = played(11), played(11)
    assert a == b and C.to_json(a) == C.to_json(b)
    text = json.dumps(C.to_json(a), sort_keys=True)
    assert json.loads(text) == C.to_json(a)
    assert C.to_json(played(12)) != C.to_json(a)


@pytest.mark.parametrize("bad", [{"hand": ["Tabitha"], "sofa": []}, {"hand": ["The Brigadier", "The Brigadier"]}])
def test_position_refuses_what_it_cannot_build(bad):
    decks = ((None, [CARDS["Tabitha"], CARDS["The Brigadier"]]), (None, []))
    with pytest.raises(ValueError):
        C.position(decks, seats=(bad, {}))


# ── Step 3: each effect kind renders its words and does what they say ───────


def hand_size(step: C.Step, seat: int) -> int:
    return len(step.state.seats[seat].hand)


def claim(step: C.Step, pile: str) -> C.Step:
    after = C.apply(step.state, C.Action(C.CLAIM_PILE, step.state.trick.winner, pile=pile))
    assert after.ok, after.reason
    return after


LIBRARY = {"library": [FILLER] * 6}


def test_draw_n_on_win():
    spec = sample("Sample Win Draw", C.Triggered(C.WIN, C.DRAW, 2), value=9)
    assert C.render_text(spec) == "When this wins, draw 2 cards."
    _, step = resolve("Tabitha", "Sample Win Draw", seats=(LIBRARY, {}))
    assert hand_size(step, 0) == 1 + 2
    assert first(step.events, C.Drew) == C.Drew(0, 2, "Sample Win Draw", step.state.trick.counter)
    _, step = resolve("The Brigadier", "Sample Win Draw", seats=(LIBRARY, {}))  # 9 against 9: the Counter wins
    assert hand_size(step, 0) == 3


def test_draw_on_lose():
    spec = sample("Sample Lose Draw", C.Triggered(C.LOSE, C.DRAW), value=1)
    assert C.render_text(spec) == "When this loses, draw a card."
    ev, step = resolve("Tabitha", "Sample Lose Draw", seats=(LIBRARY, {}))
    assert ev.winner == 1 and hand_size(step, 0) == 1 + 1
    ev, step = resolve("Gary Junior", "Sample Lose Draw", seats=(LIBRARY, {}))  # Scrappy 1 against 1: it wins
    assert ev.winner == 0 and hand_size(step, 0) == 1


def test_draw_n_on_entering_a_named_pile():
    spec = sample("Sample Nap Draw", C.Triggered(C.ENTER, C.DRAW, 2, pile=C.NAP), value=9)
    assert C.render_text(spec) == "When this enters your Nap, draw 2 cards."
    _, step = resolve("Tabitha", "Sample Nap Draw", seats=(LIBRARY, {}))
    assert hand_size(step, 0) == 1
    assert hand_size(claim(step, C.NAP), 0) == 1 + 2
    assert hand_size(claim(step, C.TERRITORY), 0) == 1


def test_draw_at_round_start_if_behind():
    spec = sample("Sample Behind Commander", C.Triggered(C.ROUND_START, C.DRAW, if_behind=True), kind=C.COMMANDER, value=0)
    assert C.render_text(spec) == "Before each round, draw a card if behind."
    seats = ({"hand": ["Mister Whiskers", FILLER]}, {"hand": [FILLER, FILLER], **LIBRARY})
    state = table(seats, pounce="Tabitha", commanders=(None, "Sample Behind Commander"))
    step = claim(play(state, 0, "Mister Whiskers"), C.NAP)  # seat 0 now holds 2 pile cards, seat 1 none
    assert first(step.events, C.Drew) == C.Drew(1, 1, "Sample Behind Commander", None)
    assert hand_size(step, 1) == 3
    seats = ({"hand": [FILLER, FILLER]}, {"hand": ["Mister Whiskers", FILLER], **LIBRARY})
    state = table(seats, round=2, pounce="Tabitha", commanders=(None, "Sample Behind Commander"))
    step = claim(play(state, 1, "Mister Whiskers"), C.NAP)  # seat 1 leads and wins: not behind
    assert not any(isinstance(e, C.Drew) for e in step.events)


def test_draw_at_round_end_if_behind_counts_only_from_a_pile():
    spec = sample("Sample Round End Behind", C.Triggered(C.ROUND_END, C.DRAW, if_behind=True))
    assert C.render_text(spec) == "In your piles: after each round, draw a card if behind."
    seats = ({"hand": ["Mister Whiskers", FILLER]},
             {"hand": [FILLER, "Sample Round End Behind"], "territory": [("Sample Round End Behind", 0)], **LIBRARY})
    state = table(seats, pounce="Tabitha")
    step = claim(play(state, 0, "Mister Whiskers"), C.NAP)  # seat 1: 1 pile card against 2
    drew = [e for e in step.events if isinstance(e, C.Drew)]
    assert drew == [C.Drew(1, 1, "Sample Round End Behind", card(state, 1, "Sample Round End Behind", C.TERRITORY))]


def test_draw_at_the_end_of_named_rounds():
    spec = sample("Sample Rounds Three Six", C.Triggered(C.ROUND_END, C.DRAW, rounds=(3, 6)))
    assert C.render_text(spec) == "In your piles: after rounds 3 and 6, draw a card."
    for round_, draws in ((3, 1), (2, 0)):
        lead = 0 if round_ % 2 else 1
        seats = [{"hand": [FILLER, FILLER]}, {"hand": [FILLER, FILLER]}]
        seats[lead] = {"hand": ["Mister Whiskers", FILLER], "nap": ["Sample Rounds Three Six"], **LIBRARY}
        step = claim(play(table(tuple(seats), round=round_, pounce="Tabitha"), lead, "Mister Whiskers"), C.NAP)
        assert sum(e.count for e in step.events if isinstance(e, C.Drew)) == draws


def test_draw_on_a_pile_reaching_its_cap():
    spec = sample("Sample Fill Perch", C.Triggered(C.FILLS, C.DRAW, 2, pile=C.TERRITORY), kind=C.TRINKET, value=0,
                  pile=C.TERRITORY)
    assert C.render_text(spec) == "Attaches to your Territory. When full, draw 2 cards."
    commander = sample("Sample Fill Commander", C.Triggered(C.FILLS, C.DRAW, 2, pile=C.TERRITORY), kind=C.COMMANDER)
    assert C.render_text(commander) == "When your Territory fills, draw 2 cards."
    for held, draws in ((6, 2), (4, 0)):
        seats = ({"hand": ["Mister Whiskers", FILLER], "territory": [FILLER] * held,
                  "attached": {C.TERRITORY: ["Sample Fill Perch"]}, **LIBRARY}, {"hand": [FILLER]})
        step = claim(play(table(seats, pounce="Tabitha"), 0, "Mister Whiskers"), C.TERRITORY)
        assert sum(e.count for e in step.events if isinstance(e, C.Drew)) == draws


def test_attention_mark_on_entering_a_pile():
    spec = sample("Sample Territory Mark", C.Triggered(C.ENTER, C.MARK, pile=C.TERRITORY), value=9)
    assert C.render_text(spec) == "When this enters your Territory, gain 1 Attention."
    _, step = resolve("Tabitha", "Sample Territory Mark")
    after = claim(step, C.TERRITORY)
    assert after.state.seats[0].marks == 1 and C.score(after.state, 0).attention == 1
    assert claim(step, C.NAP).state.seats[0].marks == 0


def test_attention_mark_on_being_claimed_goes_to_the_claimer():
    spec = sample("Sample Claimed Mark", C.Triggered(C.CLAIMED, C.MARK), value=1)
    assert C.render_text(spec) == "When claimed, gain 1 Attention."
    _, step = resolve("Sample Claimed Mark", "Mister Whiskers")  # seat 1 plays it and loses; seat 0 claims it
    after = claim(step, C.NAP)
    assert [s.marks for s in after.state.seats] == [1, 0]


def test_attention_mark_on_each_claim():
    spec = sample("Sample Each Claim", C.Triggered(C.EACH_CLAIM, C.MARK), kind=C.TRINKET, value=0, pile=C.ATTENTION)
    assert C.render_text(spec) == "Attaches to your Attention. Whenever you claim a trick, gain 1 Attention."
    seats = ({"hand": ["Catnip Mouse", FILLER], "attached": {C.ATTENTION: ["Sample Each Claim"]}}, {"hand": [FILLER]})
    step = play(table(seats, pounce="Tabitha"), 0, "Catnip Mouse")  # a forced claim is a claim too
    assert first(step.events, C.Claimed).forced and step.state.seats[0].marks == 1


def test_score_bonus_on_win_shares_the_sentence_with_a_draw():
    spec = sample("Sample Win Points", C.Triggered(C.WIN, C.DRAW), C.Triggered(C.WIN, C.POINTS, 2), value=9)
    assert C.render_text(spec) == "When this wins, draw a card and gain 2 points."
    _, step = resolve("Tabitha", "Sample Win Points", seats=(LIBRARY, {}))
    assert step.state.seats[0].bonus == 2 and C.score(step.state, 0).total == 2
    assert first(step.events, C.Scored) == C.Scored(0, 2, "Sample Win Points", step.state.trick.counter)


def test_score_bonus_on_being_claimed():
    spec = sample("Sample Claimed Points", C.Triggered(C.CLAIMED, C.POINTS, 2), kind=C.SNACK_CARD, value=3)
    assert C.render_text(spec) == "When claimed, gain 2 points."
    _, step = resolve("Tabitha", "Sample Claimed Points")  # its own Snack forces the claim
    assert C.score(step.state, 0) == C.Score(territory=0, nap=0, snack=6, bonus=2, attention=0, total=8)


def test_score_bonus_at_the_end_while_a_pile_is_full():
    spec = sample("Sample Full Nap Bonus", C.Triggered(C.GAME_END, C.POINTS, 3, if_full=C.NAP))
    assert C.render_text(spec) == "In your piles: gain 3 points if your Nap ends the game full."
    full = table(({"territory": ["Sample Full Nap Bonus"], "nap": [FILLER] * 6}, {}))
    assert C.score(full, 0).bonus == 3
    assert C.score(table(({"territory": ["Sample Full Nap Bonus"], "nap": [FILLER] * 4}, {})), 0).bonus == 0
    assert C.score(table(({"hand": ["Sample Full Nap Bonus"], "nap": [FILLER] * 6}, {})), 0).bonus == 0


@pytest.mark.parametrize("rule, words, pounce, seats, winner, tie", [
    (C.CounterRule(C.LOWEST), "lowest Value wins", "The Brigadier", ({}, {}), 0, None),
    (C.CounterRule(C.HIGHEST), "highest Value wins", "The Brigadier", ({}, {}), 1, None),
    (C.CounterRule(C.HIGHEST), "highest Value wins", "The Quiet Interrogation", ({}, {}), 0, "the Counter"),
    (C.CounterRule(C.FEWER_HAND), "fewer cards in hand wins", "The Brigadier", ({}, {"hand": [FILLER]}), 0, None),
    (C.CounterRule(C.FEWER_HAND), "fewer cards in hand wins", "The Brigadier", ({"hand": [FILLER]}, {}), 1, None),
    (C.CounterRule(C.FEWER_HAND), "fewer cards in hand wins", "The Brigadier", ({}, {}), 0, "the Counter"),
    (C.CounterRule(C.MORE_PILES, C.HIGHEST), "more pile cards wins, then highest Value", "Tabitha",
     ({"nap": [FILLER]}, {}), 0, None),
    (C.CounterRule(C.MORE_PILES, C.HIGHEST), "more pile cards wins, then highest Value", "Tabitha",
     ({}, {}), 1, "highest Value"),
    (C.CounterRule(C.FEWER_PILES), "fewer pile cards wins", "The Brigadier", ({}, {"nap": [FILLER]}), 0, None),
    (C.CounterRule(C.FEWER_PILES), "fewer pile cards wins", "The Brigadier", ({"nap": [FILLER]}, {}), 1, None),
])
def test_a_counter_mood_rewrites_the_tricks_rule(rule, words, pounce, seats, winner, tie):
    spec = sample(f"Sample Mood {rule.test} {rule.then}", rule, kind=C.MOOD, value=0)
    assert C.render_text(spec) == f"As Counter: {words}."
    ev, _ = resolve(pounce, spec.name, seats=seats)
    assert (ev.rule, ev.set_by, ev.winner, ev.tie) == (rule.test, spec.name, winner, tie)


def test_a_mood_pounce_is_a_sleek_0_and_its_rule_does_nothing():
    sample("Sample Pounce Mood", C.CounterRule(C.LOWEST), kind=C.MOOD, value=0)
    ev, _ = resolve("Sample Pounce Mood", "Tabitha")
    assert (ev.rule, ev.values, ev.winner) == ("Sleek", (0, 2), 0)


def test_a_pile_cap():
    spec = sample("Sample Nap Commander", C.PileCap(C.NAP, 8), kind=C.COMMANDER)
    assert C.render_text(spec) == "Your Nap holds 8 cards."
    seats = ({"hand": ["Mister Whiskers", FILLER], "nap": [FILLER] * 6}, {"hand": [FILLER]})
    step = play(table(seats, pounce="Tabitha", commanders=("Sample Nap Commander", None)), 0, "Mister Whiskers")
    assert C.NAP in C.claim_piles(step.state)[0]
    assert C.score(claim(step, C.NAP).state, 0).nap == 16
    step = play(table(seats, pounce="Tabitha"), 0, "Mister Whiskers")
    assert C.NAP not in C.claim_piles(step.state)[0]
    trinket = sample("Sample Nap Trinket", C.PileCap(C.NAP, 8), C.PileScore(C.NAP, 1), kind=C.TRINKET, pile=C.NAP)
    assert C.render_text(trinket) == "Attaches to your Nap. It holds 8 cards. It scores +1."
    with_trinket = table(({"nap": [FILLER] * 6, "attached": {C.NAP: ["Sample Nap Trinket"]}}, {}))
    assert C.cap(with_trinket, 0, C.NAP) == 8 and C.score(with_trinket, 0).nap == 13


@pytest.mark.parametrize("effect, words, held, gain", [
    (C.PileScore(C.NAP, 1, per_card=True, most=3), "It scores +1 per card, at most +3.", 2, 2),
    (C.PileScore(C.NAP, 1, per_card=True, most=3), "It scores +1 per card, at most +3.", 5, 3),
    (C.PileScore(C.NAP, 1, at_least=4), "It scores +1 at 4+ cards.", 3, 0),
    (C.PileScore(C.NAP, 1, at_least=4), "It scores +1 at 4+ cards.", 4, 1),
    (C.PileScore(C.NAP, 1, below=5), "It scores +1 while under 5 cards.", 4, 1),
    (C.PileScore(C.NAP, 1, below=5), "It scores +1 while under 5 cards.", 6, 0),
])
def test_a_pile_score_change_while_attached(effect, words, held, gain):
    name = f"Sample Score {effect}"
    sample(name, effect, kind=C.TRINKET, pile=C.NAP)
    assert C.render_text(CARDS[name]) == f"Attaches to your Nap. {words}"
    state = table(({"nap": [FILLER] * held, "attached": {C.NAP: [name]}}, {}))
    assert C.score(state, 0).nap == 2 * held + gain
    as_card = table(({"nap": [FILLER] * (held - 1) + [name]}, {}))  # a Trinket card in a pile: a plain card
    assert C.score(as_card, 0).nap == 2 * held


def test_a_pile_score_per_card_of_a_category_and_per_card_while_under_a_count():
    yarn = sample("Sample Sleek Yarn", C.PileScore(C.TERRITORY, 1, category="Sleek"), kind=C.TRINKET, pile=C.TERRITORY)
    assert C.render_text(yarn) == "Attaches to your Territory. It scores +1 per Sleek card."
    state = table(({"territory": ["Tabitha", "Biscuit", "Crumpet"], "attached": {C.TERRITORY: [yarn.name]}}, {}))
    assert C.score(state, 0).territory == 3 + 2
    snack = sample("Sample Snack Commander", C.PileScore(C.SNACK, 1, per_card=True, below=5), kind=C.COMMANDER)
    assert C.render_text(snack) == "Your Snack scores +1 per card while under 5 cards."
    for held, points in ((4, 16), (6, 6)):
        state = table(({"snack": ["Tuna Can"] * held}, {}), commanders=(snack.name, None))
        assert C.score(state, 0).snack == points


def test_a_trinket_cap():
    spec = sample("Sample Trinket Commander", C.TrinketCap(3), kind=C.COMMANDER)
    assert C.render_text(spec) == "Each of your piles holds 3 Trinkets."
    seats = ({"hand": [FILLER, FILLER]},
             {"hand": ["Yarn Ball", FILLER], "attached": {C.TERRITORY: ["Yarn Ball", "Window Perch"]}})
    step = play(table(seats, commanders=(None, spec.name)), 1, "Yarn Ball")
    assert first(step.events, C.TrinketPlayed).attached and len(step.state.seats[1].trinkets(C.TERRITORY)) == 3
    step = play(table(seats), 1, "Yarn Ball")
    assert not first(step.events, C.TrinketPlayed).attached


def test_under_sneaky_a_seat_can_use_printed_values():
    spec = sample("Sample Printed Commander", C.SneakyPrinted(), kind=C.COMMANDER)
    assert C.render_text(spec) == "Under Sneaky, your cards use their printed Value."
    ev, _ = resolve("Whispertoes", "Sergeant Snuggles", commanders=(None, spec.name))  # the Pounce's 2, not 9
    assert (ev.values, ev.winner) == ((2, 8), 0)
    ev, _ = resolve("Knives", "Madam Inkblot", commanders=(spec.name, None))  # the Counter's 7, not 2
    assert (ev.values, ev.winner) == ((6, 7), 0)
    ev, _ = resolve("Knives", "Madam Inkblot")
    assert (ev.values, ev.winner) == ((6, 2), 1)


def test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there():
    spec = sample("Sample Peek", C.Triggered(C.WIN, C.PEEK), value=9)
    assert C.render_text(spec) == "When this wins, look at your opponent's hand."
    seats = ({"hand": ["Sample Peek", FILLER]}, {"hand": ["Biscuit", "Crumpet"]})
    state = table(seats, pounce="Tabitha")
    won = play(state, 0, "Sample Peek")
    other = state.seats[1].hand
    assert won.state.seats[0].known == other and first(won.events, C.Peeked).cards == other
    step = claim(won, C.NAP)
    assert step.state.seats[0].known == other
    after = play(play(step.state, 0, FILLER).state, 1, "Biscuit")  # round 2: seat 1 Counters with Biscuit
    assert after.state.seats[0].known == (card(state, 1, "Crumpet"),)


# ── Step 6: random legal play, determinism and purity ───────────────────────

DECK_NAMES = list(CATS_DECKS)
PAIRINGS = [(a, b) for a in DECK_NAMES for b in DECK_NAMES]  # all 36 ordered pairings
SEEDS_PER_PAIRING = 14  # 504 games


def _places(state: C.CatsState) -> list[str]:
    """Every card where it is: hands, libraries, discards, the trick, piles and attached Trinkets."""
    out: list[str] = []
    for s in state.seats:
        out += [*s.hand, *s.library, *s.discard, *(c for p in s.piles for c in p), *(c for p in s.attached for c in p)]
    t = state.trick
    if t.claim:
        out += t.claim
    elif t.pounce is not None and state.spec(t.pounce).kind != C.TRINKET:
        out.append(t.pounce)
    return out


def _an_illegal_action(state: C.CatsState, i: int) -> C.Action:
    seat, phase = C.to_move(state)
    other = state.seats[1 - seat]
    kind = i % 3
    if kind == 0:  # the wrong seat
        return C.Action(C.PLAY, 1 - seat, card=(other.hand or other.library)[0])
    if kind == 1 and phase != C.CLAIM:  # a card not in the mover's hand
        return C.Action(C.PLAY, seat, card=(other.hand or other.library)[0])
    offered = C.claim_piles(state)[0] if phase == C.CLAIM else ()
    return C.Action(C.CLAIM_PILE, seat, pile=next(p for p in C.PILES if p not in offered))


def _random_game(a: str, b: str, seed: int, check=None) -> tuple[C.CatsState, list]:
    state, rng, events = C.new_game((CATS_DECKS[a], CATS_DECKS[b]), seed), random.Random(seed), []
    i = 0
    while C.to_move(state) is not None:
        if check:
            check(state, i)
        actions = C.legal_actions(state)
        step = C.apply(state, rng.choice(actions))
        assert step.ok, step.reason
        state, i = step.state, i + 1
        events += step.events
    return state, events


def test_random_legal_play_always_ends_after_round_9_with_every_card_in_one_place():
    def check(state, i):
        every = sorted(C.card_id(seat, j) for seat in (0, 1) for j in range(len(state.seats[seat].deck)))
        assert sorted(_places(state)) == every
        for seat in (0, 1):
            piles = state.seats[seat].piles
            assert len(piles[0]) <= C.cap(state, seat, C.TERRITORY) and len(piles[1]) <= C.cap(state, seat, C.NAP)
            assert len(piles[2]) <= C.cap(state, seat, C.SNACK) + 1  # a forced claim may take Snack past its cap
        assert C.legal_actions(state)
        bad = _an_illegal_action(state, i)
        refused = C.apply(state, bad)
        assert not refused.ok and refused.reason and refused.state is state, bad

    games = 0
    for a, b in PAIRINGS:
        for seed in range(SEEDS_PER_PAIRING):
            state, events = _random_game(a, b, seed, check)
            assert state.phase == C.OVER and state.round == C.ROUNDS + 1
            result = C.outcome(state)
            scores = [C.score(state, s) for s in (0, 1)]
            assert result.totals == (scores[0].total, scores[1].total)
            assert result.attention == (scores[0].attention, scores[1].attention)
            assert events[-1] == C.GameEnded(result.winner, result.totals, result.attention)
            resolved = [e.round for e in events if isinstance(e, C.TrickResolved)]
            assert resolved == list(range(1, C.ROUNDS + 1))
            games += 1
    assert games >= 500


def test_same_seed_same_game_in_one_process():
    for a, b, seed in (("Couch Empire", "Greg's Diary", 4), ("Snack Rush", "Naptime Denial", 9)):
        first_run: list = []
        _random_game(a, b, seed, lambda s, i: first_run.append(s))
        second_run: list = []
        _random_game(a, b, seed, lambda s, i: second_run.append(s))
        assert first_run == second_run and len(first_run) > 18


_FINAL_STATE_SHA = """
import hashlib, random, sys
import src.engine.cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
decks = list(CATS_DECKS.values())
state, rng = C.new_game((decks[1], decks[4]), 17), random.Random(17)
while C.to_move(state) is not None:
    state = C.apply(state, rng.choice(C.legal_actions(state))).state
sys.stdout.write(hashlib.sha256(repr(state).encode()).hexdigest())
"""


def _run(code: str, **env) -> str:
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = subprocess.run([sys.executable, "-c", code], cwd=root, capture_output=True, text=True, check=True,
                         env={**os.environ, "PYTHONPATH": root, **env})
    return out.stdout.strip().splitlines()[-1]


def test_same_seed_same_game_across_processes_with_different_hash_seeds():
    one, two = _run(_FINAL_STATE_SHA, PYTHONHASHSEED="1"), _run(_FINAL_STATE_SHA, PYTHONHASHSEED="2")
    assert one == two and len(one) == 64


_ALONE = """
import importlib.util, random, sys
spec = importlib.util.spec_from_file_location("cats_core_alone", "src/engine/cats_core.py")
C = importlib.util.module_from_spec(spec)
sys.modules["cats_core_alone"] = C
spec.loader.exec_module(C)
deck = [C.CardSpec(f"Cat {i}", C.CAT, i % 10 + 1, "Sleek") for i in range(30)]
state, rng = C.new_game(((None, deck), (None, deck)), 3), random.Random(3)
while C.to_move(state) is not None:
    state = C.apply(state, rng.choice(C.legal_actions(state))).state
loaded = sorted(m for m in sys.modules if m == "src" or m.startswith("src."))
import src.engine.cats_core
print(loaded, "src.engine.cats" in sys.modules, C.outcome(state) is not None)
"""


def test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine():
    # Loaded from its file, the core plays a whole game with nothing from src imported; imported as
    # src.engine.cats_core, it does not load src.engine.cats.
    assert _run(_ALONE) == "[] False True"


_IMPORTED = """
import random, sys
import src.engine.cats_core as C
deck = [C.CardSpec(f"Cat {i}", C.CAT, i % 10 + 1, "Sleek") for i in range(30)]
state, rng = C.new_game(((None, deck), (None, deck)), 3), random.Random(3)
while C.to_move(state) is not None:
    state = C.apply(state, rng.choice(C.legal_actions(state))).state
print(sorted(m for m in sys.modules if m == "src" or m.startswith("src.")), C.outcome(state) is not None)
"""


def test_importing_the_core_and_playing_a_game_loads_no_other_module_of_src():
    # src/engine/__init__.py loads its names when they are first read, so the core's import brings in no
    # interceptor engine (it loaded game, pipeline and 40 more modules of src before).
    assert _run(_IMPORTED) == "['src', 'src.engine', 'src.engine.cats_core'] True"


def test_apply_never_changes_the_state_it_is_given():
    state, rng = C.new_game(deck_pairs(0, 2), seed=21), random.Random(21)
    while C.to_move(state) is not None:
        before = json.dumps(C.to_json(state), sort_keys=True)
        step = C.apply(state, rng.choice(C.legal_actions(state)))
        assert json.dumps(C.to_json(state), sort_keys=True) == before
        state = step.state

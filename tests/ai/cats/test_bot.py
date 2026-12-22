"""The Regular Cats bot: legal, deterministic, blind to what its seat cannot see, and playing cats.md §2's lines."""
from __future__ import annotations

import random
from itertools import combinations

import pytest

from src.ai.cats import plans
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame
from src.ai.core.bench import RandomLegal
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C
from tests.ai.cats.seeded import game


def play_out(g: CatsGame, bots: dict) -> list[str]:
    """Play `g` to its end; check every bot choice is an enabled action; return the action ids taken."""
    taken = []
    while (d := PORT.decision(g)) is not None:
        action = bots[d.seat].decide(g, d, PORT)
        assert action in [a for a in PORT.legal(g, d) if a.disabled_reason is None], (d, action)
        assert PORT.apply(g, action).ok
        taken.append(action.id)
    return taken


def regular(seat: str, seed: int = 0) -> Bot:
    return Bot(seat, "regular", bot_rng(seed))


@pytest.mark.parametrize("seat", SEATS)
def test_every_choice_is_legal_over_50_games_in_either_seat(seat):
    for i in range(50):
        other = "p2" if seat == "p1" else "p1"
        bots = {seat: regular(seat), other: RandomLegal(other, random.Random(i))}
        assert len(play_out(game(i), bots)) >= 18
        assert len(play_out(game(i + 50), {s: regular(s) for s in SEATS})) >= 18


def test_the_same_seed_gives_the_same_choices():
    for i in range(10):
        runs = [play_out(game(i), {"p1": regular("p1", i), "p2": RandomLegal("p2", random.Random(i))}) for _ in range(2)]
        assert runs[0] == runs[1]


def test_an_unknown_difficulty_is_refused():
    with pytest.raises(ValueError, match="ultra"):
        Bot("p1", "ultra", bot_rng(0))


def states_by_kind(per_kind: int) -> dict[str, list[CatsGame]]:
    """Mid-game positions of seeded random games, `per_kind` at each decision kind with a choice to make."""
    found: dict[str, list[CatsGame]] = {"main": [], "respond": [], "choice": []}
    i = 0
    while min(map(len, found.values())) < per_kind:
        g, rng = game(1000 + i), random.Random(i)
        while (d := PORT.decision(g)) is not None:
            enabled = [a for a in PORT.legal(g, d) if a.disabled_reason is None]
            if len(enabled) > 1 and g.state.round > 1 and len(found[d.kind]) < per_kind and rng.random() < 0.3:
                found[d.kind].append(CatsGame(g.state))
            assert PORT.apply(g, rng.choice(enabled)).ok
        i += 1
    return found


def test_two_true_states_with_one_view_get_one_choice():
    # CORE-3's test (e) on Cats: the hidden cards dealt again from another seed change nothing the seat sees,
    # so they may change nothing it chooses.
    moved = 0
    for kind, games in states_by_kind(50).items():
        for k, g in enumerate(games):
            d = PORT.decision(g)
            other = CatsGame(g.state)
            PORT.redeal(other, d.seat, random.Random(10_000 + k))
            assert PORT.view(other, d.seat) == PORT.view(g, d.seat)
            moved += other.state != g.state
            assert regular(d.seat).decide(other, d, PORT) == regular(d.seat).decide(g, d, PORT), (kind, k)
    assert moved >= 140  # nearly every redeal moved a hidden card


# ── cats.md §2's lines, each in a position built with cats_core.position ──


DECKS = {name: CATS_DECKS[name] for name in CATS_DECKS}


def at(seat0: str, seat1: str, *, round: int, seats, pounce: str | None = None) -> CatsGame:
    return CatsGame(C.position((DECKS[seat0], DECKS[seat1]), round=round, seats=seats, pounce=pounce))


def choice(g: CatsGame) -> str:
    d = PORT.decision(g)
    return regular(d.seat).decide(g, d, PORT).label


def test_counter_with_the_cheapest_card_that_wins():
    # Line 26. Crumpet 4 Pounced under Sleek: The Brigadier 9 and Duchess Velvet 6 both win; Velvet is cheaper to spend.
    g = at("Couch Empire", "Naptime Tyrants", round=1, pounce="Crumpet",
           seats=({"hand": ["The Brigadier", "Duchess Velvet", "Tabitha"]}, {"hand": ["Biscuit"]}))
    assert choice(g) == "Duchess Velvet"


def test_counter_ties_under_sleek_with_the_matching_value():
    # Line 26. Under Sleek a tie goes to the Counter: Mister Whiskers 7 takes Mister Whiskers 7; The Brigadier stays.
    g = at("Couch Empire", "Couch Empire", round=1, pounce="Mister Whiskers",
           seats=({"hand": ["The Brigadier", "Mister Whiskers", "Tabitha"]}, {"hand": ["Biscuit"]}))
    assert choice(g) == "Mister Whiskers"


def test_a_counter_keeps_the_low_scrappy_card_for_its_next_pounce():
    # The hand plan: the lead Counters now and Pounces next round. Under Scrappy (The Yowling Stranger 8)
    # Gary Junior 1, Tabitha 2 and Crumpet 4 all win; Gary Junior is the hand's best Pounce (line 33), so a
    # cheaper winner is spent.
    g = at("Shadow Cats", "Couch Empire", round=1, pounce="The Yowling Stranger",
           seats=({"hand": ["Gary Junior", "Crumpet", "Tabitha", "Mister Whiskers", "One-Tooth Eduardo"]},
                  {"hand": ["Biscuit"]}))
    assert choice(g) == "Tabitha"


def test_the_plan_of_a_hand_is_its_best_assignment_to_the_rounds_left():
    # plans.plan and plans.rest_plans against every assignment of cards to Pounce and Counter rounds.
    def every(cards, pounces, counters):
        best, idx = 0.0, range(len(cards))
        for chosen in combinations(idx, pounces):
            rest = [i for i in idx if i not in chosen]
            for kept in combinations(rest, min(counters, len(rest))):
                best = max(best, sum(cards[i][0] for i in chosen) + sum(cards[i][1] for i in kept))
        return best

    rng = random.Random(7)
    for _ in range(3000):
        n = rng.randint(1, 7)
        cards = [(rng.choice([0.0, 0.4, rng.random()]), rng.choice([0.0, 0.4, rng.random()])) for _ in range(n)]
        rounds = rng.randint(0, n)
        pounces = rng.randint(0, rounds)
        assert plans.plan(cards, pounces, rounds - pounces) == pytest.approx(every(cards, pounces, rounds - pounces))
        rounds = rng.randint(0, n - 1)
        pounces = rng.randint(0, rounds)
        rest = plans.rest_plans(cards, pounces, rounds - pounces)
        for i in range(n):
            others = cards[:i] + cards[i + 1:]
            assert rest[i] == pytest.approx(every(others, pounces, rounds - pounces))


def test_packed_counts_give_the_plain_count_of_the_cards_a_row_marks():
    state = game(3).state
    pair = plans._pair(state, 0, (False, False))
    rng = random.Random(3)
    for _ in range(300):
        cards = rng.sample(sorted(pair.bit), rng.randint(0, len(pair.bit)))
        key = rng.choice(sorted(pair.packed))
        packed = sum(pair.bit[cid] for cid in cards)
        for row, plain in zip(pair.packed[key], (pair.beats_pounce[key], pair.counters[key])):
            assert pair.dot(packed, row) == sum(plain[pair.slot[cid]] for cid in cards)


def test_a_lost_trick_throws_the_cheapest_card_and_one_that_draws_on_its_loss_among_equals():
    # Line 30. Nothing beats Bartholomew 10. Marshmallow and Lord Tufts are both 3s, worth the same as Counters;
    # Lord Tufts draws a card when he loses.
    g = at("Couch Empire", "Naptime Tyrants", round=1, pounce="The Magnificent Bartholomew",
           seats=({"hand": ["Sergeant Snuggles", "Marshmallow", "Lord Tufts"]}, {"hand": ["Biscuit"]}))
    assert choice(g) == "Lord Tufts"


def test_a_low_scrappy_pounce_once_the_zeros_are_gone():
    # Line 33. Couch Empire's Moods and Trinkets are all in piles; Gary Junior 1 under Scrappy cannot lose.
    g = at("Couch Empire", "Shadow Cats", round=9, seats=(
        {"hand": ["Tabitha", "Crumpet"],
         "territory": ["The Cardboard Box", "The Stolen Hair Tie", ("The Alley Phantom", 1), ("Princess Mayhem the Fourth", 1)],
         "nap": ["The Quiet Interrogation", "Sudden Suspicion", "Aggressive Loafing", "Yarn Ball", "Window Perch",
                 "The Heated Blanket"]},
        {"hand": ["Gary Junior", "Empress Pomf", "Mister Whiskers"]}))
    assert choice(g) == "Gary Junior"


def test_never_a_pounce_that_the_own_snack_at_4_would_force():
    # Line 43, play note line 160. The other seat holds only Tabitha 2 and Trinkets, so That One Thing 3 would
    # win every trick, but a win with the own Snack goes into Snack at 4 for -6. Tabitha 2 loses only to a tied 2.
    keep = ["Tabitha", "Yarn Ball", "The Stolen Hair Tie", "Window Perch"]
    rest = [cd.name for cd in DECKS["Couch Empire"][1]]
    for name in keep + ["Crumpet", "Biscuit"]:
        rest.remove(name)
    g = at("Couch Empire", "Snack Rush", round=9, seats=(
        {"hand": keep[:2], "library": keep[2:], "territory": rest},
        {"hand": ["That One Thing Off The Counter", "Tabitha"],
         "snack": ["The Whole Roast Chicken", "The Disputed Slice of Cheese", ("Crumpet", 0), ("Biscuit", 0)]}))
    assert choice(g) == "Tabitha"
    unguarded = C.position((DECKS["Couch Empire"], DECKS["Snack Rush"]), round=9, seats=(
        {"hand": keep[:2], "library": keep[2:], "territory": rest + ["Crumpet", "Biscuit"]},
        {"hand": ["That One Thing Off The Counter", "Tabitha"]}))
    assert choice(CatsGame(unguarded)) == "That One Thing Off The Counter"  # with Snack empty, the 3 is the Pounce


def claim_after(seat0: str, seat1: str, *, round: int, seats, pounce: str, counter: str) -> CatsGame:
    """The trick played out: `pounce` laid by the non-lead, `counter` answered by the lead; the winner owes a claim."""
    g = at(seat0, seat1, round=round, seats=seats, pounce=pounce)
    lead = g.state.lead
    cid = next(c for c in g.state.seats[lead].hand if g.state.spec(c).name == counter)
    step = C.apply(g.state, C.Action(C.PLAY, lead, card=cid))
    assert step.ok and step.state.phase == C.CLAIM
    return CatsGame(step.state)


def test_bartholomew_is_claimed_into_nap():
    # Play note line 155. Nap +4 and two cards drawn; Territory +2. Snack is at 4, so not offered.
    g = claim_after("Couch Empire", "Naptime Tyrants", round=7, pounce="The Magnificent Bartholomew", counter="Crumpet",
                    seats=({"hand": ["Crumpet", "Tabitha", "Biscuit"],
                            "territory": ["The Brigadier", "Sergeant Snuggles", ("Toby the Tubster", 1), ("Tabitha", 1)],
                            "nap": ["Empress Pomf", "Mister Whiskers", ("Crumpet", 1), ("Cinnamon Bun", 1)]},
                           {"hand": ["Biscuit", "Duchess Velvet", "Pillow Princess"],
                            "snack": ["That One Thing Off The Counter", "The Whole Roast Chicken", ("Lord Tufts", 0),
                                      ("The Yowling Stranger", 0)]}))
    assert choice(g) == "Nap"


def test_a_first_free_claim_goes_to_snack():
    # Lines 40-41. Snack +6, Nap +4, Territory +2, and Snack pays +6 twice.
    g = claim_after("Couch Empire", "Naptime Tyrants", round=1, pounce="Sergeant Snuggles", counter="Crumpet",
                    seats=({"hand": ["Crumpet", "Tabitha", "Biscuit", "Lord Tufts", "Marshmallow"]},
                           {"hand": ["Tabitha", "Toby the Tubster", "The Brigadier", "Crumpet"]}))
    assert g.state.trick.winner == 1 and choice(g) == "Snack"


def test_nap_when_snack_is_at_4():
    # Line 40. Snack takes no free claim at 4; Nap +4 beats Territory +2 until Territory's third claim.
    g = claim_after("Naptime Denial", "Naptime Tyrants", round=5, pounce="Biscuit", counter="Crumpet",
                    seats=({"hand": ["Crumpet", "Knives"],
                            "territory": ["The Brigadier", "Sergeant Snuggles", ("Tabitha", 1), ("Toby the Tubster", 1)]},
                           {"hand": ["Mister Whiskers", "Duchess Velvet"],
                            "snack": ["The Whole Roast Chicken", "That One Thing Off The Counter", ("Tuna Can", 0),
                                      ("A Single Crumb", 0)]}))
    assert choice(g) == "Nap"


def test_territorys_third_claim_pays_seven():
    # Line 40. The last claim: Territory goes from 4 to 6 cards and gains its +5, so +7; Nap would add 4.
    g = claim_after("Couch Empire", "Naptime Tyrants", round=9, pounce="Crumpet", counter="Biscuit",
                    seats=({"hand": ["Biscuit", "Tabitha"],
                            "territory": ["Sergeant Snuggles", "The Brigadier", ("Tabitha", 1), ("Toby the Tubster", 1)],
                            "nap": ["Empress Pomf", "Mister Whiskers", ("Biscuit", 1), ("Sergeant Snuggles", 1)],
                            "snack": ["The Whole Roast Chicken", "That One Thing Off The Counter", ("Mister Whiskers", 1),
                                      ("The Yowling Stranger", 1)]},
                           {"hand": ["Pillow Princess"],
                            "territory": ["Empress Pomf", "Duchess Velvet", ("Lord Tufts", 0), ("Crumpet", 0)]}))
    assert choice(g) == "Territory"


def test_a_claim_keeps_the_own_snack_below_4_while_the_hand_holds_own_snacks():
    # Line 43. Snack at 2: a claim there scores +6 now, but then each own Snack in hand that wins a later trick
    # is forced into Snack at 4 for -6. With three in hand, Nap's +4 is worth more; with none, Snack's +6 is.
    def claim_at(hand):
        return claim_after("Snack Rush", "Couch Empire", round=3, pounce="Duchess Velvet",
                           counter="The Brigadier",
                           seats=({"hand": ["The Brigadier", *hand],
                                   "snack": ["Tabitha", ("Tabitha", 1)], "nap": ["Crumpet", ("Crumpet", 1)]},
                                  {"hand": ["Biscuit", "Lord Tufts"]}))

    snacks = claim_at(["The Whole Roast Chicken", "That One Thing Off The Counter", "Catnip Mouse"])
    assert choice(snacks) == "Nap"
    cats = claim_at(["Mister Whiskers", "Duchess Velvet", "The Bedraggled Earl"])
    assert choice(cats) == "Snack"

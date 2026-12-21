"""The Cats wiki: the manual, the glossary, every served card and the six decks, built from the code.

`build()` reads, at request time:

- the core, `src/engine/cats_core.py` (`C` below): its rules and its constants;
- the served decks, `CATS_DECKS` (`src/cards/cats/CATS/decks.py`), and the card lists of the
  CATS set, whose modules key each card as the census does (`CardKey(module, name)`);
- each card's printed rules text (`card.text`, rendered by the core from the card's effects) and its
  flavor (`card.flavor`).

Every number the manual and the glossary state comes through a `{NAME}` slot (`render.py`), filled by
`constants()`:

- `ROUNDS`, `HAND_SIZE`, `TRINKETS_PER_PILE`: the core's names of the same name.
- `TERRITORY_CAP`, `NAP_CAP`, `SNACK_CAP`: `C.CAPS`, each pile's cap.
- The scoring numbers. `C._pile_points` writes them as literals, so they are measured: `C.score` on
  positions built with `C.position`, the filler card the card tests use (Toby the Tubster, no effect)
  in one pile and no Commander, at every count from 1 card up to the pile's cap (Snack one past it,
  where a forced claim takes it). `TERRITORY_PER_CARD` is what one card scores; `TERRITORY_BONUS_AT`
  is the first count that scores more than that much a card, and `TERRITORY_BONUS` the extra it
  scores there. `NAP_PER_CARD` is one card's points. `SNACK_PER_CARD` is one card's points;
  `SNACK_FULL_AT` is the first count that scores less than that much a card, and
  `SNACK_PER_CARD_FULL` what each card scores from there. `scoring()` refuses a pile whose points do
  not have the shape the sentences state, so a change of shape stops the page, not only its numbers.
- `MOOD_VALUE`: the Value every served Mood's spec holds (`spec_of(card).value`).
- `DECK_SIZE`: the cards in each served deck, its Commander apart.

The six checks of PLAN 3.5, for Cats:

1. and 2. `tests/cards/cats/test_cats_cards_wiki.py::test_every_served_card_does_what_its_page_says`:
   `census(build(), tests/cards/cats) == []`.
3. The verb floor runs inside each card behavior test in `tests/cards/cats/` as it passes.
4. Rendered text: `tests/cards/cats/test_cats_cards_text.py::test_card_text_is_its_rendered_rules_and_its_flavor_is_apart`
   (every card prints `render_text` of the effects the core runs), and the core's one test per effect
   kind in `tests/test_cats_core.py` (from `test_draw_n_on_win` to `test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there`),
   each of which checks an effect's words and what it does.
5. The fire census: the Hard ladder run (`scripts/ladder.py run --game cats --a hard --b hard`).
6. `tests/cards/cats/test_cats_cards_wiki.py::test_every_manual_and_glossary_entry_names_a_collected_test`:
   `proof_faults(build()) == []`.

The glossary holds every term of the board's glossary (`CATS_GLOSSARY` in `frontend/src/draft/cats.ts`,
which `games/cats.tsx` reads) with the same sentence, which `test_cats_cards_wiki.py` checks, plus terms
the card texts and the manual use.
The page is served at `/api/wiki/cats` and drawn at `/draft/cats/wiki`.
"""

from __future__ import annotations

from collections import Counter

import src.engine.cats_core as C
from src.cards.cats.CATS import (
    ALL_CARDS,
    commanders,
    fluffy_cats,
    moods,
    scrappy_cats,
    sleek_cats,
    snacks,
    sneaky_cats,
    trinkets,
)
from src.cards.cats.CATS.decks import CATS_DECKS

from . import render, schema

FILLER = "Toby the Tubster"  # Fluffy 1, no effect: the card tests' filler

_LISTS = (
    (commanders, commanders.COMMANDERS), (sleek_cats, sleek_cats.SLEEK_CATS),
    (fluffy_cats, fluffy_cats.FLUFFY_CATS), (scrappy_cats, scrappy_cats.SCRAPPY_CATS),
    (sneaky_cats, sneaky_cats.SNEAKY_CATS), (moods, moods.MOODS), (snacks, snacks.SNACKS),
    (trinkets, trinkets.TRINKETS),
)
_MODULE = {card.name: module.__name__ for module, cards in _LISTS for card in cards}
_CARDS = {card.name: card for card in ALL_CARDS}

_CORE = "tests/test_cats_core.py::"
_WIKI = "tests/cards/cats/test_cats_cards_wiki.py::"


class ScoringShapeError(ValueError):
    """A pile's points no longer have the shape the manual's sentence states."""


# ── The numbers ─────────────────────────────────────────────────────────────


def _pile_score(pile: str, n: int) -> int:
    """What `n` filler cards in `pile` score, read from `C.score` on a built position (no Commander)."""
    filler = _CARDS[FILLER]
    state = C.position(((None, [filler] * n), (None, [])), seats=({pile: [FILLER] * n}, {}))
    s = C.score(state, 0)
    return {C.TERRITORY: s.territory, C.NAP: s.nap, C.SNACK: s.snack}[pile]


def _scan(pile: str, top: int) -> list[int]:
    """The pile's points at each count from 0 to `top` cards."""
    return [_pile_score(pile, n) for n in range(top + 1)]


def scoring() -> dict[str, int]:
    """The scoring numbers, measured from `C.score` (see the module docstring)."""
    out: dict[str, int] = {}

    territory = _scan(C.TERRITORY, C.CAPS[C.TERRITORY])
    per = territory[1]
    at = next((n for n in range(1, len(territory)) if territory[n] > per * n), None)
    bonus = territory[at] - per * at if at is not None else 0
    if at is None or any(territory[n] != per * n + (bonus if n >= at else 0) for n in range(len(territory))):
        raise ScoringShapeError(f"Territory no longer scores a flat rate a card plus a bonus from a count: {territory}")
    out.update(TERRITORY_PER_CARD=per, TERRITORY_BONUS=bonus, TERRITORY_BONUS_AT=at)

    nap = _scan(C.NAP, C.CAPS[C.NAP])
    if any(nap[n] != nap[1] * n for n in range(len(nap))):
        raise ScoringShapeError(f"Nap no longer scores a flat rate a card: {nap}")
    out.update(NAP_PER_CARD=nap[1])

    # A forced claim takes Snack one card past its cap, so its points are read there too.
    snack = _scan(C.SNACK, C.CAPS[C.SNACK] + 1)
    per = snack[1]
    at = next((n for n in range(1, len(snack)) if snack[n] < per * n), None)
    full = snack[at] // at if at is not None else 0
    if at is None or any(snack[n] != (per if n < at else full) * n for n in range(len(snack))):
        raise ScoringShapeError(f"Snack no longer scores one rate a card below a count and a lower one from it: {snack}")
    out.update(SNACK_PER_CARD=per, SNACK_FULL_AT=at, SNACK_PER_CARD_FULL=full)
    return out


def _one(values: set[int], what: str) -> int:
    if len(values) != 1:
        raise ValueError(f"{what} differ: {sorted(values)}")
    return values.pop()


def constants() -> dict[str, int]:
    """Every number the page states, by slot name."""
    return {
        "ROUNDS": C.ROUNDS,
        "HAND_SIZE": C.HAND_SIZE,
        "TERRITORY_CAP": C.CAPS[C.TERRITORY],
        "NAP_CAP": C.CAPS[C.NAP],
        "SNACK_CAP": C.CAPS[C.SNACK],
        "TRINKETS_PER_PILE": C.TRINKETS_PER_PILE,
        **scoring(),
        "MOOD_VALUE": _one({C.spec_of(m).value for m in moods.MOODS}, "the Moods' Values"),
        "DECK_SIZE": _one({len(cards) for _, cards in CATS_DECKS.values()}, "the served decks' sizes"),
    }


# ── The manual: the rules in a player's order ───────────────────────────────

MANUAL = (
    ("goal", "The goal and a round", (
        "Each player brings a deck of {DECK_SIZE} cards and a Commander, and starts with {HAND_SIZE} "
        "cards in hand. A game is {ROUNDS} rounds. After the last round, the higher total wins.",
        "One player leads the odd rounds and the other the even ones; against the bot, you lead the odd "
        "rounds. In each round, the player who does not lead plays a card first: the Pounce. The leader "
        "answers with a card: the Counter. Together they are the trick, and its winner claims them into one "
        "of their piles. Then the next round begins.",
    ), _CORE + "test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first"),
    ("trick", "The trick", (
        "The Pounce's Category sets the rule. Sleek: the higher Value wins. Fluffy: the higher Value wins, "
        "and on equal Values the player with fewer pile cards wins. Scrappy: the lower Value wins, and on "
        "equal Values the player with fewer pile cards wins. Sneaky: the higher Sneaky value wins; a card "
        "with no Sneaky value uses its Value.",
        "A Pounce with no Category, a Mood or a Snack card, sets Sleek. A tie the rule leaves goes to the "
        "Counter. A Mood played as the Counter replaces the rule with its own; a Trinket forfeits the trick.",
        "Pile cards are the cards in a player's Territory, Nap and Snack. A player is behind while they hold "
        "fewer pile cards than the other. The Sneaky value is printed on each card that has one, beside its "
        "Value.",
    ), _CORE + "test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter"),
    ("claims", "Claims and piles", (
        "Each player has the piles Territory, Nap, Snack and Attention. Territory holds {TERRITORY_CAP} "
        "cards, Nap {NAP_CAP} and Snack {SNACK_CAP}; a card's effect can raise a cap. Attention has no cap.",
        "The winner claims the trick's cards into one of Territory, Nap and Snack that has room for all of "
        "them. Attention takes a claim only when none of them has room.",
        "A trick won with the winner's own Snack card is a forced claim. It goes to the winner's Snack while "
        "Snack holds fewer than {SNACK_CAP} cards, even past its cap, and to Attention once it holds "
        "{SNACK_CAP} or more. A Snack card that loses forces nothing.",
        "When only one pile can take the claim, the claim is made at once, without asking.",
    ), _CORE + "test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply"),
    ("scoring", "Scoring", (
        "Territory scores {TERRITORY_PER_CARD} point a card, and {TERRITORY_BONUS} more once it holds "
        "{TERRITORY_BONUS_AT} cards or more.",
        "Nap scores {NAP_PER_CARD} points a card.",
        "Snack scores {SNACK_PER_CARD} points a card while it holds fewer than {SNACK_FULL_AT} cards, and "
        "{SNACK_PER_CARD_FULL} a card once it holds {SNACK_FULL_AT} or more.",
        "A player's total is what those piles score, which card effects can raise, plus the points card "
        "effects give. Attention scores nothing: its cards and a player's Attention marks only break a tie of "
        "totals.",
    ), _CORE + "test_pile_scores"),
    ("hands", "Hands and the refill", (
        "A hand refills as soon as a trick empties it. When the trick is decided, before any of its effects, "
        "each player with no card in hand draws {HAND_SIZE}. Every later draw that round adds to the new "
        "hand. At the end of the round, after its end-of-round effects, a hand that is still empty draws "
        "{HAND_SIZE} again.",
        "A player with no card at all loses the next trick, no card moves, and that round ends. A draw from "
        "an empty library first shuffles the player's discard into it; with both empty, nothing is drawn.",
    ), _CORE + "test_an_empty_hand_refills_to_5_as_the_trick_is_decided_while_the_other_hand_keeps_its_cards"),
    ("moods", "Moods", (
        "A Mood's Value is {MOOD_VALUE}, and it has no Category. Played as the Pounce, it sets Sleek, and "
        "its own rule does nothing.",
        "Played as the Counter, a Mood replaces the trick's rule with the test printed after \"As Counter\", "
        "then with its second test on a tie, if it has one. A tie left over goes to the Counter, the Mood's "
        "player.",
    ), _CORE + "test_a_counter_mood_rewrites_the_tricks_rule"),
    ("trinkets", "Trinkets", (
        "A Trinket played is its player's card for the round. It attaches to the pile it names, at most "
        "{TRINKETS_PER_PILE} Trinkets to a pile; when that pile has no room, it goes to the discard.",
        "Either way, its player forfeits the trick: the other player's card wins and is claimed alone. When "
        "both players play a Trinket, no one wins and nothing is claimed.",
        "A Trinket's effects count only while it is attached. A Trinket card claimed into a pile is a plain "
        "card.",
    ), _CORE + "test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone"),
    ("commanders", "Commanders and card effects", (
        "Each deck has a Commander. It is never played and has no Value; its effect is always on for its "
        "player, from the first round to the last.",
        "\"When this wins\" and \"when this loses\" act for the player who played the card, before the "
        "claim, the winning card's first. \"When this enters\" and \"when claimed\" act at the claim, for "
        "the player who claims the card, whoever played it. \"In your piles\" effects count for the pile's "
        "owner. A card in a hand does nothing.",
    ), _CORE + "test_draw_at_round_start_if_behind"),
    ("end", "The end", (
        "After round {ROUNDS} the game ends. The higher total wins. On equal totals, the player with more "
        "Attention wins; otherwise neither player wins.",
        "A player's Attention is the cards in their Attention pile plus their Attention marks.",
    ), _CORE + "test_after_round_9_equal_totals_go_to_more_attention_then_a_draw"),
)


# ── The glossary ─────────────────────────────────────────────────────────────

# Every term of the board's glossary (CATS_GLOSSARY, frontend/src/draft/cats.ts), with its sentence, in its order;
# then the terms only the card texts and the manual use. `test_cats_cards_wiki.py` holds the two equal.
GLOSSARY = (
    ("Value", "The number most rules compare.", _CORE + "test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter"),
    ("Sneaky value", "The hidden number this card plays as under Sneaky.",
     _CORE + "test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value"),
    ("Sleek", "As the Pounce: the highest Value wins.", _CORE + "test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter"),
    ("Fluffy", "As the Pounce: the highest Value wins; a tie goes to fewer pile cards.",
     _CORE + "test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter"),
    ("Scrappy", "As the Pounce: the lowest Value wins; a tie goes to fewer pile cards.",
     _CORE + "test_scrappy_lowest_value_wins_with_fluffys_ties"),
    ("Sneaky", "As the Pounce: the highest Sneaky value wins; a card with none uses its Value.",
     _CORE + "test_sneaky_hidden_values_decide_and_a_card_that_is_not_sneaky_uses_its_printed_value"),
    ("Cat", "A card with a Value and a Category.", _CORE + "test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter"),
    ("Mood", "A card of Value {MOOD_VALUE}; played as the Counter, it sets the rule.",
     _CORE + "test_a_counter_mood_rewrites_the_tricks_rule"),
    ("Snack card", "A card with a Value and no Category; a trick it wins for you goes to your Snack, or to "
     "Attention once Snack is full.", _CORE + "test_the_winners_own_snack_forces_the_claim_into_snack_in_the_same_apply"),
    ("Trinket", "Played, it attaches to the pile it names, or goes to the discard when that pile has no room; "
     "either way it forfeits the trick.",
     _CORE + "test_a_trinket_pounce_attaches_and_forfeits_and_the_counter_claims_its_card_alone"),
    ("Commander", "Its effects are always on for its seat.", _CORE + "test_draw_at_round_start_if_behind"),
    ("Pounce", "The card played first; its Category sets the rule.",
     _CORE + "test_seat_0_leads_the_odd_rounds_and_the_non_lead_pounces_first"),
    ("Counter", "The card played second, by the round's lead; a tie left goes to it.",
     _CORE + "test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter"),
    ("Territory", "{TERRITORY_PER_CARD} point a card, and {TERRITORY_BONUS} more at {TERRITORY_BONUS_AT} cards or more.",
     _CORE + "test_pile_scores"),
    ("Nap", "{NAP_PER_CARD} points a card.", _CORE + "test_nap_scores_2_a_card_with_no_separate_maximum"),
    ("Snack", "{SNACK_PER_CARD} points a card while it holds fewer than {SNACK_FULL_AT}, else {SNACK_PER_CARD_FULL} a card.",
     _CORE + "test_a_forced_claim_takes_snack_at_4_to_6_and_scores_it_at_1_a_card"),
    ("Attention", "Scores nothing; breaks a tie of totals, and takes a claim only when it can go nowhere else.",
     _CORE + "test_no_room_anywhere_offers_only_attention_and_claims_it_at_once"),
    ("Attention mark", "Counts as one Attention.", _CORE + "test_attention_mark_on_entering_a_pile"),
    ("Pile cards", "The cards in your Territory, Nap and Snack.", _CORE + "test_fluffy_tie_goes_to_fewer_pile_cards_then_to_the_counter"),
    ("Cards in hand", "How many cards a seat holds.", _CORE + "test_a_counter_mood_rewrites_the_tricks_rule"),
    ("Score", "Your total: the three scoring piles and your bonus.", _CORE + "test_pile_scores"),
    ("Bonus", "Points gained from card effects.", _CORE + "test_score_bonus_on_win_shares_the_sentence_with_a_draw"),
    ("Pile points", "What this pile scores now.", _CORE + "test_pile_scores"),
    ("Pile cap", "How many cards this pile holds.", _CORE + "test_a_pile_cap"),
    ("Trinket cap", "How many Trinkets each of your piles holds.", _CORE + "test_a_trinket_cap"),
    ("Pile bonus", "Points this pile scores beyond its own.", _CORE + "test_a_pile_score_change_while_attached"),
    ("Printed under Sneaky", "Under Sneaky, your cards use their printed Value.",
     _CORE + "test_under_sneaky_a_seat_can_use_printed_values"),
    ("Counter rule", "Played as the Counter, this Mood decides the trick by its own test.",
     _CORE + "test_a_counter_mood_rewrites_the_tricks_rule"),
    ("Forced claim", "A win with your own Snack goes to your Snack pile, or to Attention once Snack is full.",
     _CORE + "test_a_forced_claim_with_snack_full_goes_to_attention"),
    ("Claim points", "What claiming the trick into this pile adds to your score.",
     _CORE + "test_a_free_claim_with_two_piles_is_the_winners_choice"),
    ("On win", "When this card wins its trick.", _CORE + "test_draw_n_on_win"),
    ("On lose", "When this card loses its trick.", _CORE + "test_draw_on_lose"),
    ("On enter", "When this card is claimed into the pile shown.", _CORE + "test_draw_n_on_entering_a_named_pile"),
    ("When claimed", "When this card is claimed into any pile.", _CORE + "test_attention_mark_on_being_claimed_goes_to_the_claimer"),
    ("Round start", "Before each round.", _CORE + "test_draw_at_round_start_if_behind"),
    ("Round end", "After each round, or after the rounds named.", _CORE + "test_draw_at_the_end_of_named_rounds"),
    ("When full", "When a claim fills the pile shown.", _CORE + "test_draw_on_a_pile_reaching_its_cap"),
    ("Each claim", "Whenever you claim a trick.", _CORE + "test_attention_mark_on_each_claim"),
    ("Game end", "Counted in the final score while it holds.", _CORE + "test_score_bonus_at_the_end_while_a_pile_is_full"),
    ("Draw", "Draw this many cards.", _CORE + "test_draw_n_on_win"),
    ("Gain Attention", "Gain this many Attention marks.", _CORE + "test_attention_mark_on_entering_a_pile"),
    ("Gain points", "Gain this many points.", _CORE + "test_score_bonus_on_win_shares_the_sentence_with_a_draw"),
    ("Peek", "Look at the other seat's hand.", _CORE + "test_peek_on_win_knows_the_other_hand_while_those_cards_stay_there"),
    ("Category", "Sleek, Fluffy, Scrappy or Sneaky; the Pounce's sets the rule, and a Pounce with none sets Sleek.",
     _CORE + "test_a_pounce_with_no_category_sets_sleek_and_a_mood_is_worth_0"),
    ("Pile", "Territory, Nap, Snack or Attention: where a claimed trick's cards go.",
     _CORE + "test_a_free_claim_with_two_piles_is_the_winners_choice"),
    ("Claim", "The trick's winner puts its cards into one of their piles.",
     _CORE + "test_a_free_claim_with_two_piles_is_the_winners_choice"),
    # The card texts' and the manual's own terms (CATS-4).
    ("Trick", "A round's Pounce and Counter; its winner claims them.",
     _CORE + "test_sleek_highest_value_wins_and_a_tie_goes_to_the_counter"),
    ("Behind", "Holding fewer pile cards than the other player.", _CORE + "test_draw_at_round_start_if_behind"),
    ("As Counter", "When this Mood is played as the Counter, its own test decides the trick in place of the "
     "Pounce's Category.", _CORE + "test_a_counter_mood_rewrites_the_tricks_rule"),
)

# The terms whose glyph the board's face draws (CatFace in frontend/src/games/cats.tsx); a face icon's
# key is its term's slug, so the wiki's face links each icon to its entry.
_FACE_GLYPHS = frozenset({
    "Sleek", "Fluffy", "Scrappy", "Sneaky", "Mood", "Snack card", "Trinket", "Commander", "Sneaky value",
    "Territory", "Nap", "Snack", "Attention", "Forced claim",
    "On win", "On lose", "On enter", "When claimed", "Round start", "Round end", "When full", "Each claim",
    "Game end", "Draw", "Gain Attention", "Gain points", "Peek",
    "Pile cap", "Trinket cap", "Pile bonus", "Printed under Sneaky", "Counter rule",
})

_WHEN_TERM = {C.WIN: "On win", C.LOSE: "On lose", C.ENTER: "On enter", C.CLAIMED: "When claimed",
              C.ROUND_START: "Round start", C.ROUND_END: "Round end", C.FILLS: "When full",
              C.EACH_CLAIM: "Each claim", C.GAME_END: "Game end"}
_DO_TERM = {C.DRAW: "Draw", C.MARK: "Gain Attention", C.POINTS: "Gain points", C.PEEK: "Peek"}
_STATIC_TERM = {C.PileCap: "Pile cap", C.TrinketCap: "Trinket cap", C.PileScore: "Pile bonus",
                C.SneakyPrinted: "Printed under Sneaky", C.CounterRule: "Counter rule"}
_TYPE_TERM = {C.MOOD: "Mood", C.SNACK_CARD: "Snack card", C.TRINKET: "Trinket", C.COMMANDER: "Commander", C.CAT: "Cat"}
_PILE_TERM = {C.TERRITORY: "Territory", C.NAP: "Nap", C.SNACK: "Snack", C.ATTENTION: "Attention"}


def _face_terms(spec: C.CardSpec) -> list[str]:
    """The terms of the glyphs the board's face draws for the card, in the face's order."""
    terms = [spec.category or _TYPE_TERM[spec.kind]]
    if spec.sneaky is not None:
        terms.append("Sneaky value")
    if spec.pile is not None:
        terms.append(_PILE_TERM[spec.pile])
    for e in spec.effects:
        if type(e) is C.Triggered:
            terms += [_WHEN_TERM[e.when], _DO_TERM[e.do]]
        else:
            terms.append(_STATIC_TERM[type(e)])
    return list(dict.fromkeys(terms))


# ── The payload ──────────────────────────────────────────────────────────────


def _card(card) -> schema.WikiCard:
    spec = C.spec_of(card)
    face: dict[str, int | str] = {}
    if spec.kind != C.COMMANDER:
        face["Value"] = spec.value
    if spec.sneaky is not None:
        face["Sneaky value"] = spec.sneaky
    stats: dict[str, int | str] = dict(face)
    if spec.category:
        stats["Category"] = spec.category
    stats["Kind"] = _TYPE_TERM[spec.kind]
    if spec.pile is not None:
        stats["Attaches to"] = _PILE_TERM[spec.pile]
    return render.card(
        _MODULE[card.name], card.name,
        rules_text=card.text,
        cost=None,
        type_line=" ".join(filter(None, (spec.category, spec.kind.capitalize()))),
        face_stats=face,
        icons=[schema.glossary_slug(t) for t in _face_terms(spec) if t in _FACE_GLYPHS],
        flavor=card.flavor,
        stats=stats,
    )


def build() -> schema.WikiPayload:
    numbers = constants()
    decks, served = [], set()
    for deck_name, (commander, cards) in CATS_DECKS.items():
        counts = Counter([commander.name] + [c.name for c in cards])
        served.update(counts)
        decks.append(render.deck(deck_name, {schema.CardKey(module=_MODULE[n], name=n): k for n, k in counts.items()}))
    cards = [_card(c) for c in ALL_CARDS if c.name in served]
    return schema.WikiPayload(
        game="cats",
        title="Cats",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, sid, heading, paragraphs, proof) for sid, heading, paragraphs, proof in MANUAL],
        glossary=[
            render.glossary_entry(numbers, term, sentence, proof, icon=schema.glossary_slug(term) if term in _FACE_GLYPHS else None)
            for term, sentence, proof in GLOSSARY
        ],
        cards=cards,
        decks=decks,
    )

"""Pokémon: what a question tells the page before it is answered. A page lets several things be chosen first and then makes the answers one after
another; so what it is told of them (which can be taken together, what an attack then does) has to be what the rules do."""

import random

import pytest

from src.ai.pokemon import bot as B
from src.ai.pokemon import port as P
from src.cards.pokemon.printed import decks as D
from src.cards.pokemon.printed.cards import dealt_cards
from src.engine import pokemon_core as C
from src.table.games.pokemon import GAME
from tests.cards.pokemon.test_printed_cards import hand_card, position

SEATS = P.SEATS


def played(seed):
    """Every position of a match in which somebody is asked something."""
    decks = ["Chien-Pao", list(D.DECKS)[seed % len(D.DECKS)]]
    cards, piles = dealt_cards(tuple(decks), seed)
    g = C.new_game(cards, piles, seed)
    bots = [B.Bot(SEATS[i], "regular", random.Random(seed * 2 + i)) for i in (0, 1)]
    while (me := C.mover(g)) is not None and g.turn < 60:
        if g.asked is not None and GAME.only(g) is None:
            yield g, me
        C.make(g, bots[me].move(g))


def answers(of, chosen):
    """As the page makes them (`chooses` in lay.tsx): of cards alike the rules ask for one, always the first that is left."""
    left = {o: list(alike) for o, alike in of.items()}
    return [left[next(o for o, alike in of.items() if c in alike)].pop(0) for c in chosen]


def test_several_that_are_chosen_first_are_what_the_rules_then_take():
    seen = {}
    for seed in range(8):
        r = random.Random(seed)
        for g, me in played(seed):
            lay = GAME.board(g, SEATS[me])["ask"]["lay"]
            if not lay or "of" not in lay:
                continue
            every = [c for alike in lay["of"].values() for c in alike]
            n = r.randint(lay["least"], min(lay["many"], len(every)))
            chosen, source = r.sample(every, n), g.asked.source
            after, beside = g.copied(), 1 - me
            for i, c in enumerate(takes := answers(lay["of"], chosen)):
                if i and {g.cards[x].name for x in every if x not in takes[:i]} == {g.cards[c].name} and ("pick", c) not in C.moves(after):
                    break  # only cards alike are left, and one more must be taken: the rules take it without asking
                assert ("pick", c) in C.moves(after), (seed, source, chosen)
                if "hits" in lay:
                    had = after.left(after.mon(c))
                    C.make(after, ("pick", c))
                    at = next((m for m in after.seats[beside].mons() if m.id == c), None)
                    assert min(had, lay["hits"][c]) == had - (after.left(at) if at else 0)
                    continue
                front = after.seats[beside].active
                C.make(after, ("pick", c))
                if "harm" in lay and i < lay["many"] - 1:
                    assert after.asked.stop == f"Strike for {lay['harm'][i + 1]}" and after.left(front) == g.left(g.seats[beside].active)
            if n < lay["many"]:
                assert ("stop",) in C.moves(after)
            seen[source] = seen.get(source, 0) + 1
    assert {"Hail Blade", "Ultra Ball", "Buddy-Buddy Poffin"} <= set(seen), seen


@pytest.mark.parametrize("attack,asks", [("Hail Blade", True), ("Refrigerated Stream", False)])
def test_an_attack_that_only_asks_first_says_so(attack, asks):
    mine = {"Hail Blade": ("Chien-Pao ex", "WW"), "Refrigerated Stream": ("Iron Bundle", "WWW")}[attack]
    g = position([mine, "Frigibax"], ["Miraidon ex", "Raikou"])
    told = next(a for a in GAME.board(g, SEATS[0])["cards"][g.seats[0].active.id]["attacks"] if a["name"] == attack)
    assert told.get("asks", False) == asks


def test_hail_blade_tells_what_each_number_of_energy_does():
    g = position([("Chien-Pao ex", "WWR"), ("Baxcalibur", "W")], ["Miraidon ex", "Raikou"])
    C.make(g, ("attack", "0"))
    front, back = g.seats[0].mons()
    assert GAME.board(g, SEATS[0])["ask"]["lay"] == {
        "many": 3, "least": 0, "got": 0, "harm": [0, 60, 120, 180],
        "of": {front.energy[0]: front.energy[:2], back.energy[0]: back.energy}}


def test_super_cold_says_which_card_of_the_hand_it_attaches():
    """The critic dropped a Water Energy on a Pokémon after the turn's own was used, and it went back to the hand (2026-12-24)."""
    g = position(["Chien-Pao ex", "Baxcalibur"], ["Miraidon ex"], hand=("Iono", "Water Energy", "Fire Energy", "Water Energy"))
    bax = g.seats[0].bench[0].id
    water = hand_card(g, "Water Energy")
    assert GAME.board(g, SEATS[0])["cards"][bax]["attaches"] == water
    g.seats[0].attached = True
    C.make(g, ("ability", bax, g.seats[0].active.id))
    assert g.seats[0].active.energy == [water]


def test_every_hand_without_a_basic_is_shown_before_a_hand_is_dealt():
    """Hand, deal, hand, deal lay on each other as a match began (critic-13b, 2026-12-24)."""
    shown = 0
    for seed in range(60):
        cards, piles = dealt_cards(("Chien-Pao", "Festival"), seed)
        g = C.new_game(cards, piles, seed)
        C.make(g, ("pick", "first"))
        kinds = [b["kind"] for b in g.beats]
        dealt = kinds.index("draw")
        assert kinds[0] == "first" and "mulligan" not in kinds[dealt:]
        shown += dealt > 2
    assert shown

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
            if not lay or "of" not in lay or lay.get("counted"):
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


def test_every_question_that_takes_cards_shows_them():
    """"2 Miraidon ex / 1 Miraidon ex / None" stood as words over both Actives, and the Energy of Electric Generator on a sheet of its own (critic-14a,
    2026-12-24): whatever cards an answer takes or lays, the page is told which they are and where they lie, and how many can be taken at once."""
    counted, laid = set(), set()
    for seed in range(8):
        for g, me in played(seed):
            board = GAME.board(g, SEATS[me])
            asked, ask, lay = g.asked, board["ask"], board["ask"]["lay"] or {}
            if asked.kind == "attach" and asked.source not in ("Energy Switch", "Volt Cyclone"):  # their Energy stands on the table, and is touched there
                assert lay["cards"] and {board["cards"][c]["kind"] for c in lay["cards"]} == {"Energy"} and lay["many"] <= len(lay["cards"]), (seed, asked.source)
                laid.add(asked.source)
            elif asked.then is C._so_many:
                (first, alike), = lay["of"].items()
                assert ask["where"] in ("deck", "discard", "hand") and lay["counted"] and ask["options"] == [first], (seed, asked.source)
                assert len({board["cards"][c]["name"] for c in alike}) == 1 and lay["many"] == len(alike)
                takes = {m[1] for m in C.moves(g) if m[0] == "pick"}
                assert {str(n) for n in range(max(1, lay["least"]), lay["many"] + 1)} <= {str(t) for t in takes}
                counted.add(asked.source)
            elif ask["where"] == "words" and asked.source != "Adrena-Brain":  # so many damage counters
                assert not any(str(o).isdigit() for o in asked.options), (seed, asked.source, asked.words)
    assert counted and laid, (counted, laid)


def test_an_ability_that_only_finds_something_costs_nothing():
    """One click uses it (``ability_finds``): nothing may leave the hand by that, not even where it answers itself."""
    seen = set()
    for seed, decks in enumerate([("Dragapult", "Miraidon"), ("Festival", "Charizard"), ("Chien-Pao", "Miraidon"), ("Festival", "Dragapult")]):
        cards, piles = dealt_cards(decks, seed)
        g = C.new_game(cards, piles, seed)
        bots = [B.Bot(SEATS[i], "regular", random.Random(seed * 2 + i)) for i in (0, 1)]
        while (me := C.mover(g)) is not None and g.turn < 40:
            finds = {m[1] for m in C.moves(g) if m[0] == "ability" and len(m) == 2} if g.asked is None else set()
            told = GAME.board(g, SEATS[me])["cards"] if finds else {}
            for mid in finds:
                if told[mid].get("ability_finds"):
                    after, had = g.copied(), g.seats[me]
                    C.make(after, ("ability", mid))
                    now = after.seats[me]
                    assert set(had.hand) <= set(now.hand) and now.discard == had.discard and [m.energy for m in now.mons()][:len(had.mons())] == [m.energy for m in had.mons()]
                    seen.add(told[mid]["ability"]["name"])
            C.make(g, bots[me].move(g))
    assert {"Recon Directive", "Tandem Unit", "Boom Boom Groove", "Shivery Chill"} <= seen, seen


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
        kinds = [b["do"] for b in g.beats]
        dealt = kinds.index("draw")
        assert kinds[0] == "first" and "mulligan" not in kinds[dealt:]
        shown += dealt > 2
    assert shown

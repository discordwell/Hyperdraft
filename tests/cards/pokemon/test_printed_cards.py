"""The served Pokémon cards do what they print, each rule played on a small position."""
from __future__ import annotations

import copy
import random
from collections import Counter

import pytest

from src.ai.pokemon.port import PORT, SEATS
from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import DECKS, deck_list
from src.engine import pokemon_core as C
from src.table.game import table_game


def position(mine, theirs, hand=(), discard=(), deck=("Fire Energy",) * 10, turn=5, stadium=None, foe_hand=(),
             prizes=(6, 6), foe_deck=None) -> C.Game:
    """Seat 0 to move. ``mine`` and ``theirs``: each Pokémon as "Name" or ("Name", Energy letters, damage, Tool), the
    Active first. A Stage 1 or 2 lies on its own cards only by name."""
    cards: dict[str, C.Card] = {}

    def new(name: str) -> str:
        cid = f"c{len(cards)}"
        cards[cid] = CARDS[name]
        return cid

    g = C.Game(cards, ([], []), 1)
    letters = {"R": "Fire Energy", "W": "Water Energy", "L": "Lightning Energy", "P": "Psychic Energy",
               "D": "Darkness Energy", "G": "Grass Energy"}
    for seat, side in zip(g.seats, (mine, theirs)):
        for i, mon in enumerate(side):
            given = mon if isinstance(mon, tuple) else (mon,)
            name, energy, damage, tool = (*given, *("", "", 0, None)[len(given):])
            m = C.Mon(new(name), 1)
            m.own = g.own
            m.energy = [new(letters[c]) for c in energy]
            m.damage, m.tool = damage, new(tool) if tool else None
            if i == 0:
                seat.active = m
            else:
                seat.bench.append(m)
        seat.deck = [new(c) for c in (deck if side is mine or foe_deck is None else foe_deck)]
    me, foe = g.seats
    me.hand, me.discard, foe.hand = [new(c) for c in hand], [new(c) for c in discard], [new(c) for c in foe_hand]
    me.prizes = [new("Fire Energy") for _ in range(prizes[0])]
    foe.prizes = [new("Fire Energy") for _ in range(prizes[1])]
    if stadium:
        g.stadium = (new(stadium), 0)
    g.turn, g.phase = turn, "main"
    return g


def name(g, cid):
    return g.cards[cid].name


def hand_card(g, what):
    return next(c for c in g.seats[0].hand if name(g, c) == what)


def attack(g, what):
    """Make the attack by name."""
    index = next(i for i, a in enumerate(g.attacks(g.seats[g.mover].active)) if a.name == what)
    assert ("attack", str(index)) in C.moves(g), C.why_attack(g, g.mover, index)
    C.make(g, ("attack", str(index)))


def pick(g, test=lambda g, option: True):
    C.make(g, ("pick", next(o for o in g.asked.options if test(g, o))))


# ---------------------------------------------------------------- the lists
def test_every_deck_is_legal():
    for deck in DECKS:
        cards = Counter(deck_list(deck))
        assert sum(cards.values()) == 60, deck
        assert all(n <= 4 for c, n in cards.items() if CARDS[c].kind != C.ENERGY), deck
        assert sum(n for c, n in cards.items() if "ace" in CARDS[c].tags) == 1, deck
        assert sum(n for c, n in cards.items() if "radiant" in CARDS[c].tags) <= 1, deck


def test_every_printed_effect_has_code():
    constant = {"Skyliner", "Midnight Fluttering", "Seasoned Skill", "Festival Lead", "Fairy Zone", "Safeguard",
                "Wave Veil", "Initialization"}  # the core reads these
    worn = {"Defiance Band", "Technical Machine: Evolution", "Bravery Charm", "Rescue Board", "Maximum Belt", "Vitality Band",
            "Sparkling Crystal", "Beach Court", "Festival Grounds", "Artazon", "Battle Cage"}
    for card in CARDS.values():
        for a in card.attacks:
            assert not a.text or a.run or a.amount, (card.name, a.name)
        if card.ability:
            assert card.ability.use or card.ability.entry or card.ability.name in constant, card.name
        if card.kind not in (C.POKEMON, C.ENERGY):
            assert card.play or card.name in worn, card.name


# ---------------------------------------------------------------- the rules
def test_the_first_turns():
    """Who begins neither attacks nor plays a Supporter on the first turn; nobody evolves on their own first turn."""
    g = position([("Charmander", "R"), "Pidgey"], ["Raikou"], hand=("Iono", "Charmeleon", "Rare Candy", "Charizard ex"), turn=1)
    assert {m[0] for m in C.moves(g)} == {"retreat", "end"}
    g.turn = 2
    kinds = {m[0] for m in C.moves(g)}
    assert "attack" in kinds and "play" in kinds and "evolve" not in kinds
    assert C.why_play(g, 0, hand_card(g, "Rare Candy"))


def test_a_pokemon_does_not_evolve_on_the_turn_it_came_or_twice():
    g = position(["Raikou", "Charmander"], ["Raikou"], hand=("Charmeleon", "Charizard ex", "Charmander"))
    C.make(g, ("bench", hand_card(g, "Charmander")))
    new = g.seats[0].bench[1]
    grow = [m for m in C.moves(g) if m[0] == "evolve"]
    assert [m[2] for m in grow] == [g.seats[0].bench[0].id] and new.id not in grow[0]
    C.make(g, grow[0])
    assert not [m for m in C.moves(g) if m[0] == "evolve"]


def test_weakness_doubles_the_active_and_never_the_bench():
    g = position([("Fezandipiti ex", "DDD")], ["Ralts", "Ralts"])
    attack(g, "Cruel Arrow")
    bench = g.seats[1].bench[0]
    pick(g, lambda g, o: o == bench.id)
    assert g.seats[1].bench == []  # 100 on 70 HP
    g = position([("Fezandipiti ex", "DDD")], ["Gardevoir ex", "Gardevoir ex"])
    front, back = g.seats[1].mons()
    again = g.copied()
    attack(g, "Cruel Arrow"), pick(g, lambda g, o: o == front.id)
    attack(again, "Cruel Arrow"), pick(again, lambda g, o: o == back.id)
    assert (g.mon(front.id).damage, again.mon(back.id).damage) == (200, 100)


def test_what_a_turn_allows_once():
    """One Energy from the hand, one Supporter, one Stadium, one retreat; Items as many as there are; one Tool each."""
    g = position([("Raikou", "LL"), "Pidgey"], ["Raikou"], hand=(
        "Fire Energy", "Fire Energy", "Iono", "Beach Court", "Artazon", "Rescue Board", "Bravery Charm", "Switch", "Switch"), deck=("Iono",) * 10)
    may = lambda what: any(len(m) > 1 and m[1] in g.cards and name(g, m[1]) == what for m in C.moves(g))
    raikou = g.seats[0].active.id
    C.make(g, ("energy", hand_card(g, "Fire Energy"), raikou))
    assert not may("Fire Energy")
    C.make(g, ("play", hand_card(g, "Rescue Board"), raikou))
    assert not any(m[:1] == ("play",) and name(g, m[1]) == "Bravery Charm" and m[2] == raikou for m in C.moves(g))
    C.make(g, ("play", hand_card(g, "Beach Court")))
    assert not may("Artazon")
    C.make(g, next(m for m in C.moves(g) if m[0] == "retreat"))
    assert C.why_retreat(g, 0) and g.seats[0].active.id != raikou
    for _ in range(2):  # a Switch is no retreat, and an Item is played as often as you hold one
        assert may("Switch")
        C.make(g, next(m for m in C.moves(g) if m[0] == "play" and name(g, m[1]) == "Switch"))
        while g.asked:
            pick(g)
    C.make(g, ("play", hand_card(g, "Iono")))
    assert hand_card(g, "Iono") and not may("Iono")


def test_an_attack_needs_its_energy_and_keeps_it():
    g = position([("Raikou", "L")], ["Iron Hands ex"])
    assert C.why_attack(g, 0, 0)
    g = position([("Raikou", "LL")], ["Iron Hands ex"])
    attack(g, "Electro Fall")
    assert g.letters(g.seats[0].active) == ["L", "L"]


def test_a_tera_pokemon_takes_no_attack_damage_on_the_bench_but_counters_reach_it():
    g = position([("Fezandipiti ex", "DDD")], ["Raikou", "Dragapult ex"])
    tera = g.seats[1].bench[0].id
    attack(g, "Cruel Arrow"), pick(g, lambda g, o: o == tera)
    assert g.mon(tera).damage == 0
    g = position([("Dragapult ex", "RP")], ["Iron Hands ex", "Dragapult ex"])
    tera = g.seats[1].bench[0].id
    attack(g, "Phantom Dive")
    assert g.mon(tera).damage == 60


def test_phantom_dive_puts_each_counter_where_it_is_told():
    g = position([("Dragapult ex", "RP")], ["Iron Hands ex", ("Pidgey", "", 40), "Ralts"])
    pidgey, ralts = [m.id for m in g.seats[1].bench]
    attack(g, "Phantom Dive")
    for where in (pidgey, pidgey, ralts, ralts, ralts, ralts):
        assert g.mon(pidgey) is not None, "nothing falls before the last counter is down"
        pick(g, lambda g, o: o == where)
    assert g.mon(pidgey) is None and g.mon(ralts).damage == 40 and len(g.seats[0].prizes) == 5


def test_counters_are_asked_for_only_while_they_can_change_the_match():
    """With the last Prize card won the page still had four more counters laid before it said so (2026-12-22)."""
    def dive(theirs, prizes, *where):
        g = position([("Dragapult ex", "RP")], theirs, prizes=(prizes, 6))
        bench = [m.id for m in g.seats[1].bench]
        attack(g, "Phantom Dive")
        for i in where:
            pick(g, lambda g, o: o == bench[i])
        return g

    for prizes, theirs, where in (
            (1, ["Iron Hands ex", ("Pidgey", "", 40), "Ralts"], (0, 0)),  # their Bench holds the last Prize card
            (3, [("Iron Hands ex", "", 30), ("Pidgey", "", 40), "Ralts"], (0, 0)),  # beside the two of their Active
            (2, [("Iron Hands ex", "", 30), ("Pidgey", "", 40), "Ralts"], ())):  # their Active holds it by itself
        g = dive(theirs, prizes, *where)
        assert g.asked is None and (g.over, g.winner, g.cause) == (True, 0, "prizes")
    g = dive(["Iron Hands ex", ("Pidgey", "", 40), "Ralts"], 2, 0, 0)
    assert g.asked.kind == "counter" and not g.over, "one Prize card is still to be won"
    g = dive(["Iron Hands ex", ("Pidgey", "", 50), ("Ralts", "", 60)], 6, 0, 1)
    assert g.asked is None and len(g.seats[0].prizes) == 4 and g.mover == 1, "nobody is left there to take more"


def test_pokemon_that_are_the_same_to_the_last_point_are_one_answer():
    """A question with one answer is not asked (2026-12-24). Any difference at all makes it two."""
    def goes_up(other, came=1):
        g = position([("Raikou", "LL")], [("Charmander", "", 60), "Dreepy", other])
        near, far = g.seats[1].bench
        far.came = came
        attack(g, "Electro Fall")
        return g.asked is None and g.seats[1].active is near

    assert goes_up("Dreepy")
    for other in (("Dreepy", "", 10), ("Dreepy", "R"), ("Dreepy", "", 0, "Bravery Charm"), "Charmander"):
        assert not goes_up(other), other
    assert not goes_up("Dreepy", came=5)


def test_a_search_that_finds_nothing_says_so():
    """Artazon was used, the deck shuffled, and nothing was seen (2026-12-22)."""
    g = position(["Raikou"], ["Raikou"], stadium="Artazon", deck=("Fire Energy", "Miraidon ex") * 4)
    C.make(g, ("stadium",))
    assert [b["name"] for b in g.beats if b["do"] == "nothing"] == ["Artazon"] and g.asked is None
    g = position(["Raikou"], ["Raikou"], stadium="Artazon", deck=("Fire Energy", "Pidgey") * 4)
    C.make(g, ("stadium",))
    assert g.asked and not [b for b in g.beats if b["do"] == "nothing"]


def test_cursed_blast_costs_the_pokemon_that_uses_it():
    g = position(["Raikou", "Dusknoir"], ["Miraidon ex", ("Mew ex", "", 60)])
    ghost, mew = g.seats[0].bench[0].id, g.seats[1].bench[0].id
    C.make(g, ("ability", ghost, mew))
    assert g.mon(ghost) is None and g.mon(mew) is None
    assert [len(s.prizes) for s in g.seats] == [4, 5]


def test_amp_takes_one_prize_more_and_only_for_a_knock_out_by_its_damage():
    g = position([("Iron Hands ex", "LLLL")], ["Pidgey", "Raikou"])
    attack(g, "Amp You Very Much")
    assert len(g.seats[0].prizes) == 4


def test_hail_blade_says_at_each_energy_what_it_would_do_now():
    """"120 damage so far" stood there against a Pokémon that is weak to it as well, where it did 240 (2026-12-24)."""
    for foe, each in (("Iron Hands ex", 60), ("Charmander", 120)):
        g = position([("Chien-Pao ex", "WW"), ("Baxcalibur", "WW")], [foe, "Pidgey"])
        attack(g, "Hail Blade")
        for thrown in range(3):
            assert g.asked.comes_to == (each * thrown, each * 4) and f"{each * thrown} damage" in g.asked.prompt and g.asked.stop == f"Strike for {each * thrown}"
            assert g.asked.label == f"Discard {{}}: {each} more"
            pick(g, lambda g, o: True)


def test_a_wave_veil_keeps_damage_off_the_bench_and_counters_reach_it():
    g = position([("Fezandipiti ex", "DDD")], ["Dipplin", "Manaphy", "Applin"])
    applin = g.seats[1].bench[1].id
    attack(g, "Cruel Arrow"), pick(g, lambda g, o: o == applin)
    assert g.mon(applin).damage == 0
    assert [name(g, b["held"]) for b in g.beats if b["do"] == "damage"] == ["Manaphy"]  # who held it off is shown (2026-12-24)
    g = position(["Drakloak", "Dusclops"], ["Dipplin", "Manaphy", "Applin"])
    C.make(g, ("ability", g.seats[0].bench[0].id, g.seats[1].bench[1].id))
    assert [name(g, m.cards[-1]) for m in g.seats[1].bench] == ["Manaphy"]


def test_conditions_between_turns():
    g = position([("Raikou", "L")], ["Iron Hands ex"])
    m = g.seats[0].active
    for status in ("asleep", "poisoned", "confused", "burned"):
        g.afflict(m, status)
    assert set(m.status) == {"poisoned", "confused", "burned"}, "confused wakes it"
    C.make(g, ("end",))
    assert m.damage == 30
    g = position([("Raikou", "L"), "Pidgey"], ["Iron Hands ex"])
    m = g.seats[0].active
    g.turn, m.para = 6, 5
    m.status = ("paralyzed",)
    assert C.why_retreat(g, 0) and C.why_attack(g, 0, 0)
    C.make(g, ("end",))
    assert m.status == ()


def test_a_confused_attacker_may_hit_itself():
    seen = set()
    for rng in range(12):
        g = position([("Raikou", "LL")], ["Iron Hands ex"])
        g.rng = random.Random(rng).getrandbits(64)
        g.afflict(g.seats[0].active, "confused")
        attack(g, "Electro Fall")
        seen.add((g.seats[0].active.damage, g.seats[1].active.damage))
    assert seen == {(30, 0), (0, 30)}


def test_the_game_ends_by_prizes_by_an_empty_table_and_by_an_empty_deck():
    g = position([("Raikou", "LLLL")], ["Pidgey", "Pidgey"], prizes=(1, 6))
    attack(g, "Electro Fall")
    assert (g.winner, g.cause) == (0, "prizes")
    g = position([("Raikou", "LLLL")], ["Pidgey"])
    attack(g, "Electro Fall")
    assert (g.winner, g.cause) == (0, "no_pokemon")
    g = position([("Raikou", "L")], ["Raikou"])
    g.seats[1].deck.clear()
    C.make(g, ("end",))
    assert (g.winner, g.cause) == (0, "deck_out")


@pytest.mark.parametrize("seed", range(6))
def test_no_card_is_ever_lost_or_doubled(seed):
    from src.cards.pokemon.printed.cards import dealt_cards

    rng = random.Random(seed)
    for _ in range(8):
        cards, piles = dealt_cards((rng.choice(list(DECKS)), rng.choice(list(DECKS))))
        g = C.new_game(cards, piles, rng.getrandbits(30))
        while not g.over:
            moves = C.moves(g)
            C.make(g, rng.choice(moves[:-1] if len(moves) > 1 and rng.random() < 0.9 else moves))
            held = [c for s in g.seats for c in (*s.deck, *s.hand, *s.prizes, *s.discard, *(
                c for m in s.mons() for c in (*m.cards, *m.energy, *([m.tool] if m.tool else []))))]
            held += [g.stadium[0]] if g.stadium else []
            assert sorted(held) == sorted(cards)


# ---------------------------------------------------------------- what the other side is told
def test_what_is_thrown_away_or_taken_says_what_asked_for_it():
    """Their long turn: cards went by and nobody could say what for (2026-12-23)."""
    g = position(["Raikou"], ["Raikou"], hand=("Superior Energy Retrieval", "Iono", "Arven"), discard=("Water Energy",) * 3)
    table, told = table_game("pokemon"), []

    def go(move):
        before = copy.deepcopy(g)
        action = PORT.action(g, 0, move)
        C.make(g, move)
        told.extend(b for b in table.beats(before, g, action, SEATS[1]) if b["kind"] in ("discard", "recover"))

    go(next(m for m in C.moves(g) if m[0] == "play" and name(g, m[1]) == "Superior Energy Retrieval"))
    while g.asked is not None:
        go(("pick", g.asked.options[0]))
    assert {(b["kind"], b.get("asked_by")) for b in told} == {(kind, "Superior Energy Retrieval") for kind in ("discard", "recover")}

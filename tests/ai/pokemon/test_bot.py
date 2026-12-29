"""The bot does nothing a person at the table would laugh at. Above each test: what it was seen to do, and when (December 2026)."""
from __future__ import annotations

import random

import pytest

from src.ai.pokemon import registry, win
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.policy import Policy
from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import deck_list
from src.engine import pokemon_core as C
from tests.table.pokemon_position import name, position


def turn(g: C.Game, level: str = "hard", seed: int = 1) -> list[tuple[str, ...]]:
    """What the bot in seat 0 does with its turn."""
    bot, made, begun = Bot("p1", level, random.Random(seed)), [], g.turn
    while not g.over and g.turn == begun and C.mover(g) == 0:
        made.append(bot.move(g))
        C.make(g, made[-1])
    return made


def left_open(g: C.Game) -> bool:
    """Whether the other side, whose turn has begun, wins in it with nothing but what lies in play."""
    assert not g.over and g.mover == 1
    g.seats[1].hand.clear()
    bot = Bot("p2", "hard", random.Random(1))
    while not g.over and C.mover(g) is not None and g.mover == 1:
        C.make(g, bot.move(g) if C.mover(g) == 1 else C.moves(g)[0])
    return g.over and g.winner == 1


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_nothing_is_spent_for_nothing(level):
    """It paid its only Energy to retreat and then did not attack (22nd)."""
    g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Fire Energy", "Pidgey") * 5)
    assert "retreat" not in [m[0] for m in turn(g, level)]


def test_regular_plays_no_card_for_nothing():
    """A Technical Machine on the turn nobody attacks in; a Poffin with nothing in the deck that fits (22nd)."""
    for hand, mine, deck, n in ((("Technical Machine: Evolution", "Fire Energy"), ["Charmander", "Charmander"], ("Charmeleon", "Fire Energy") * 6, 1),
                                (("Buddy-Buddy Poffin",), ["Pidgeot ex", "Charmander"], ("Fire Energy", "Charizard ex") * 6, 5)):
        g = position(mine, ["Dreepy"], hand=hand, deck=deck, turn=n)
        assert hand[0] not in [name(g, m[1]) for m in turn(g, "regular") if m[0] == "play"]


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_it_does_not_look_for_what_it_knows_is_not_there(level):
    """Hard gave Chi-Yu a Technical Machine and attacked with Evolution, which found nothing: it had seen its deck, and the only card that fits
    was a Prize card. Scorching Earth stood ready for 40 (29th)."""
    for worn, hand in (("Technical Machine: Evolution", ()), (None, ("Technical Machine: Evolution",))):
        g = position([("Chi-Yu", "R", 0, worn), "Fezandipiti ex", "Pidgey", "Charmeleon", "Duskull"], [("Dragapult ex", "RP"), "Dreepy"], hand=hand,
                     deck=("Fire Energy", "Dusknoir", "Rare Candy") * 4, prizes=(3, 1), turn=9)
        g.cards["prize"], g.seats[0].looked = CARDS["Charizard ex"], True
        g.seats[0].prizes[0] = "prize"
        dealt = g.left(g.seats[1].active)
        made = turn(g, level)
        assert g.left(g.seats[1].active) == dealt - 40 and not [m for m in made if m[0] == "play"]


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_it_does_not_end_its_own_match(level):
    """With one Prize card left to the other side Regular used Cursed Blast, which Knocks Dusknoir Out itself (29th)."""
    for front in ("Charmander", "Chi-Yu"):
        g = position([(front, "R"), "Fezandipiti ex", "Dusknoir", "Duskull"], [("Chien-Pao ex", "WW"), "Arctibax", "Baxcalibur", "Radiant Greninja"], prizes=(2, 1), turn=9)
        turn(g, level)
        assert not g.over


def pulled_up() -> C.Game:
    return position([("Charizard ex", "RR"), "Pidgey"], [("Drakloak", ""), "Dragapult ex"], prizes=(1, 6), hand=("Boss's Orders", "Iono", "Pidgey"))


def of_two_moves() -> C.Game:
    """Dusknoir takes the one in front, the attack the last one they have: it evolved Duskull and only took the first (22nd)."""
    return position([("Charizard ex", "RR", 200), ("Charmeleon", "RR"), "Charmander", "Dusknoir", "Duskull", "Fezandipiti ex"],
                    ["Goldeen", "Applin"], hand=("Boss's Orders", "Dusclops", "Fire Energy", "Pidgeot ex"), prizes=(3, 6), turn=9)


def before_the_empty_deck() -> C.Game:
    """Both win, and Hard ended its turn with the winning attack standing there (seen in Nine Fires, 24th)."""
    g = of_two_moves()
    g.seats[1].deck = []
    return g


def by_the_counters() -> C.Game:
    """Boss's Orders sends Goldeen, 40 HP left, to the Bench: Phantom Dive takes the new one in front and its counters take Goldeen, the last two Prize
    cards. It hit Goldeen where it stood and took one (22nd)."""
    return position(["Drakloak", ("Drakloak", "PR"), ("Dragapult ex", "PR", 0, "Sparkling Crystal"), "Manaphy", "Drakloak"],
                    [("Goldeen", "", 10), "Grookey", "Grookey", "Grookey"], turn=9, prizes=(2, 6), hand=(
                        "Boss's Orders", "Buddy-Buddy Poffin", "Crispin", "Fire Energy", "Iono", "Night Stretcher", "Psychic Energy",
                        "Psychic Energy", "Rare Candy", "Ultra Ball"))


@pytest.mark.parametrize("sit", [pulled_up, of_two_moves, before_the_empty_deck, by_the_counters])
def test_it_takes_the_win_that_is_there(sit):
    g = sit()
    turn(g)
    assert g.over and g.winner == 0 and g.cause != "deck_out"


@pytest.mark.parametrize("mine, theirs, hand", [
    # Miraidon ex took two Prize cards and stood there with 90 HP before the next Charizard ex.
    ([("Miraidon ex", "LLL", 180, "Bravery Charm"), "Latias ex", ("Iron Hands ex", "L", 0, "Bravery Charm"), "Iron Hands ex", "Fezandipiti ex"],
     [("Charizard ex", "RR", 280), ("Charizard ex", "RR"), ("Charizard ex", "R")], ("Battle Cage", "Lightning Energy")),
    # A second small one on the Bench is the Prize card that Phantom Dive's six counters still want.
    (["Manaphy"], [("Dragapult ex", "PR"), "Bloodmoon Ursaluna ex", ("Drakloak", "R"), "Manaphy"], ("Dipplin", "Grass Energy", "Grookey", "Goldeen")),
])
def test_it_leaves_no_win_open(mine, theirs, hand):
    """Hard against Hard: it lost there in their next turn, eight times out of eight (22nd)."""
    g = position(mine, theirs, hand=hand, deck=("Grass Energy",) * 20, prizes=(5, 2), turn=9)
    turn(g)
    assert not left_open(g)


def test_a_win_on_a_coin_or_a_hidden_card_is_not_sure():
    """Promise."""
    confused = position([("Charizard ex", "RR")], ["Applin"], prizes=(1, 6))
    assert win.winning(confused, 0, 500) == (("attack", "0"),)
    confused.seats[0].active.status = ("confused",)
    assert win.winning(confused, 0, 500) is None
    for looked in (True, False):  # the one Energy it lacks is in the deck, or else a Prize card
        g = position([("Charizard ex", "R"), "Pidgey"], ["Applin"], hand=("Earthen Vessel", "Iono"), prizes=(1, 6), deck=("Pidgey",) * 5 + ("Fire Energy",))
        g.cards[g.seats[0].prizes[0]] = g.cards[g.seats[0].hand[1]]
        g.seats[0].looked = looked
        assert (win.winning(g, 0, 500) is not None) == looked


# What a critic saw Hard overlook in two matches (24th). Each position late in a match, with the decks as they are played; two shuffles, as one alone
# turns with a single card of either list.

def real(mine, theirs, shuffle, names=("Charizard", "Dragapult"), **more) -> C.Game:
    decks = [random.Random(shuffle).sample(deck_list(name), 25) for name in names]
    return position(mine, theirs, deck=decks[0], foe_deck=decks[1], **{"foe_hand": ("Nest Ball", "Iono"), **more})


def a_hurt_one_goes_back(shuffle: int) -> bool:
    """Charizard ex with 130 HP left struck and stood there for Phantom Dive's 200, a fresh one with its Energy behind it."""
    g = real([("Charizard ex", "RR", 200), ("Charizard ex", "RR"), ("Charizard ex", "RRR"), "Chi-Yu", "Fezandipiti ex", "Pidgey"],
             [("Dragapult ex", "RP"), ("Bloodmoon Ursaluna ex", "R"), "Dreepy", "Dreepy", "Manaphy"], shuffle,
             hand=("Boss's Orders", "Fire Energy", "Iono", "Ultra Ball"), prizes=(3, 5), turn=9)
    hurt, kinds = g.seats[0].active, [m[0] for m in turn(g)]
    return g.seats[0].active is not hurt and kinds[-1] == "attack" and "energy" in kinds


def thorns(shuffle: int, *hand: str, bench: tuple = ()) -> C.Game:
    """Iron Thorns ex with 10 HP left in front, which falls whatever is done, the Energy of the turn laid, four Prize cards for them to take."""
    g = real([("Iron Thorns ex", "LLL", 220), "Iron Hands ex", ("Miraidon ex", "L", 0, "Bravery Charm"), ("Raikou", "LL", 0, "Bravery Charm"), "Iron Hands ex", *bench],
             [("Gardevoir ex", "PPP", 140), ("Munkidori", "D", 0, "Bravery Charm"), ("Mimikyu", "P"), "Kirlia", "Munkidori", "Ralts"], shuffle,
             ("Miraidon", "Gardevoir"), prizes=(4, 4), turn=9, stadium="Artazon", hand=(*hand, "Energy Switch", "Professor's Research", "Arven", "Lightning Energy"),
             foe_hand=("Boss's Orders", "Artazon", "Gardevoir ex", "Manaphy", "Arven", "Kirlia", "Gardevoir ex"))
    g.seats[0].attached = g.seats[0].stadium_used = True
    return g


def no_two_prize_cards_are_laid_on_the_bench(shuffle: int) -> bool:
    """It laid Fezandipiti ex there, with Iron Thorns ex the last four Prize cards."""
    g = thorns(shuffle, "Fezandipiti ex", "Boss's Orders")
    return ("bench", g.seats[0].hand[0]) not in turn(g, seed=shuffle)


def the_one_that_falls_is_pulled_up(shuffle: int) -> bool:
    """Boss's Orders on Munkidori, 160 HP with its Charm, for 140, with Kirlia beside it that 140 takes."""
    g = thorns(shuffle, "Boss's Orders", bench=("Fezandipiti ex",))
    orders, theirs = g.seats[0].hand[0], [m.id for m in g.seats[1].mons()]
    return any(m[:2] == ("play", orders) for m in turn(g, seed=shuffle)) and any(g.mon(mid) is None for mid in theirs)


def a_knock_out_that_loses_is_left(shuffle: int) -> bool:
    """A hurt Charizard ex before it that can neither strike nor go back, behind it a fresh one that takes the last two Prize cards once it stands in
    front: the best a critic saw Hard do, and it stays."""
    g = real([("Bloodmoon Ursaluna ex", "PR", 180), "Dreepy"], [("Charizard ex", "", 250), ("Chi-Yu", "R"), ("Charizard ex", "RRR"), "Duskull"], shuffle,
             ("Dragapult", "Charizard"), hand=("Dragapult ex", "Ultra Ball"), prizes=(6, 2), turn=13,
             foe_hand=("Iono", "Pidgeot ex", "Chi-Yu", "Chi-Yu", "Buddy-Buddy Poffin", "Charmander", "Fezandipiti ex"))
    turn(g, seed=shuffle)
    return g.seats[1].active.damage == 250 and not left_open(g)


def energy_goes_to_whoever_it_does_something_for(shuffle: int) -> bool:
    """It laid Crispin's Energy and the one of its turn on Bloodmoon Ursaluna ex, whose Blood Moon asks for one by now; Drakloak with the Sparkling
    Crystal, the way out, got neither."""
    g = real([("Bloodmoon Ursaluna ex", "PR", 180), ("Drakloak", "", 0, "Sparkling Crystal")],
             [("Charizard ex", "", 250), ("Chi-Yu", "R"), ("Charizard ex", "RRR"), "Duskull", "Charmeleon", "Charmander"], shuffle,
             ("Dragapult", "Charizard"), hand=("Crispin", "Boss's Orders", "Earthen Vessel"), prizes=(6, 2), turn=19, stadium="Artazon",
             discard=("Dreepy", "Drakloak", "Dragapult ex", "Dragapult ex", "Manaphy", "Fire Energy", "Psychic Energy", "Psychic Energy",
                      "Buddy-Buddy Poffin", "Ultra Ball", "Nest Ball", "Super Rod", "Crispin", "Boss's Orders", "Arven"),
             foe_hand=("Iono", "Buddy-Buddy Poffin", "Technical Machine: Evolution", "Charizard ex", "Chi-Yu", "Arven"))
    front, behind = [m.id for m in g.seats[0].mons()]
    turn(g, seed=shuffle)
    return not (len(g.mon(front).energy) > 2 and not g.mon(behind).energy)


@pytest.mark.parametrize("so", [a_hurt_one_goes_back, no_two_prize_cards_are_laid_on_the_bench, the_one_that_falls_is_pulled_up, a_knock_out_that_loses_is_left,
                                energy_goes_to_whoever_it_does_something_for])
def test_a_position_out_of_a_match_is_played_well(so):
    assert [so(shuffle) for shuffle in range(2)] == [True, True]


def test_a_look_ends(monkeypatch):
    """Promise: no look for a win, or for a safe end of the turn, makes more positions than it was given, whatever the other side is asked on the
    way. Its answers and the coins were not counted, up to nearly twice as many (29th)."""
    made, real, looks = [0], win.made, 0

    def counted(g: C.Game, move: tuple[str, ...]) -> C.Game:
        made[0] += 1
        return real(g, move)

    monkeypatch.setattr(win, "made", counted)
    for seed, decks in enumerate((("Dragapult", "Festival"), ("Miraidon", "Gardevoir"))):
        g = registry.build_match(seed, *decks, lambda s: None, lambda s: None).game
        bots = [Bot(seat, "regular", random.Random(seed)) for seat in ("p1", "p2")]
        while not g.over and g.turn < 14:
            me = C.mover(g)
            if g.turn > 5 and g.asked is None and g.phase == "main":
                for look in (lambda w: win.Watch(me, g.turn, Policy(), 60).refuge(w), lambda w: win.Search(me, g.turn, 60).line(w)):
                    made[0], looks = 0, looks + 1
                    look(win.blind(g, me))
                    assert made[0] <= 60
            C.make(g, bots[me].move(g))
    assert looks > 50


def test_the_safe_way_out_is_one_that_is_there():
    """Hard named a retreat paid with an Energy that no longer lay on that Pokémon, but another like it: the table refused it and ended its turn
    (29th). Asked twice in a turn, about positions that differ only in which of two like cards lies where."""
    g = position([("Radiant Charizard", "RRR", 100), ("Charizard ex", "RR"), "Duskull"], [("Dipplin", "G"), ("Dipplin", "G"), "Dipplin", "Applin", "Goldeen", "Grookey"],
                 prizes=(2, 1), turn=10, stadium="Festival Grounds")
    g.seats[0].supporter = g.seats[0].attached = True
    watch, front = win.Watch(0, g.turn, Policy(), 6000), g.seats[0].active
    for _ in range(2):
        world = win.blind(g, 0)
        line = watch.refuge(world)
        assert line and line[0][0] == "retreat" and line[0] in C.moves(world)
        front.energy[:], g.seats[0].deck[:3] = g.seats[0].deck[:3], front.energy[:]


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_what_does_something_besides_finding_nothing_is_done(level):
    """While that was mended Charmeleon stayed what it was once no Fire Energy was left to come with Charizard ex."""
    g = position([("Charmeleon", "RR"), "Pidgey"], [("Dreepy", ""), "Drakloak"], hand=("Charizard ex",), deck=("Chi-Yu", "Iono") * 5, turn=5)
    g.seats[0].looked = True
    turn(g, level)
    assert "Charizard ex" in [g.face(m).name for m in g.seats[0].mons()]

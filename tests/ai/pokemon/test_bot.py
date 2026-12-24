"""The bot does nothing a person at the table would laugh at."""
from __future__ import annotations

import random

import pytest

from src.ai.pokemon import registry, think, win
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.port import PORT
from src.cards.pokemon.printed.decks import deck_list
from src.engine import pokemon_core as C
from src.table.games.pokemon import GAME
from tests.cards.pokemon.test_printed_cards import position


def turn(g: C.Game, level: str = "hard", seed: int = 1) -> list[tuple[str, ...]]:
    """What the bot in seat 0 does with its turn."""
    bot, made, begun = Bot("p1", level, random.Random(seed)), [], g.turn
    while not g.over and g.turn == begun and C.mover(g) == 0:
        made.append(bot.move(g))
        C.make(g, made[-1])
    return made


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_it_does_not_pay_its_only_energy_to_retreat_and_then_not_attack(level):
    g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Fire Energy", "Pidgey") * 5)
    assert "retreat" not in [m[0] for m in turn(g, level)]


def test_it_retreats_to_attack():
    g = position([("Pidgey", "R", 50), ("Charizard ex", "RR")], [("Dragapult ex", "RP", 150)], deck=("Pidgey",) * 10)
    made = [m[0] for m in turn(g)]
    assert "retreat" in made and "attack" in made


@pytest.mark.parametrize("energy, attacks", (("WW", True), ("", False)))
def test_it_blows_their_active_away_only_to_attack_what_comes(energy, attacks):
    """Iron Bundle leaves play for it: that is a card spent on this turn's attack, not on nothing."""
    g = position([("Chien-Pao ex", energy), "Iron Bundle", "Frigibax"], ["Charizard ex", "Pidgey"],
                 deck=("Pidgey",) * 10)
    made = turn(g)
    if "attack" not in [m[0] for m in made]:
        assert "Iron Bundle" not in [g.cards[m[1]].name for m in made if m[0] == "ability"]
    assert attacks == ("attack" in [m[0] for m in made])


def test_it_takes_the_win_that_is_there():
    g = position([("Charizard ex", "RR"), "Pidgey"], [("Drakloak", ""), "Dragapult ex"], prizes=(1, 6),
                 hand=("Boss's Orders", "Iono", "Pidgey"))
    turn(g)
    assert g.over and g.winner == 0


@pytest.mark.parametrize("deck", ("Miraidon", "Festival"))
def test_a_match_of_bots_ends(deck):
    match = registry.build_match(5, "Charizard", deck, registry.BOTS["regular"](1, ""), registry.BOTS["regular"](2, ""))
    g = match.game
    while (d := PORT.decision(g)) is not None:
        assert g.turn < 200
        assert PORT.apply(g, match.bots[d.seat].decide(g, d, PORT)).ok


@pytest.mark.parametrize("hand, mine, theirs, turn_no, never", [
    # The Technical Machine goes at the end of the turn, and on the first one nobody attacks (2026-12-22).
    (("Technical Machine: Evolution", "Fire Energy"), ["Charmander", "Charmander"], ["Dreepy"], 1, "Technical Machine: Evolution"),
    (("Buddy-Buddy Poffin",), ["Pidgeot ex", "Charmander"], ["Dreepy"], 5, "Buddy-Buddy Poffin"),  # nothing in the deck fits
])
def test_regular_spends_no_card_for_nothing(hand, mine, theirs, turn_no, never):
    deck = ("Fire Energy", "Charizard ex") * 6 if never == "Buddy-Buddy Poffin" else ("Charmeleon", "Fire Energy") * 6
    g = position(mine, theirs, hand=hand, deck=deck, turn=turn_no)
    made = turn(g, "regular")
    assert never not in [g.cards[m[1]].name for m in made if m[0] == "play"], made


def test_regular_attacks_with_the_technical_machine_it_plays():
    g = position([("Pidgey", "", 0), "Charmander", "Charmander"], ["Dreepy"], hand=("Technical Machine: Evolution", "Fire Energy"),
                 deck=("Charmeleon", "Fire Energy") * 6)
    made = turn(g, "regular")
    if "Technical Machine: Evolution" in [g.cards[m[1]].name for m in made if m[0] == "play"]:
        assert "attack" in [m[0] for m in made]
        assert sum(g.face(m).name == "Charmeleon" for m in g.seats[0].mons()) == 2


def test_a_dealt_match_is_played_out_from_any_point():
    match = registry.build_match(6, "Dragapult", "Gardevoir", registry.BOTS["regular"](1, ""), registry.BOTS["regular"](2, ""))
    g = match.game
    for n in range(40):
        d = PORT.decision(g)
        if n % 13 == 0:
            assert GAME.play_out(g.copied(), "p1", 1) in (0.0, 0.5, 1.0)
        PORT.apply(g, match.bots[d.seat].decide(g, d, PORT))


def left_open(g: C.Game) -> bool:
    """Whether the other side, whose turn has begun, wins in it with nothing but what lies in play."""
    assert not g.over and g.mover == 1
    g.seats[1].hand.clear()
    bot = Bot("p2", "hard", random.Random(1))
    while not g.over and C.mover(g) is not None and g.mover == 1:
        C.make(g, bot.move(g) if C.mover(g) == 1 else C.moves(g)[0])
    return g.over and g.winner == 1


@pytest.mark.parametrize("seed", range(3))
def test_a_win_of_two_moves_goes_before_a_strong_attack(seed):
    """Dusknoir takes the one in front, the attack the last one they have (Hard against Hard, 2026-12-22): it evolved Duskull
    and only took the first, eight times out of eight."""
    g = position([("Charizard ex", "RR", 200), ("Charmeleon", "RR"), "Charmander", "Dusknoir", "Duskull", "Fezandipiti ex"],
                 ["Goldeen", "Applin"], hand=("Boss's Orders", "Dusclops", "Fire Energy", "Pidgeot ex"), prizes=(3, 6), turn=9)
    turn(g, seed=seed)
    assert g.over and g.winner == 0


def test_the_last_prize_card_goes_before_the_empty_deck_that_wins_after_the_turn():
    """Both win, and it ended its turn with the winning attack standing there (a critic saw Hard do so in Nine Fires,
    2026-12-24)."""
    g = position([("Charizard ex", "RR", 200), ("Charmeleon", "RR"), "Charmander", "Dusknoir", "Duskull", "Fezandipiti ex"],
                 ["Goldeen", "Applin"], hand=("Boss's Orders", "Dusclops", "Fire Energy", "Pidgeot ex"), prizes=(3, 6), turn=9)
    g.seats[1].deck = []
    turn(g)
    assert g.winner == 0 and g.cause != "deck_out"


def test_a_hurt_one_in_front_falls_to_the_counters_once_it_is_sent_back():
    """Boss's Orders sends Goldeen, 40 HP left, to the Bench: Phantom Dive takes the new one in front and its counters take
    Goldeen, the last two Prize cards (Hard against Hard, 2026-12-22): it hit Goldeen where it stood and took one."""
    g = position(["Drakloak", ("Drakloak", "PR"), ("Dragapult ex", "PR", 0, "Sparkling Crystal"), "Manaphy", "Drakloak"],
                 [("Goldeen", "", 10), "Grookey", "Grookey", "Grookey"], turn=9, prizes=(2, 6), hand=(
                     "Boss's Orders", "Buddy-Buddy Poffin", "Crispin", "Fire Energy", "Iono", "Night Stretcher", "Psychic Energy",
                     "Psychic Energy", "Rare Candy", "Ultra Ball"))
    turn(g)
    assert g.over and g.winner == 0


@pytest.mark.parametrize("mine, theirs, hand", [
    # Miraidon ex took two Prize cards and stood there with 90 HP before the next Charizard ex.
    ([("Miraidon ex", "LLL", 180, "Bravery Charm"), "Latias ex", ("Iron Hands ex", "L", 0, "Bravery Charm"), "Iron Hands ex", "Fezandipiti ex"],
     [("Charizard ex", "RR", 280), ("Charizard ex", "RR"), ("Charizard ex", "R")], ("Battle Cage", "Lightning Energy")),
    # A second small one on the Bench is the Prize card that Phantom Dive's six counters still want.
    (["Manaphy"], [("Dragapult ex", "PR"), "Bloodmoon Ursaluna ex", ("Drakloak", "R"), "Manaphy"],
     ("Dipplin", "Grass Energy", "Grookey", "Goldeen")),
])
def test_it_does_not_end_its_turn_open_to_a_win_in_plain_sight(mine, theirs, hand):
    """Both from Hard against Hard (2026-12-22): it lost there in their next turn, eight times out of eight."""
    g = position(mine, theirs, hand=hand, deck=("Grass Energy",) * 20, prizes=(5, 2), turn=9)
    turn(g)
    assert not left_open(g)


def test_a_win_that_hangs_on_a_coin_or_on_a_hidden_card_is_not_sure():
    confused = position([("Charizard ex", "RR")], ["Applin"], prizes=(1, 6))
    assert win.winning(confused, 0, 500) == (("attack", "0"),)
    confused.seats[0].active.status = ("confused",)
    assert win.winning(confused, 0, 500) is None

    def drawn(looked: bool) -> bool:
        """The one Energy it lacks is in the deck or a Prize card."""
        g = position([("Charizard ex", "R"), "Pidgey"], ["Applin"], hand=("Earthen Vessel", "Iono"), prizes=(1, 6),
                     deck=("Pidgey",) * 5 + ("Fire Energy",))
        g.cards[g.seats[0].prizes[0]] = g.cards[g.seats[0].hand[1]]
        g.seats[0].looked = looked
        return win.winning(g, 0, 500) is not None

    assert drawn(True) and not drawn(False)

# What a critic saw Hard overlook in two matches (2026-12-24).

def real(mine, theirs, shuffle, names=("Charizard", "Dragapult"), **more) -> C.Game:
    """A position late in a match, by default of Charizard against Dragapult, with the decks as they are played."""
    decks = [random.Random(shuffle).sample(deck_list(name), 25) for name in names]
    return position(mine, theirs, deck=decks[0], foe_deck=decks[1], **{"foe_hand": ("Nest Ball", "Iono"), **more})


def test_a_hurt_one_that_would_fall_goes_back_for_a_fresh_one_that_strikes():
    """Charizard ex with 130 HP left struck and stood there for Phantom Dive's 200, a fresh one with its Energy behind it: two Prize cards.
    And the turn ended with an Energy in the hand. Eight shuffles, as one alone turns with a single card of either list: without the plans it is none."""
    seen = []
    for shuffle in range(8):
        g = real([("Charizard ex", "RR", 200), ("Charizard ex", "RR"), ("Charizard ex", "RRR"), "Chi-Yu", "Fezandipiti ex", "Pidgey"],
                 [("Dragapult ex", "RP"), ("Bloodmoon Ursaluna ex", "R"), "Dreepy", "Dreepy", "Manaphy"], shuffle,
                 hand=("Boss's Orders", "Fire Energy", "Iono", "Ultra Ball"), prizes=(3, 5), turn=9)
        hurt = g.seats[0].active
        kinds = [m[0] for m in turn(g)]
        seen.append(g.seats[0].active is not hurt and kinds[-1] == "attack" and "energy" in kinds)
    assert sum(seen) >= 4, seen


def test_it_aims_at_nothing_an_ability_holds_off():
    """The stars of Moonlight Shuriken fell on a Bench with Manaphy on it: one of the two has to, the Active takes the other."""
    g = position([("Radiant Greninja", "WWW")], ["Charizard ex", "Manaphy", "Dreepy"], deck=("Pidgey",) * 10)
    C.make(g, next(m for m in C.moves(g) if m[0] == "attack"))
    while g.asked is not None and g.asked.kind != "target":
        C.make(g, C.moves(g)[0])
    assert [m[1] for m in think.options(g)] == [g.seats[1].active.id]


def test_it_looks_for_no_second_ability_that_adds_nothing():
    """Irida for another Baxcalibur, when one in play lays down as many Energy as there are."""
    g = position([("Radiant Greninja", "WW"), "Baxcalibur", "Frigibax"], ["Dipplin"], hand=("Irida",),
                 deck=("Baxcalibur", "Superior Energy Retrieval", "Water Energy"))
    C.make(g, next(m for m in C.moves(g) if m[0] == "play"))
    assert think.options(g) == [("stop",)]


GARDEVOIR = [("Gardevoir ex", "PPP", 140), ("Munkidori", "D", 0, "Bravery Charm"), ("Mimikyu", "P"), "Kirlia", "Munkidori", "Ralts"]


def thorns(shuffle: int, *hand: str, bench: tuple = ()) -> C.Game:
    """Iron Thorns ex with 10 HP left in front, which falls whatever is done, the Energy of the turn laid, four Prize
    cards for them to take."""
    g = real([("Iron Thorns ex", "LLL", 220), "Iron Hands ex", ("Miraidon ex", "L", 0, "Bravery Charm"),
              ("Raikou", "LL", 0, "Bravery Charm"), "Iron Hands ex", *bench], GARDEVOIR, shuffle, ("Miraidon", "Gardevoir"), prizes=(4, 4), turn=9, stadium="Artazon",
             hand=(*hand, "Energy Switch", "Professor's Research", "Arven", "Lightning Energy"),
             foe_hand=("Boss's Orders", "Artazon", "Gardevoir ex", "Manaphy", "Arven", "Kirlia", "Gardevoir ex"))
    g.seats[0].attached = g.seats[0].stadium_used = True
    return g


def test_it_lays_no_two_prize_cards_on_the_bench_without_a_use_for_them():
    """Hard laid Fezandipiti ex, 210 HP, there, with Iron Thorns ex the last four Prize cards (24 December 2026)."""
    laid = []
    for shuffle in range(6):
        g = thorns(shuffle, "Fezandipiti ex", "Boss's Orders")
        laid.append(("bench", g.seats[0].hand[0]) in turn(g, seed=shuffle))
    assert sum(laid) <= 1, laid


def test_it_pulls_up_the_one_that_falls():
    """Boss's Orders on Munkidori, 160 HP with its Charm, for 140, with Kirlia beside it that 140 takes (the same turn)."""
    fell = []
    for shuffle in range(6):
        g = thorns(shuffle, "Boss's Orders", bench=("Fezandipiti ex",))
        orders, theirs = g.seats[0].hand[0], [m.id for m in g.seats[1].mons()]
        made = turn(g, seed=shuffle)
        fell.append(any(m[:2] == ("play", orders) for m in made) and any(g.mon(mid) is None for mid in theirs))
    assert sum(fell) >= 5, fell


@pytest.mark.parametrize("front, bench, hand", [
    (("Charizard ex", "RRR"), ("Charizard ex", "", 250), ("Dragapult ex", "Boss's Orders")),  # it pulls the hurt one up
    (("Charizard ex", "", 250), ("Charizard ex", "RRR"), ("Dragapult ex", "Ultra Ball")),  # and leaves it there, turn after turn
])
def test_it_leaves_a_knock_out_that_would_lose_it_the_match(front, bench, hand):
    """The best a critic saw Hard do (24 December 2026), and it stays: a hurt Charizard ex before it that can neither strike nor go back,
    behind it a fresh one that takes the last two Prize cards once it stands in front. For three turns Hard let the hurt one be."""
    for shuffle in range(3):
        g = real([("Bloodmoon Ursaluna ex", "PR", 180), "Dreepy"], [front, ("Chi-Yu", "R"), bench, "Duskull"], shuffle,
                 ("Dragapult", "Charizard"), hand=hand, prizes=(6, 2), turn=13,
                 foe_hand=("Iono", "Pidgeot ex", "Chi-Yu", "Chi-Yu", "Buddy-Buddy Poffin", "Charmander", "Fezandipiti ex"))
        made, stands = turn(g, seed=shuffle), g.seats[1].active
        assert (made[-1], g.face(stands).name, stands.damage) == (("end",), "Charizard ex", 250), (shuffle, made)
        assert not left_open(g)


def test_an_energy_goes_to_whoever_it_does_something_for():
    """Hard, who could win no more, laid Crispin's Energy and the one of its turn on Bloodmoon Ursaluna ex, whose Blood Moon had come down to
    one with four Prize cards taken. Drakloak with the Sparkling Crystal, the way out, got neither (24 December 2026)."""
    dry = []
    for shuffle in range(6):
        g = real([("Bloodmoon Ursaluna ex", "PR", 180), ("Drakloak", "", 0, "Sparkling Crystal")],
                 [("Charizard ex", "", 250), ("Chi-Yu", "R"), ("Charizard ex", "RRR"), "Duskull", "Charmeleon", "Charmander"], shuffle,
                 ("Dragapult", "Charizard"), hand=("Crispin", "Boss's Orders", "Earthen Vessel"), prizes=(6, 2), turn=19, stadium="Artazon",
                 discard=("Dreepy", "Drakloak", "Dragapult ex", "Dragapult ex", "Manaphy", "Fire Energy", "Psychic Energy", "Psychic Energy",
                          "Buddy-Buddy Poffin", "Ultra Ball", "Nest Ball", "Super Rod", "Crispin", "Boss's Orders", "Arven"),
                 foe_hand=("Iono", "Buddy-Buddy Poffin", "Technical Machine: Evolution", "Charizard ex", "Chi-Yu", "Arven"))
        front, behind = [m.id for m in g.seats[0].mons()]
        turn(g, seed=shuffle)
        if len(g.mon(front).energy) > 2 and not g.mon(behind).energy:
            dry.append(shuffle)
    assert not dry


@pytest.mark.parametrize("taken, mine, fits", [
    (0, ("Bloodmoon Ursaluna ex", "RP"), True),  # Blood Moon costs five
    (3, ("Bloodmoon Ursaluna ex", "RP"), False),  # and two by now
    (0, ("Dragapult ex", "P"), True),
    (0, ("Dragapult ex", "P", 0, "Sparkling Crystal"), False),  # one less with the Crystal
    (0, ("Drakloak", "", 0, "Sparkling Crystal"), True),
    (0, ("Drakloak", "P", 0, "Sparkling Crystal"), False),  # for what it becomes, too
    (0, ("Manaphy", "P"), False),
])
def test_what_an_energy_does_goes_by_what_the_attacks_cost_now(taken, mine, fits):
    """A Fire Energy, the one of the turn as well as the one that Crispin lays down."""
    g = position(["Pidgey", mine, "Charmander"], ["Pidgey"], hand=("Fire Energy", "Crispin"), prizes=(6, 6 - taken), deck=("Psychic Energy", "Fire Energy") * 5)
    m = g.seats[0].bench[0]
    assert (("energy", g.seats[0].hand[0], m.id) in think.options(g)) == fits
    C.make(g, ("play", g.seats[0].hand[1]))
    while g.asked is not None and g.asked.kind != "attach":
        moves = C.moves(g)
        C.make(g, next((x for x in moves if g.cards[x[1]].type == ("P" if "hand" in g.asked.prompt else "R")), moves[0]))
    assert (("pick", m.id) in think.options(g)) == fits

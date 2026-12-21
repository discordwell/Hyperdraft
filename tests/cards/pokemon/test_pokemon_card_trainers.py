"""The Trainer cards of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves.
"""

from __future__ import annotations

import asyncio

from pokemon_card_rig import Table
from src.engine.types import EventType, ZoneType


def test_professors_research_discards_the_hand_and_draws_7():
    """Professor's Research: "Discard your hand and draw 7 cards." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    research = table.card("Professor's Research", ZoneType.HAND)
    held = [table.card(name, ZoneType.HAND) for name in ("Potion", "Water Energy")]
    for _ in range(9):
        table.card("Water Energy", ZoneType.LIBRARY)

    table.play(research, "PKM_PLAY_SUPPORTER")

    assert len(table.zone("hand")) == 7 and len(table.zone("library")) == 2
    assert table.zone("graveyard") == [held[0].id, held[1].id, research.id]


def test_professors_research_with_3_cards_left_draws_3_and_the_game_goes_on():
    """A card that draws past the deck draws what is there; only the turn's own
    draw from an empty deck loses the game."""
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    research = table.card("Professor's Research", ZoneType.HAND)
    for _ in range(3):
        table.card("Water Energy", ZoneType.LIBRARY)

    table.play(research, "PKM_PLAY_SUPPORTER")

    assert len(table.zone("hand")) == 3 and table.zone("library") == []
    assert not table.state.players[table.me].has_lost
    assert not table.game.is_game_over()
    [partial] = table.logged(EventType.PKM_REVEAL, result="professors_research_partial_draw")
    assert (partial.payload["requested"], partial.payload["available"]) == (7, 3)

    asyncio.run(table.turns.run_turn(table.them))  # their turn: they draw from their own empty deck

    assert table.state.players[table.them].has_lost
    assert table.game.is_game_over()


def test_judge_each_player_shuffles_their_hand_into_their_deck_and_draws_4():
    """Judge: "Each player shuffles their hand into their deck and draws 4 cards." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    judge = table.card("Judge", ZoneType.HAND)
    mine = [table.card("Potion", ZoneType.HAND) for _ in range(2)]
    theirs = [table.card("Switch", ZoneType.HAND, owner=table.them) for _ in range(6)]
    for pid in (table.me, table.them):
        for _ in range(3):
            table.card("Water Energy", ZoneType.LIBRARY, owner=pid)

    table.play(judge, "PKM_PLAY_SUPPORTER")

    assert (len(table.zone("hand")), len(table.zone("hand", table.them))) == (4, 4)
    assert (len(table.zone("library")), len(table.zone("library", table.them))) == (1, 5)
    assert table.zone("graveyard") == [judge.id]
    in_game = set(table.zone("hand")) | set(table.zone("library"))
    assert {card.id for card in mine} <= in_game
    assert {card.id for card in theirs} <= set(table.zone("hand", table.them)) | set(table.zone("library", table.them))
    draws = [(e.payload["player"], e.payload["count"]) for e in table.logged(EventType.DRAW)]
    assert draws == [(table.me, 4), (table.them, 4)]


def _belted_squirtle(defender: str):
    table = Table()
    squirtle = table.card("Squirtle", ZoneType.ACTIVE_SPOT)
    table.power(squirtle, 0)
    belt = table.card("Choice Belt", ZoneType.HAND)
    table.play(belt)  # one Pokémon to hold it: it attaches at once
    assert squirtle.state.attached_tool == belt.id
    target = table.card(defender, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card("Pidgey", ZoneType.BENCH, owner=table.them)
    table.attack(0)
    [placed] = table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=target.id)
    return placed.payload["count"]


def test_choice_belt_does_30_more_to_the_opponents_active_pokemon_ex():
    """Choice Belt: "The attacks of the Pokemon this card is attached to do 30 more
    damage to your opponent's Active Pokemon ex." Water Gun's 20 + 30, doubled by Weakness."""
    assert _belted_squirtle("Charizard ex") == (20 + 30) * 2 // 10


def test_choice_belt_does_nothing_more_to_a_pokemon_that_is_not_ex():
    assert _belted_squirtle("Charmander") == 20 * 2 // 10


USE_STADIUM = {"action_type": "PKM_USE_STADIUM"}


def _artazon_table():
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Charmander", ZoneType.ACTIVE_SPOT, owner=table.them)
    artazon = table.card("Artazon", ZoneType.HAND, owner=table.them)
    table.zone("hand", table.them).remove(artazon.id)  # played by the opponent on their turn
    table.state.zones["stadium_zone"].objects.append(artazon.id)
    artazon.zone = ZoneType.STADIUM_ZONE
    return table, artazon


def test_artazon_once_during_each_players_turn_benches_a_basic_without_a_rule_box():
    """Artazon: "Once during each player's turn, that player may search their deck for
    a Basic Pokemon that doesn't have a Rule Box and put it onto their Bench. Then,
    that player shuffles their deck." """
    from src.engine.game import make_pokemon

    table, artazon = _artazon_table()
    basic_ex = make_pokemon(name="Test Basic ex", hp=200, pokemon_type="C", evolution_stage="Basic", is_ex=True)
    squirtle = table.card("Squirtle", ZoneType.LIBRARY)
    table.card("Wartortle", ZoneType.LIBRARY)  # a Stage 1
    table.card(basic_ex, ZoneType.LIBRARY)      # a Rule Box
    pidgey = table.card("Pidgey", ZoneType.LIBRARY)
    table.card("Pidgey", ZoneType.LIBRARY)      # listed once by name
    assert [a["label"] for a in table.legal() if a["type"] == "PKM_USE_STADIUM"] == ["Use Artazon"]

    table.act(**USE_STADIUM)

    assert table.choice_kind() == "artazon"
    assert table.options() == [squirtle.id, pidgey.id]
    table.answer([pidgey.id])
    assert table.zone("bench") == [pidgey.id] and pidgey.zone == ZoneType.BENCH
    assert len(table.zone("library")) == 4
    assert [e.payload for e in table.logged(EventType.PKM_USE_ABILITY)] == [
        {"player": table.me, "stadium_id": artazon.id, "ability_name": "Artazon"}]
    assert table.logged(EventType.PKM_PLAY_BASIC, pokemon_id=pidgey.id)

    assert table.refusal(**USE_STADIUM) == "You already used Artazon this turn."
    assert not [a for a in table.legal() if a["type"] == "PKM_USE_STADIUM"]
    assert table.refusal(table.them, **USE_STADIUM) is None  # each player's own once
    table.turns._reset_turn_flags(table.me)
    assert table.refusal(**USE_STADIUM) is None


def test_artazon_is_refused_with_no_stadium_in_play_or_a_full_bench():
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    assert table.refusal(**USE_STADIUM) == "No Stadium in play can be used."

    table, artazon = _artazon_table()
    for _ in range(5):
        table.card("Pidgey", ZoneType.BENCH)
    assert table.refusal(**USE_STADIUM) == "Your Bench is full."


# ---------------------------------------------------------------------------
# The Trainers whose effect the engine already made
# ---------------------------------------------------------------------------


def test_nest_ball_puts_a_basic_from_the_deck_onto_the_bench():
    """Nest Ball: "Search your deck for a Basic Pokemon and put it onto your Bench.
    Then, shuffle your deck." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    ball = table.card("Nest Ball", ZoneType.HAND)
    squirtle = table.card("Squirtle", ZoneType.LIBRARY)
    table.card("Wartortle", ZoneType.LIBRARY)

    table.play(ball)  # one Basic to choose, or none: the person chooses
    assert table.options() == [squirtle.id]
    table.answer([squirtle.id])

    assert table.zone("bench") == [squirtle.id]
    assert table.names("library") == ["Wartortle"]


def test_ultra_ball_discards_2_and_puts_a_pokemon_from_the_deck_into_the_hand():
    """Ultra Ball: "Discard 2 cards from your hand. Search your deck for a Pokemon and
    put it into your hand. Then, shuffle your deck." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    ball = table.card("Ultra Ball", ZoneType.HAND)
    discards = [table.card("Potion", ZoneType.HAND), table.card("Switch", ZoneType.HAND)]
    blastoise = table.card("Blastoise ex", ZoneType.LIBRARY)
    table.card("Water Energy", ZoneType.LIBRARY)

    table.play(ball)  # two other cards: they are the discard
    table.answer([blastoise.id])

    assert table.zone("hand") == [blastoise.id]
    assert table.zone("graveyard") == [card.id for card in discards] + [ball.id]


def test_rare_candy_evolves_a_basic_straight_into_its_stage_2():
    """Rare Candy: "... put that card onto the Basic Pokemon to evolve it, skipping the Stage 1." """
    table = Table()
    squirtle = table.card("Squirtle", ZoneType.ACTIVE_SPOT)
    candy = table.card("Rare Candy", ZoneType.HAND)
    table.card("Blastoise ex", ZoneType.HAND)

    table.play(candy)  # one pair: it resolves at once

    assert squirtle.name == "Blastoise ex" and table.zone("active_spot") == [squirtle.id]
    assert table.logged(EventType.PKM_EVOLVE, pokemon_id=squirtle.id, via="Rare Candy")


def test_switch_switches_the_active_with_a_benched_pokemon():
    """Switch: "Switch your Active Pokemon with 1 of your Benched Pokemon." """
    table = Table()
    lapras = table.card("Lapras", ZoneType.ACTIVE_SPOT)
    squirtle = table.card("Squirtle", ZoneType.BENCH)
    pidgey = table.card("Pidgey", ZoneType.BENCH)
    switch = table.card("Switch", ZoneType.HAND)

    table.play(switch)
    table.answer([pidgey.id])

    assert table.zone("active_spot") == [pidgey.id]
    assert set(table.zone("bench")) == {lapras.id, squirtle.id}


def test_potion_heals_30_from_1_of_your_pokemon():
    """Potion: "Heal 30 damage from 1 of your Pokemon." """
    table = Table()
    lapras = table.card("Lapras", ZoneType.ACTIVE_SPOT, damage=5)
    potion = table.card("Potion", ZoneType.HAND)

    table.play(potion)  # one damaged Pokémon: it resolves at once

    assert lapras.state.damage_counters == 2


def test_super_rod_shuffles_up_to_3_pokemon_and_basic_energy_from_the_discard_into_the_deck():
    """Super Rod: "Choose up to 3 in any combination of Pokemon and basic Energy cards
    from your discard pile and shuffle them into your deck." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    rod = table.card("Super Rod", ZoneType.HAND)
    squirtle, energy, potion = (table.card(name, ZoneType.GRAVEYARD) for name in ("Squirtle", "Water Energy", "Potion"))

    table.play(rod)
    assert table.options() == [squirtle.id, energy.id]  # a Trainer is not offered
    table.answer([squirtle.id, energy.id])

    assert sorted(table.zone("library")) == sorted([squirtle.id, energy.id])
    assert table.zone("graveyard") == [potion.id, rod.id]


def test_boss_orders_switches_in_1_of_the_opponents_benched_pokemon():
    """Boss's Orders: "Switch in 1 of your opponent's Benched Pokemon to the Active Spot." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    charmander = table.card("Charmander", ZoneType.ACTIVE_SPOT, owner=table.them)
    growlithe = table.card("Growlithe", ZoneType.BENCH, owner=table.them)
    boss = table.card("Boss's Orders", ZoneType.HAND)

    table.play(boss, "PKM_PLAY_SUPPORTER")  # one Benched Pokémon: it resolves at once

    assert table.zone("active_spot", table.them) == [growlithe.id]
    assert table.zone("bench", table.them) == [charmander.id]


def test_iono_each_player_draws_a_card_for_each_of_their_remaining_prizes():
    """Iono: "Each player shuffles their hand into their deck. Then, each player draws a
    card for each of their remaining Prize cards." """
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    iono = table.card("Iono", ZoneType.HAND)
    table.card("Potion", ZoneType.HAND)
    for pid in (table.me, table.them):
        for _ in range(8):
            table.card("Water Energy", ZoneType.LIBRARY, owner=pid)
    table.state.players[table.them].prizes_remaining = 4

    table.play(iono, "PKM_PLAY_SUPPORTER")

    assert (len(table.zone("hand")), len(table.zone("hand", table.them))) == (6, 4)
    assert len(table.zone("library")) == 9 - 6

"""An evolved Pokémon keeps the cards it evolved from under it.

An evolution used to delete the card it evolved with: a knocked-out Stage 2
put one card in the discard pile, not three, still carrying its damage
counters, and Super Rod could never bring the Basic back. Now the Pokémon in
play keeps its object id and the cards beneath it stay in the game, linked
from ``state.evolved_from_id`` top down, and a knockout discards the whole
stack with no play state left on any card.

The tests read the stack through ``evolved_from_id``, a field the engine has
always had, and drive ``apply_pokemon_action``, ``check_knockouts`` and
``game.submit_choice``.
"""

from __future__ import annotations

from src.cards.pokemon.sv_starter import (
    BLASTOISE_EX,
    CHARMANDER,
    CHOICE_BELT,
    FIRE_ENERGY,
    LAPRAS,
    PIDGEY,
    RARE_CANDY,
    SQUIRTLE,
    SUPER_ROD,
    SWITCH,
    WARTORTLE,
    WATER_ENERGY,
)
from src.engine.game import Game
from src.engine.pokemon_legal_actions import apply_pokemon_action
from src.engine.types import EventType, ZoneType


class Table:
    """Two seats, ``me`` to move on game turn 5, neither a bot. Both seats
    have six Prize cards, so a knockout does not end the game."""

    def __init__(self):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        self.turns = self.game.turn_manager
        ts = self.turns.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 5
        ts.first_player_id = ts.active_player_id = self.me
        self.game.state.active_player = self.me
        for pid in (self.me, self.them):
            for _ in range(6):
                self.card(FIRE_ENERGY, ZoneType.PRIZE_CARDS, owner=pid)
            self.game.state.players[pid].prizes_remaining = 6

    def card(self, card_def, zone, owner=None):
        obj = self.game.create_object(
            name=card_def.name, owner_id=owner or self.me, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.turns_in_play = 1
        return obj

    def zone(self, key: str, owner=None) -> list[str]:
        return self.game.state.zones[f"{key}_{owner or self.me}"].objects

    def names(self, key: str, owner=None) -> list[str]:
        return [self.game.state.objects[i].name for i in self.zone(key, owner)]

    def act(self, **action):
        ok, reason, events = apply_pokemon_action(self.game, self.me, action)
        assert (ok, reason) == (True, "")
        return events

    def evolve(self, pokemon, card_def):
        evolution = self.card(card_def, ZoneType.HAND)
        self.act(action_type="PKM_EVOLVE", card_id=evolution.id, target_id=pokemon.id)
        self.turns._reset_turn_flags(self.me)  # a turn later, it may evolve again
        return evolution

    def answer(self, selected):
        choice = self.game.state.pending_choice
        ok, reason, events = self.game.submit_choice(choice.id, self.me, selected)
        assert (ok, reason) == (True, "")
        return events

    def attach(self, pokemon, card_def, count):
        for _ in range(count):
            energy = self.card(card_def, ZoneType.HAND)
            self.act(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id, target_id=pokemon.id)
            self.game.state.players[self.me].energy_attached_this_turn = False

    def knock_out(self, pokemon):
        pokemon.state.damage_counters = pokemon.card_def.hp // 10
        return self.game.combat_manager.check_knockouts()


def beneath(game: Game, pokemon) -> list:
    """The cards under ``pokemon``, top down, read from the stack links."""
    out = []
    link = pokemon.state.evolved_from_id
    while link is not None and link in game.state.objects:
        out.append(game.state.objects[link])
        link = game.state.objects[link].state.evolved_from_id
    return out


def in_a_zone_list(game: Game, obj_id: str) -> bool:
    return any(obj_id in zone.objects for zone in game.state.zones.values())


def test_an_evolution_keeps_every_card_and_the_pokemons_id():
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    objects = len(table.game.state.objects) + 1  # with the Wartortle card

    wartortle_card = table.evolve(squirtle, WARTORTLE)

    assert len(table.game.state.objects) == objects
    assert table.zone("active_spot") == [squirtle.id]
    assert squirtle.name == "Wartortle"
    under = beneath(table.game, squirtle)
    assert [(card.id, card.name) for card in under] == [(wartortle_card.id, "Squirtle")]
    assert under[0].zone == ZoneType.BATTLEFIELD and not in_a_zone_list(table.game, under[0].id)
    assert table.zone("hand") == []


def test_a_knocked_out_stage_2_puts_its_three_cards_in_the_discard_with_no_counters():
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(PIDGEY, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.evolve(squirtle, WARTORTLE)
    table.evolve(squirtle, BLASTOISE_EX)
    table.attach(squirtle, WATER_ENERGY, 2)
    squirtle.state.status_conditions = {"poisoned"}

    events = table.knock_out(squirtle)

    assert [name for name in table.names("graveyard") if name != "Water Energy"] == [
        "Blastoise ex", "Wartortle", "Squirtle"]
    assert table.names("graveyard").count("Water Energy") == 2
    for card_id in table.zone("graveyard"):
        card = table.game.state.objects[card_id]
        assert card.zone == ZoneType.GRAVEYARD
        assert (card.state.damage_counters, card.state.status_conditions, card.state.attached_energy,
                card.state.evolved_from_id) == (0, set(), [], None), card.name
    assert table.game.state.players[table.them].prizes_remaining == 4
    assert [e.payload["prize_count"] for e in events if e.type == EventType.PKM_KNOCKOUT] == [2]


def test_a_rare_candy_stage_2_knocked_out_puts_its_two_cards_in_the_discard():
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(PIDGEY, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    blastoise_card = table.card(BLASTOISE_EX, ZoneType.HAND)

    table.act(action_type="PKM_PLAY_ITEM", card_id=candy.id)  # one pair: it resolves at once

    assert squirtle.name == "Blastoise ex" and squirtle.state.evolution_stage_num == 2
    assert [(card.id, card.name) for card in beneath(table.game, squirtle)] == [(blastoise_card.id, "Squirtle")]

    table.knock_out(squirtle)

    assert table.names("graveyard") == ["Rare Candy", "Blastoise ex", "Squirtle"]


def test_super_rod_offers_the_basic_and_the_stage_1_of_a_knocked_out_stage_2():
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.evolve(squirtle, WARTORTLE)
    table.evolve(squirtle, BLASTOISE_EX)
    table.knock_out(squirtle)  # one Benched Pokémon: Lapras steps up at once
    assert table.zone("active_spot") == [lapras.id]
    rod = table.card(SUPER_ROD, ZoneType.HAND)

    table.act(action_type="PKM_PLAY_ITEM", card_id=rod.id)

    choice = table.game.state.pending_choice
    labels = [option["label"] for option in choice.options]
    assert labels == ["Blastoise ex", "Wartortle", "Squirtle"]
    table.answer([option["id"] for option in choice.options if option["label"] == "Squirtle"])
    assert table.names("library") == ["Squirtle"]


def test_a_retreat_and_a_switch_carry_the_stack_with_the_pokemon():
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.evolve(squirtle, WARTORTLE)
    table.attach(squirtle, WATER_ENERGY, 2)
    under = [card.id for card in beneath(table.game, squirtle)]
    assert len(under) == 1

    table.act(action_type="PKM_RETREAT", bench_pokemon_id=lapras.id)

    assert table.zone("bench") == [squirtle.id]
    assert [card.id for card in beneath(table.game, squirtle)] == under

    switch = table.card(SWITCH, ZoneType.HAND)
    table.act(action_type="PKM_PLAY_ITEM", card_id=switch.id)  # one Benched Pokémon: it resolves at once

    assert table.zone("active_spot") == [squirtle.id]
    assert [card.id for card in beneath(table.game, squirtle)] == under
    assert table.game.state.objects[under[0]].zone == ZoneType.BATTLEFIELD
    assert not in_a_zone_list(table.game, under[0])


def test_a_knockout_still_discards_the_energy_and_the_tool():
    """Passes at the base too: the Energy and the Tool go as they did."""
    table = Table()
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(PIDGEY, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.attach(squirtle, WATER_ENERGY, 1)
    belt = table.card(CHOICE_BELT, ZoneType.HAND)
    table.act(action_type="PKM_PLAY_ITEM", card_id=belt.id)
    table.answer([squirtle.id])
    assert squirtle.state.attached_tool == belt.id

    events = table.knock_out(squirtle)

    assert sorted(table.names("graveyard")) == ["Choice Belt", "Squirtle", "Water Energy"]
    assert belt.state.attached_to is None and belt.zone == ZoneType.GRAVEYARD
    assert [e.payload["tool_id"] for e in events if e.type == EventType.PKM_DETACH_TOOL] == [belt.id]

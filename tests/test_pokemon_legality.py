"""A Pokemon move the rules forbid is refused, changes nothing, and says why.

The human's turn used to apply whatever it was handed: an attack with no
Energy, an Asleep Pokemon's attack and the going-first player's turn-1 attack
all went through or silently ended the turn; a retreat to a Pokemon not on the
player's Bench paid its Energy and moved nothing; an Ability ran twice in a
turn; an evolution card from the library or the opponent's hand evolved a
Pokemon, and one could evolve the opponent's; Rare Candy and Ultra Ball were
spent with nothing to do; and the bot did the same through the same private
methods. Each test plays a scripted human turn through
``PokemonTurnManager._run_human_turn`` (or the bot's own phase method),
checks the board first and the engine's answer, ``human_action_result``,
second.
"""

from __future__ import annotations

import asyncio
from unittest.mock import ANY

import pytest

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import (
    BLASTOISE_EX,
    CHARMANDER,
    CHARMELEON,
    FIRE_ENERGY,
    GROWLITHE,
    LAPRAS,
    PIDGEY,
    PROFESSOR_RESEARCH,
    RARE_CANDY,
    SQUIRTLE,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
)
from src.engine.game import Game, make_pokemon
from src.engine.pokemon_legal_actions import legal_pokemon_actions
from src.engine.types import PokemonType, ZoneType

END_TURN = {"action_type": "PKM_END_TURN"}


class Table:
    """Two seats, ``me`` to move on game turn ``turn``; ``me`` went first
    unless ``me_first`` is False. Both seats have Prizes, so the turn manager
    does not read the game as over."""

    def __init__(self, turn: int = 3, me_first: bool = True):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        for player in self.game.state.players.values():
            player.prizes_remaining = 6
        self.turns = self.game.turn_manager
        ts = self.turns.pkm_turn_state
        ts.game_turn_count = ts.turn_number = turn
        ts.first_player_id = self.me if me_first else self.them
        ts.active_player_id = self.me
        self.game.state.active_player = self.me

    def card(self, card_def, zone, owner=None, energy=None):
        obj = self.game.create_object(
            name=card_def.name, owner_id=owner or self.me, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.turns_in_play = 1
        for energy_def in energy or []:
            attached = self.game.create_object(
                name=energy_def.name, owner_id=owner or self.me, zone=ZoneType.BATTLEFIELD,
                characteristics=energy_def.characteristics, card_def=energy_def,
            )
            obj.state.attached_energy.append(attached.id)
        return obj

    def zone(self, key: str, owner=None) -> list[str]:
        return self.game.state.zones[f"{key}_{owner or self.me}"].objects

    def human_turn(self, actions, look=lambda: None):
        """Run the human's main phase on ``actions`` then End turn. Returns, for
        each time the engine asked, ``(look(), the answer stored before it)``."""
        asked = []
        script = iter([*actions, END_TURN])

        async def handler(player_id, state):
            asked.append((look(), getattr(self.turns, "human_action_result", None)))
            return next(script)

        self.turns.human_action_handler = handler
        asyncio.run(self.turns._run_human_turn())
        return asked


def _attack(index: int) -> dict:
    return {"action_type": "PKM_ATTACK", "attack_index": index, "targets": []}


def test_an_attack_without_its_energy_is_refused():
    table = Table(turn=2, me_first=False)
    table.card(GROWLITHE, ZoneType.ACTIVE_SPOT)
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)

    asked = table.human_turn([_attack(0)], look=lambda: squirtle.state.damage_counters)

    assert squirtle.state.damage_counters == 0
    assert [counters for counters, _ in asked] == [0, 0]  # asked again, in the same turn
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "Energy" in answer[1]


def test_the_play_notes_one_energy_flare_is_refused_and_bite_lands():
    """Play note break 1: a Growlithe with one Fire Energy hit Lapras with Flare ({R}{C})."""
    table = Table(turn=2, me_first=False)
    table.card(GROWLITHE, ZoneType.ACTIVE_SPOT, energy=[FIRE_ENERGY])
    lapras = table.card(LAPRAS, ZoneType.ACTIVE_SPOT, owner=table.them)

    asked = table.human_turn([_attack(1), _attack(0)], look=lambda: lapras.state.damage_counters)

    assert [counters for counters, _ in asked] == [0, 0]  # Flare did nothing; Bite ended the turn
    assert lapras.state.damage_counters == 1
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "Energy" in answer[1]
    assert table.turns.human_action_result == (True, "")


@pytest.mark.parametrize("status,word", [("asleep", "Asleep"), ("paralyzed", "Paralyzed")])
def test_an_asleep_or_paralyzed_pokemon_cannot_attack(status, word):
    table = Table(turn=2, me_first=False)
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, energy=[WATER_ENERGY] * 3)
    squirtle.state.status_conditions = {status}
    charmander = table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)

    listed = [action["type"] for action in legal_pokemon_actions(table.game, table.me)]
    asked = table.human_turn([_attack(0)], look=lambda: charmander.state.damage_counters)

    assert charmander.state.damage_counters == 0
    assert "PKM_ATTACK" not in listed
    assert [counters for counters, _ in asked] == [0, 0]
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert word in answer[1]


def test_the_player_going_first_cannot_attack_on_turn_one():
    """Play note break 6: the turn ended and the log said the attack happened."""
    table = Table(turn=1, me_first=True)
    table.card(GROWLITHE, ZoneType.ACTIVE_SPOT, energy=[FIRE_ENERGY])
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)

    asked = table.human_turn([_attack(0)], look=lambda: squirtle.state.damage_counters)

    assert squirtle.state.damage_counters == 0
    assert len(asked) == 2  # the turn goes on
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "first" in answer[1]


@pytest.mark.parametrize("target", ["missing", "opponents_bench"])
def test_a_retreat_to_a_pokemon_not_on_your_bench_keeps_the_energy(target):
    table = Table()
    lapras = table.card(LAPRAS, ZoneType.ACTIVE_SPOT, energy=[WATER_ENERGY] * 3)
    table.card(SQUIRTLE, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)
    target_id = {"missing": "no-such-id", "opponents_bench": pidgey.id}[target]

    asked = table.human_turn([{"action_type": "PKM_RETREAT", "bench_pokemon_id": target_id}])

    assert len(lapras.state.attached_energy) == 3
    assert table.zone("active_spot") == [lapras.id]
    assert pidgey.id in table.zone("bench", table.them)
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "Bench" in answer[1]


def test_an_ability_is_used_once_a_turn():
    calls = []

    def count_calls(pokemon, state):
        calls.append(pokemon.id)
        return []

    tester = make_pokemon(name="Ability Tester", hp=60, pokemon_type=PokemonType.COLORLESS.value,
                          ability={"name": "Probe", "text": "Once during your turn, look around.",
                                   "effect_fn": count_calls})
    table = Table()
    mine = table.card(tester, ZoneType.ACTIVE_SPOT)
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)
    use = {"action_type": "PKM_USE_ABILITY", "pokemon_id": mine.id}

    asked = table.human_turn([use, use])

    assert len(calls) == 1
    assert getattr(mine.state, "ability_used_this_turn", False) is True
    assert asked[1][1] == (True, "")
    answer = asked[2][1]
    assert answer == (False, ANY)
    assert "already used" in answer[1]


@pytest.mark.parametrize("case", ["from_my_library", "from_their_hand", "onto_their_pokemon"])
def test_an_evolution_needs_the_card_in_your_hand_and_your_pokemon(case):
    table = Table()
    mine = table.card(CHARMANDER, ZoneType.ACTIVE_SPOT)
    theirs = table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    card = {
        "from_my_library": lambda: table.card(CHARMELEON, ZoneType.LIBRARY),
        "from_their_hand": lambda: table.card(CHARMELEON, ZoneType.HAND, owner=table.them),
        "onto_their_pokemon": lambda: table.card(CHARMELEON, ZoneType.HAND),
    }[case]()
    target = theirs if case == "onto_their_pokemon" else mine
    zone_before = (card.zone, card.owner)

    asked = table.human_turn([{"action_type": "PKM_EVOLVE", "card_id": card.id, "target_id": target.id}])

    assert (mine.name, theirs.name) == ("Charmander", "Charmander")
    assert card.id in table.game.state.objects
    assert (card.zone, card.owner) == zone_before
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert answer[1]


def _candy_table(turn: int, stage2: bool = True):
    table = Table(turn=turn)
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    squirtle = table.card(SQUIRTLE, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    if stage2:
        table.card(BLASTOISE_EX, ZoneType.HAND)
    table.card(WARTORTLE, ZoneType.LIBRARY)  # not needed: Rare Candy reads the line from the card definitions
    return table, squirtle, candy


@pytest.mark.parametrize("turn,stage2", [(3, False), (2, True)], ids=["no_stage2_in_hand", "game_turn_2"])
def test_rare_candy_with_nothing_to_evolve_stays_in_hand(turn, stage2):
    """Play note break 8: Rare Candy with no Stage 2 in hand was discarded."""
    table, squirtle, candy = _candy_table(turn, stage2)
    hand_before = list(table.zone("hand"))

    asked = table.human_turn([{"action_type": "PKM_PLAY_ITEM", "card_id": candy.id}])

    assert table.zone("hand") == hand_before
    assert squirtle.name == "Squirtle"
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "Rare Candy" in answer[1]


def test_rare_candy_with_a_pair_evolves_straight_to_stage_2():
    """Passes at the base too: the gate keeps the legal play."""
    table, squirtle, candy = _candy_table(3)

    table.human_turn([{"action_type": "PKM_PLAY_ITEM", "card_id": candy.id}])

    assert squirtle.name == "Blastoise ex"
    assert candy.id not in table.zone("hand")


def test_ultra_ball_needs_two_other_cards_in_hand():
    """Play note break 8: Ultra Ball with one other card was discarded for nothing."""
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    ball = table.card(ULTRA_BALL, ZoneType.HAND)
    table.card(WATER_ENERGY, ZoneType.HAND)
    for _ in range(5):
        table.card(SQUIRTLE, ZoneType.LIBRARY)
    hand_before = list(table.zone("hand"))

    asked = table.human_turn([{"action_type": "PKM_PLAY_ITEM", "card_id": ball.id}])

    assert table.zone("hand") == hand_before
    assert len(table.zone("library")) == 5
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "Ultra Ball" in answer[1]


def test_the_bot_keeps_rare_candy_on_game_turn_two():
    """The "ultra" bot spent Rare Candy on game turn 2 and nothing evolved."""
    table = Table(turn=2, me_first=False)
    bot = PokemonAIAdapter(difficulty="ultra")
    table.turns.set_ai_handler(bot)
    table.turns.set_ai_player(table.me)
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    table.card(BLASTOISE_EX, ZoneType.HAND)

    bot._current_context = bot._build_turn_context(table.me, table.game.state)
    bot._do_play_items(table.me, table.game.state, table.turns)

    assert candy.id in table.zone("hand")
    assert squirtle.name == "Squirtle"


def test_a_supporter_on_the_first_players_first_turn_is_refused_with_a_reason():
    """Fails at the base on the answer only: the base already kept the card
    in hand, but said nothing."""
    table = Table(turn=1, me_first=True)
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    research = table.card(PROFESSOR_RESEARCH, ZoneType.HAND)

    asked = table.human_turn([{"action_type": "PKM_PLAY_SUPPORTER", "card_id": research.id}])

    assert table.zone("hand") == [research.id]
    answer = asked[1][1]
    assert answer == (False, ANY)
    assert "first" in answer[1]

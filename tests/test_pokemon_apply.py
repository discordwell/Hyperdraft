"""The Pokemon rules API: ``refusal_reason``, ``legal_pokemon_actions`` and
``apply_pokemon_action`` agree.

The list holds exactly the moves the rule accepts, every listed move is made
by ``apply_pokemon_action`` with at least one event, and every move the list
leaves out is refused with a reason and changes nothing. The property test
plays four seeded Codex-referee games and checks both at each of their
first 30 decisions (about 20 s here; each listed move costs a fork).
"""

from __future__ import annotations

import asyncio
import time

import pytest

from scripts.play.pokemon_codex_match import (
    apply_action_id,
    choose_fallback_action,
    current_packet,
    initialize_referee,
)
from src.ai.core.fork import fork
from src.cards.pokemon.sv_starter import (
    BLASTOISE_EX,
    BOSS_ORDERS,
    CHARMANDER,
    FIRE_ENERGY,
    GROWLITHE,
    LAPRAS,
    NEST_BALL,
    PROFESSOR_RESEARCH,
    RARE_CANDY,
    SQUIRTLE,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
)
from src.engine.game import Game, make_pokemon, make_pokemon_tool, make_trainer_stadium
from src.engine.pokemon_legal_actions import (
    apply_pokemon_action,
    legal_pokemon_actions,
    refusal_reason,
)
from src.engine.pokemon_turn import PokemonTurnState
from src.engine.types import CardType, PokemonType, ZoneType

DECISIONS = 30


# ---------------------------------------------------------------------------
# The first-turn rules
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("turn,player,expected", [
    (1, "first", True), (1, "second", False), (2, "first", False), (2, "second", False), (3, "first", False),
])
def test_only_the_first_players_first_turn_is_it(turn, player, expected):
    state = PokemonTurnState(game_turn_count=turn, first_player_id="first")
    assert state.is_first_players_first_turn(player) is expected


@pytest.mark.parametrize("turn,expected", [(0, True), (1, True), (2, True), (3, False), (9, False)])
def test_the_opening_turns_are_game_turns_one_and_two(turn, expected):
    assert PokemonTurnState(game_turn_count=turn).in_opening_turns() is expected


# ---------------------------------------------------------------------------
# refusal_reason, one check at a time
# ---------------------------------------------------------------------------


class Table:
    """A two-seat game on game turn 3 (``me`` went first), both seats with Prizes."""

    def __init__(self):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        for player in self.game.state.players.values():
            player.prizes_remaining = 6
        ts = self.game.turn_manager.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 3
        ts.first_player_id = self.me
        ts.active_player_id = self.me

    def card(self, card_def, zone, owner=None, energy=0):
        obj = self.game.create_object(
            name=card_def.name, owner_id=owner or self.me, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.turns_in_play = 1
        for _ in range(energy):
            attached = self.game.create_object(
                name=WATER_ENERGY.name, owner_id=owner or self.me, zone=ZoneType.BATTLEFIELD,
                characteristics=WATER_ENERGY.characteristics, card_def=WATER_ENERGY,
            )
            obj.state.attached_energy.append(attached.id)
        return obj

    def reason(self, **action):
        return refusal_reason(self.game, self.me, action)


@pytest.fixture
def table():
    return Table()


def test_attack_reasons(table):
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    assert "Energy" in table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[])
    table.card(WATER_ENERGY, ZoneType.HAND)
    squirtle.state.attached_energy.append(
        table.card(WATER_ENERGY, ZoneType.BATTLEFIELD).id)
    assert table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[]) is None
    assert "no such attack" in table.reason(action_type="PKM_ATTACK", attack_index=7, targets=[])
    squirtle.state.status_conditions = {"confused"}
    assert table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[]) is None
    for status, word in (("asleep", "Asleep"), ("paralyzed", "Paralyzed")):
        squirtle.state.status_conditions = {status}
        assert word in table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[])
    squirtle.state.status_conditions = set()
    table.game.turn_manager.pkm_turn_state.game_turn_count = 1
    assert "going first" in table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[])


def test_attack_needs_an_active(table):
    assert "Active" in table.reason(action_type="PKM_ATTACK", attack_index=0, targets=[])


def test_retreat_reasons(table):
    lapras = table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    squirtle = table.card(SQUIRTLE, ZoneType.BENCH)
    theirs = table.card(SQUIRTLE, ZoneType.BENCH, owner=table.them)
    assert "Energy" in table.reason(action_type="PKM_RETREAT", bench_pokemon_id=squirtle.id)
    lapras.state.attached_energy.extend(
        table.card(WATER_ENERGY, ZoneType.BATTLEFIELD).id for _ in range(LAPRAS.retreat_cost))
    assert table.reason(action_type="PKM_RETREAT", bench_pokemon_id=squirtle.id) is None
    for target in ("no-such-id", theirs.id, lapras.id):
        assert "Bench" in table.reason(action_type="PKM_RETREAT", bench_pokemon_id=target)
    lapras.state.status_conditions = {"paralyzed"}
    assert "Paralyzed" in table.reason(action_type="PKM_RETREAT", bench_pokemon_id=squirtle.id)
    lapras.state.status_conditions = set()
    table.game.state.players[table.me].retreated_this_turn = True
    assert "already retreated" in table.reason(action_type="PKM_RETREAT", bench_pokemon_id=squirtle.id)


def test_ability_reasons(table):
    def effect(pokemon, state):
        return []

    tester = make_pokemon(name="Tester", hp=60, pokemon_type=PokemonType.COLORLESS.value,
                          ability={"name": "Probe", "text": "Draw a card.", "effect_fn": effect})
    mute = make_pokemon(name="Mute", hp=60, pokemon_type=PokemonType.COLORLESS.value,
                        ability={"name": "Hum", "text": "Does nothing in code."})
    mine = table.card(tester, ZoneType.BENCH)
    silent = table.card(mute, ZoneType.BENCH)
    plain = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    theirs = table.card(tester, ZoneType.ACTIVE_SPOT, owner=table.them)
    assert table.reason(action_type="PKM_USE_ABILITY", pokemon_id=mine.id) is None
    assert "in play" in table.reason(action_type="PKM_USE_ABILITY", pokemon_id=theirs.id)
    assert "no Ability" in table.reason(action_type="PKM_USE_ABILITY", pokemon_id=plain.id)
    assert "can't be used" in table.reason(action_type="PKM_USE_ABILITY", pokemon_id=silent.id)
    mine.state.ability_used_this_turn = True
    assert "already used" in table.reason(action_type="PKM_USE_ABILITY", pokemon_id=mine.id)


def test_evolve_reasons(table):
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    theirs = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)
    wartortle = table.card(WARTORTLE, ZoneType.HAND)
    in_library = table.card(WARTORTLE, ZoneType.LIBRARY)
    in_their_hand = table.card(WARTORTLE, ZoneType.HAND, owner=table.them)
    basic = table.card(SQUIRTLE, ZoneType.HAND)
    assert table.reason(action_type="PKM_EVOLVE", card_id=wartortle.id, target_id=squirtle.id) is None
    assert "evolves from Squirtle" in table.reason(action_type="PKM_EVOLVE", card_id=wartortle.id,
                                                   target_id=lapras.id)
    for card in (in_library, in_their_hand):
        assert "hand" in table.reason(action_type="PKM_EVOLVE", card_id=card.id, target_id=squirtle.id)
    assert "in play" in table.reason(action_type="PKM_EVOLVE", card_id=wartortle.id, target_id=theirs.id)
    assert "doesn't evolve" in table.reason(action_type="PKM_EVOLVE", card_id=basic.id, target_id=squirtle.id)
    squirtle.state.turns_in_play = 0
    assert "this turn" in table.reason(action_type="PKM_EVOLVE", card_id=wartortle.id, target_id=squirtle.id)
    squirtle.state.turns_in_play = 1
    table.game.turn_manager.pkm_turn_state.game_turn_count = 2
    assert "first turn" in table.reason(action_type="PKM_EVOLVE", card_id=wartortle.id, target_id=squirtle.id)


def test_play_basic_reasons(table):
    squirtle = table.card(SQUIRTLE, ZoneType.HAND)
    wartortle = table.card(WARTORTLE, ZoneType.HAND)
    theirs = table.card(SQUIRTLE, ZoneType.HAND, owner=table.them)
    assert table.reason(action_type="PKM_PLAY_BASIC", card_id=squirtle.id) is None
    for card in (wartortle, theirs):
        assert "Basic" in table.reason(action_type="PKM_PLAY_BASIC", card_id=card.id)
    for _ in range(5):
        table.card(LAPRAS, ZoneType.BENCH)
    assert "Bench is full" in table.reason(action_type="PKM_PLAY_BASIC", card_id=squirtle.id)


def test_attach_energy_reasons(table):
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    theirs = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=table.them)
    energy = table.card(WATER_ENERGY, ZoneType.HAND)
    not_energy = table.card(LAPRAS, ZoneType.HAND)
    assert table.reason(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id, target_id=squirtle.id) is None
    assert "in play" in table.reason(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id, target_id=theirs.id)
    assert "Energy card" in table.reason(action_type="PKM_ATTACH_ENERGY", energy_id=not_energy.id,
                                         target_id=squirtle.id)
    table.game.state.players[table.me].energy_attached_this_turn = True
    assert "already attached" in table.reason(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id,
                                              target_id=squirtle.id)


def test_trainer_reasons(table):
    squirtle = table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    nest = table.card(NEST_BALL, ZoneType.HAND)
    research = table.card(PROFESSOR_RESEARCH, ZoneType.HAND)
    stadium = table.card(make_trainer_stadium(name="Test Stadium", text="Nothing."), ZoneType.HAND)
    tool = table.card(make_pokemon_tool(name="Test Tool", text="Nothing."), ZoneType.HAND)
    theirs = table.card(NEST_BALL, ZoneType.HAND, owner=table.them)
    assert table.reason(action_type="PKM_PLAY_ITEM", card_id=nest.id) is None
    assert table.reason(action_type="PKM_PLAY_ITEM", card_id=tool.id) is None
    assert table.reason(action_type="PKM_PLAY_SUPPORTER", card_id=research.id) is None
    assert table.reason(action_type="PKM_PLAY_STADIUM", card_id=stadium.id) is None
    assert "hand" in table.reason(action_type="PKM_PLAY_ITEM", card_id=theirs.id)
    assert "not an Item" in table.reason(action_type="PKM_PLAY_ITEM", card_id=research.id)
    assert "not a Supporter" in table.reason(action_type="PKM_PLAY_SUPPORTER", card_id=nest.id)
    assert "not a Stadium" in table.reason(action_type="PKM_PLAY_STADIUM", card_id=nest.id)
    squirtle.state.attached_tool = "a-tool"
    assert "Tool" in table.reason(action_type="PKM_PLAY_ITEM", card_id=tool.id)
    player = table.game.state.players[table.me]
    player.supporter_played_this_turn = True
    player.stadium_played_this_turn = True
    assert "already played a Supporter" in table.reason(action_type="PKM_PLAY_SUPPORTER", card_id=research.id)
    assert "already played a Stadium" in table.reason(action_type="PKM_PLAY_STADIUM", card_id=stadium.id)
    player.supporter_played_this_turn = False
    table.game.turn_manager.pkm_turn_state.game_turn_count = 1
    assert "going first" in table.reason(action_type="PKM_PLAY_SUPPORTER", card_id=research.id)


def test_play_conditions(table):
    squirtle = table.card(SQUIRTLE, ZoneType.BENCH)
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    ball = table.card(ULTRA_BALL, ZoneType.HAND)
    assert "Rare Candy needs" in table.reason(action_type="PKM_PLAY_ITEM", card_id=candy.id)
    table.card(BLASTOISE_EX, ZoneType.HAND)
    # No Wartortle in the game: the line comes from the card definitions.
    assert table.reason(action_type="PKM_PLAY_ITEM", card_id=candy.id) is None
    table.card(WARTORTLE, ZoneType.LIBRARY)
    assert table.reason(action_type="PKM_PLAY_ITEM", card_id=candy.id) is None
    squirtle.state.turns_in_play = 0
    assert "Rare Candy needs" in table.reason(action_type="PKM_PLAY_ITEM", card_id=candy.id)
    squirtle.state.turns_in_play = 1
    table.game.turn_manager.pkm_turn_state.game_turn_count = 2
    assert "first turn" in table.reason(action_type="PKM_PLAY_ITEM", card_id=candy.id)
    # Ultra Ball: Rare Candy and Blastoise ex are the 2 other cards in hand.
    assert table.reason(action_type="PKM_PLAY_ITEM", card_id=ball.id) is None
    table.game.state.zones[f"hand_{table.me}"].objects.remove(candy.id)
    assert "2 other cards" in table.reason(action_type="PKM_PLAY_ITEM", card_id=ball.id)


def test_end_turn_is_always_legal_and_unknown_moves_are_not(table):
    assert table.reason(action_type="PKM_END_TURN") is None
    assert table.reason(action_type="PKM_PLAY_CARD", card_id="x")
    assert table.reason(action_type="MTG_CAST")
    assert refusal_reason(table.game, "nobody", {"action_type": "PKM_END_TURN"})


def test_apply_refuses_and_changes_nothing_then_makes_the_move(table):
    growlithe = table.card(GROWLITHE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.ACTIVE_SPOT, owner=table.them)
    attack = {"action_type": "PKM_ATTACK", "attack_index": 0, "targets": []}
    ok, reason, events = apply_pokemon_action(table.game, table.me, attack)
    assert (ok, events) == (False, [])
    assert "Energy" in reason
    assert lapras.state.damage_counters == 0
    fire = table.card(FIRE_ENERGY, ZoneType.HAND)
    assert apply_pokemon_action(table.game, table.me, {
        "action_type": "PKM_ATTACH_ENERGY", "energy_id": fire.id, "target_id": growlithe.id})[0]
    ok, reason, events = apply_pokemon_action(table.game, table.me, attack)
    assert (ok, reason) == (True, "")
    assert "PKM_ATTACK_DECLARE" in [event.type.name for event in events]
    assert lapras.state.damage_counters == 1
    assert apply_pokemon_action(table.game, table.me, {"action_type": "PKM_END_TURN"}) == (True, "", [])


def test_boss_orders_is_a_supporter_not_an_item(table):
    boss = table.card(BOSS_ORDERS, ZoneType.HAND)
    ok, reason, _events = apply_pokemon_action(table.game, table.me, {"action_type": "PKM_PLAY_ITEM",
                                                                     "card_id": boss.id})
    assert not ok and "not an Item" in reason
    assert boss.id in table.game.state.zones[f"hand_{table.me}"].objects
    assert not table.game.state.players[table.me].supporter_played_this_turn


# ---------------------------------------------------------------------------
# The list and apply agree, over seeded games
# ---------------------------------------------------------------------------


def _board(game):
    """Both seats' boards: zones in order, each object's counters, Energy,
    status, Tool and turn flags, and each player's turn flags."""
    state = game.state
    objects = {
        oid: (
            obj.zone, obj.name, obj.state.damage_counters, list(obj.state.attached_energy),
            sorted(obj.state.status_conditions), getattr(obj.state, "attached_tool", None),
            obj.state.evolved_this_turn, getattr(obj.state, "ability_used_this_turn", False),
        )
        for oid, obj in state.objects.items()
    }
    players = {
        pid: (p.energy_attached_this_turn, p.supporter_played_this_turn, p.stadium_played_this_turn,
              p.retreated_this_turn, p.prizes_remaining, p.has_lost)
        for pid, p in state.players.items()
    }
    zones = {key: list(zone.objects) for key, zone in state.zones.items()}
    return zones, objects, players, state.pending_choice is None


def _candidates(game):
    """Moves in the list's payload form: every card in either hand played every
    way, every Energy and Pokemon card in either hand onto every Pokemon in play,
    and every retreat, Ability and attack."""
    state = game.state
    in_hand = [oid for pid in state.players for oid in state.zones[f"hand_{pid}"].objects]
    in_play = [oid for pid in state.players for key in (f"active_spot_{pid}", f"bench_{pid}")
               for oid in state.zones[key].objects]
    out = []
    for card_id in in_hand:
        for kind in ("PKM_PLAY_BASIC", "PKM_PLAY_ITEM", "PKM_PLAY_SUPPORTER", "PKM_PLAY_STADIUM"):
            out.append({"action_type": kind, "card_id": card_id})
        types = state.objects[card_id].characteristics.types
        if CardType.ENERGY in types or CardType.POKEMON in types:
            for target_id in in_play:
                out.append({"action_type": "PKM_ATTACH_ENERGY", "energy_id": card_id, "target_id": target_id})
                out.append({"action_type": "PKM_EVOLVE", "card_id": card_id, "target_id": target_id})
    for target_id in [*in_play, "no-such-id"]:
        out.append({"action_type": "PKM_RETREAT", "bench_pokemon_id": target_id})
    for pokemon_id in in_play:
        out.append({"action_type": "PKM_USE_ABILITY", "pokemon_id": pokemon_id})
    for index in range(4):
        out.append({"action_type": "PKM_ATTACK", "attack_index": index, "targets": []})
    return out


def _check_decision(game, seat):
    listed = legal_pokemon_actions(game, seat)
    payloads = [action["payload"] for action in listed]
    for payload in payloads:
        copy = fork(game)
        ok, reason, events = apply_pokemon_action(copy, seat, payload)
        if payload["action_type"] == "PKM_END_TURN":
            assert (ok, reason, events) == (True, "", []), payload
        else:
            assert ok and events, (payload, reason)
    before = _board(game)
    refused = 0
    for candidate in _candidates(game):
        if candidate in payloads:
            continue
        ok, reason, events = apply_pokemon_action(game, seat, candidate)
        assert not ok and reason and events == [], (candidate, reason)
        refused += 1
    assert _board(game) == before
    return len(payloads), refused


def test_the_list_holds_exactly_the_moves_apply_makes():
    started = time.perf_counter()
    decisions = listed = refused = 0
    for seed in range(1, 5):
        referee = asyncio.run(initialize_referee(p1_deck="svs:fire", p2_deck="svs:water", seed=seed))
        for _ in range(DECISIONS):
            packet = current_packet(referee)
            if packet.get("game_over"):
                break
            seat = referee.player_ids[referee.active_index]
            n_listed, n_refused = _check_decision(referee.game, seat)
            decisions += 1
            listed += n_listed
            refused += n_refused
            asyncio.run(apply_action_id(referee, choose_fallback_action(packet)))
    elapsed = time.perf_counter() - started
    print(f"{decisions} decisions, {listed} listed moves applied, {refused} refused, {elapsed:.1f} s")
    assert decisions >= 4 * 20

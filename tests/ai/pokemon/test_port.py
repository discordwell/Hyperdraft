"""Pokémon's port (PLAN §1.3): its legal list is exactly what ``apply`` takes, its actions name their targets, a
search is a chance play with a later pick, and a whole game steps through it to its end."""
from __future__ import annotations

import random

import pytest

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.fork import fork, fork_for_seat
from src.ai.pokemon.port import PORT, payload_of
from src.cards.pokemon.sv_starter import CHARMANDER, FIRE_ENERGY, SQUIRTLE, WATER_ENERGY
from src.engine.game import Game
from src.engine.pokemon_legal_actions import offered_pokemon_actions
from src.engine.types import ZoneType
from tests.ai.pokemon.puzzle_setup import build
from tests.ai.pokemon.seeded import digest, new_game, step

POSITIONS = 200


def _table(p2: dict, p1: dict | None = None) -> dict:
    """A position on game turn 6, Water (p2) to move against Fire."""
    return {"id": "pkm-8", "seat": "p2", "decision": "main", "setup": {
        "seed": 8, "turn": 6, "active": "p2", "players": {
            "p1": {"deck": "fire", "active": "Charmander", "prizes_random": 6, **(p1 or {})},
            "p2": {"deck": "water", "prizes_random": 6, **p2}}}}


def _check(game, d) -> int:
    """Every listed action applied to a fork: an enabled one is taken, a disabled one refused with its reason and
    the fork left as it was. Listing changes nothing. Returns how many actions were checked."""
    before = digest(game)
    actions = PORT.legal(game, d)
    assert actions and len({a.id for a in actions}) == len(actions), [a.id for a in actions]
    for a in actions:
        copy = fork(game)
        result = PORT.apply(copy, a)
        if a.disabled_reason is None:
            assert result.ok, (a, result)
        else:
            assert (result.ok, result.reason) == (False, a.disabled_reason), a
            assert digest(copy) == before, a
    if d.kind == "main":
        # Every move the board offers is listed: by its card's name where it comes from the hand.
        listed = {(a.kind, _key(game, a.source), a.disabled_reason is None) for a in actions}
        for offer in offered_pokemon_actions(game, d.seat):
            kind = offer["type"].removeprefix("PKM_").lower()
            source = next((v for k, v in offer["payload"].items() if k in ("card_id", "energy_id", "pokemon_id")),
                          None)
            if kind in ("retreat", "attack"):
                source = game.state.zones[f"active_spot_{d.seat}"].objects[0]
            if kind == "use_stadium":
                source = game.state.zones["stadium_zone"].objects[0]
            assert (kind, _key(game, source), offer["disabled_reason"] is None) in listed, offer
    assert digest(game) == before
    return len(actions)


def _key(game, oid):
    obj = game.state.objects.get(oid)
    return obj.name if obj is not None and obj.zone == ZoneType.HAND else oid


def test_legal_holds_exactly_the_moves_apply_takes_at_200_positions():
    positions = checked = 0
    kinds: set[str] = set()
    for seed in range(40):
        game, bots = new_game(seed, ("fire", "water") if seed % 2 else ("water", "fire"))
        n = 0
        while (d := PORT.decision(game)) is not None and positions < POSITIONS:
            if n % 4 == 0 or d.kind == "choice":
                checked += _check(game, d)
                kinds |= {a.kind for a in PORT.legal(game, d)}
                positions += 1
            n += 1
            step(game, bots)
        if positions >= POSITIONS:
            break
    print(f"\n{positions} positions, {checked} actions applied; kinds met: {sorted(kinds)}")
    assert positions == POSITIONS
    assert {"attack", "attach_energy", "end_turn", "evolve", "play_basic", "play_item", "play_supporter",
            "promote", "retreat"} <= kinds


@pytest.mark.parametrize("card,p2,p1,want", [
    ("Switch", {"active": "Lapras", "bench": ["Squirtle", "Riolu"], "hand": ["Switch"]}, None,
     {("Squirtle",), ("Riolu",)}),
    ("Boss's Orders", {"active": "Lapras", "hand": ["Boss's Orders"]}, {"bench": ["Growlithe", "Pidgey"]},
     {("Growlithe",), ("Pidgey",)}),
    ("Potion", {"active": {"card": "Lapras", "damage": 3}, "bench": [{"card": "Squirtle", "damage": 1}],
                "hand": ["Potion"]}, None, {("Lapras",), ("Squirtle",)}),
], ids=["switch", "boss", "potion"])
def test_a_public_target_trainer_is_listed_once_per_target(card, p2, p1, want):
    built = build(_table(p2, p1))
    game = built.game
    d = PORT.decision(game)
    plays = [a for a in PORT.legal(game, d) if a.kind in ("play_item", "play_supporter")
             and game.state.objects[a.source].name == card]
    assert {tuple(game.state.objects[t].name for t in a.targets) for a in plays} == want
    assert all(not a.chance and a.disabled_reason is None for a in plays)
    for play in plays:
        copy = fork(game)
        assert PORT.apply(copy, play).ok
        assert copy.state.pending_choice is None, "the play's target was its answer"
        assert PORT.decision(copy) == d


def test_nest_ball_is_listed_once_as_chance_and_its_pick_is_a_choice():
    built = build(_table({"active": "Lapras", "hand": ["Nest Ball"]}))
    game = built.game
    d = PORT.decision(game)
    [ball] = [a for a in PORT.legal(game, d) if a.kind == "play_item"]
    assert ball.chance and ball.targets == ()
    assert PORT.apply(game, ball).ok
    pick = PORT.decision(game)
    assert pick == type(d)(built.seat, "choice")
    answers = PORT.legal(game, pick)
    library = {game.state.objects[i].name for i in game.state.zones[f"library_{built.seat}"].objects}
    assert {a.kind for a in answers} == {"nest_ball"}
    assert {tuple(game.state.objects[t].name for t in a.targets) for a in answers} == \
        {()} | {(n,) for n in {"Squirtle", "Lapras", "Riolu", "Pidgey"} & library}
    squirtle = next(a for a in answers if a.targets and game.state.objects[a.targets[0]].name == "Squirtle")
    assert PORT.apply(game, squirtle).ok
    assert "Squirtle" in [game.state.objects[i].name for i in game.state.zones[f"bench_{built.seat}"].objects]
    assert PORT.decision(game) == d


def test_ultra_balls_discards_are_its_targets_and_its_search_a_later_choice():
    built = build(_table({"active": "Lapras", "hand": ["Ultra Ball", "Water Energy", "Potion", "Iono"]}))
    game = built.game
    plays = [a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "play_item"
             and game.state.objects[a.source].name == "Ultra Ball"]
    names = sorted(tuple(sorted(game.state.objects[t].name for t in a.targets)) for a in plays)
    assert names == [("Iono", "Potion"), ("Iono", "Water Energy"), ("Potion", "Water Energy")]
    assert all(a.chance for a in plays)
    keep_energy = next(a for a in plays if "Water Energy" not in {game.state.objects[t].name for t in a.targets})
    assert PORT.apply(game, keep_energy).ok
    assert PORT.decision(game).kind == "choice"
    assert game.state.pending_choice.callback_data["pkm_choice"] == "ultra_ball_search"
    assert [game.state.objects[i].name for i in game.state.zones[f"hand_{built.seat}"].objects] == ["Water Energy"]


class _Mixed:
    """PKM-7's table: game turn 3, ``me`` to move, a Charmander holding the given Energy, a Squirtle benched."""

    def __init__(self, energy):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        for player in self.game.state.players.values():
            player.prizes_remaining = 6
        ts = self.game.turn_manager.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 3
        ts.first_player_id = ts.active_player_id = self.me
        self.game.state.active_player = self.me
        self.game.turn_manager.set_turn_order([self.me, self.them])
        self.active = self._pokemon(CHARMANDER, ZoneType.ACTIVE_SPOT, self.me, energy)
        self.bench = self._pokemon(SQUIRTLE, ZoneType.BENCH, self.me, ())
        self._pokemon(SQUIRTLE, ZoneType.ACTIVE_SPOT, self.them, ())
        self._pokemon(SQUIRTLE, ZoneType.BENCH, self.them, ())

    def _pokemon(self, card_def, zone, owner, energy):
        obj = self.game.create_object(name=card_def.name, owner_id=owner, zone=zone,
                                      characteristics=card_def.characteristics, card_def=card_def)
        obj.state.turns_in_play = 1
        for energy_def in energy:
            attached = self.game.create_object(name=energy_def.name, owner_id=owner, zone=ZoneType.BATTLEFIELD,
                                               characteristics=energy_def.characteristics, card_def=energy_def)
            obj.state.attached_energy.append(attached.id)
        return obj


def test_the_energy_a_move_discards_is_listed_per_set_where_it_matters_and_once_where_it_does_not():
    mixed = _Mixed((FIRE_ENERGY, WATER_ENERGY))
    d = PORT.decision(mixed.game)
    actions = PORT.legal(mixed.game, d)
    names = lambda ids: [mixed.game.state.objects[i].name for i in ids]  # noqa: E731
    embers = [a for a in actions if a.kind == "attack" and a.disabled_reason is None]
    retreats = [a for a in actions if a.kind == "retreat"]
    assert sorted(names(a.targets) for a in embers) == [["Fire Energy"], ["Water Energy"]]
    assert sorted(names(a.targets[1:]) for a in retreats) == [["Fire Energy"], ["Water Energy"]]
    assert {a.targets[0] for a in retreats} == {mixed.bench.id}
    water = next(a for a in retreats if names(a.targets[1:]) == ["Water Energy"])
    assert payload_of(mixed.game, mixed.me, water)["discard_energy_ids"] == list(water.targets[1:])
    assert PORT.apply(mixed.game, water).ok
    assert names(mixed.active.state.attached_energy) == ["Fire Energy"]

    fire = _Mixed((FIRE_ENERGY, FIRE_ENERGY))
    actions = PORT.legal(fire.game, PORT.decision(fire.game))
    assert [a.targets for a in actions if a.kind == "attack" and a.disabled_reason is None] == [()]
    assert [a.targets for a in actions if a.kind == "retreat"] == [(fire.bench.id,)]


def test_an_id_names_one_move_in_every_world_of_a_position():
    """Two worlds dealt for the seat (its library and Prizes, the other seat's hand, library and Prizes dealt
    again) list the same ids, each for the same move."""
    for seed in (3, 4):
        game, bots = new_game(seed)
        for _ in range(25):
            step(game, bots)
        d = PORT.decision(game)
        lists = []
        for world_seed in (1, 2):
            world = fork_for_seat(game, d.seat, PORT, random.Random(world_seed))
            lists.append({a.id: (a.kind, a.source, a.targets, a.modes, a.disabled_reason, a.chance)
                          for a in PORT.legal(world, d)})
        assert lists[0] == lists[1] and lists[0]


def test_a_whole_random_legal_game_plays_through_play_port_to_its_end():
    for seed in (11, 12):
        game, _bots = new_game(seed)
        bots = {pid: RandomLegal(pid, random.Random(seed + i)) for i, pid in enumerate(game.state.players)}
        played = play_port(game, PORT, bots, Caps(200, 5000), Meter(["a", "b"], {"a": [], "b": []}))
        outcome = PORT.outcome(game)
        assert PORT.decision(game) is None and outcome is not None
        assert played.cause == outcome.cause in ("prizes", "no_pokemon", "deck_out")


def _aura_sphere_table():
    """Lucario (Fighting and Water attached) Active against a Poisoned Squirtle; the other seat's Benched Squirtle
    has 40 damage, so Aura Sphere's 30 to a Benched Pokemon knocks it out."""
    from src.cards.pokemon.sv_starter import FIGHTING_ENERGY, LUCARIO, NEST_BALL

    game = Game(mode="pokemon")
    me, them = game.add_player("Me").id, game.add_player("Them").id
    for player in game.state.players.values():
        player.prizes_remaining = 6
    for pid in (me, them):
        for _ in range(5):
            game.create_object(name=NEST_BALL.name, owner_id=pid, zone=ZoneType.LIBRARY,
                               characteristics=NEST_BALL.characteristics, card_def=NEST_BALL)
    tm, ts = game.turn_manager, game.turn_manager.pkm_turn_state
    ts.game_turn_count = ts.turn_number = 3
    ts.first_player_id = me
    tm.set_turn_order([me, them])

    def mon(card, zone, owner, energy=(), damage=0):
        obj = game.create_object(name=card.name, owner_id=owner, zone=zone, characteristics=card.characteristics,
                                 card_def=card)
        obj.state.turns_in_play, obj.state.damage_counters = 1, damage
        for e in energy:
            obj.state.attached_energy.append(game.create_object(
                name=e.name, owner_id=owner, zone=ZoneType.BATTLEFIELD, characteristics=e.characteristics,
                card_def=e).id)
        return obj

    mon(LUCARIO, ZoneType.ACTIVE_SPOT, me, (FIGHTING_ENERGY, WATER_ENERGY))
    mon(SQUIRTLE, ZoneType.BENCH, me)
    poisoned = mon(SQUIRTLE, ZoneType.ACTIVE_SPOT, them)
    conditions = poisoned.state.status_conditions
    conditions.add("poisoned") if isinstance(conditions, set) else conditions.append("poisoned")
    benched = mon(SQUIRTLE, ZoneType.BENCH, them, damage=4)
    mon(SQUIRTLE, ZoneType.BENCH, them)
    tm.begin_turn(me)
    return game, benched


def test_an_answer_that_knocks_out_is_checked_before_the_turns_checkup():
    """Regression (the wave-6 closing; PKM-8's verifier): the server checks knockouts right after an answer
    (``_run_human_turn``), so Aura Sphere's knockout of a Benched Pokemon comes before the checkup's Poison;
    the port ran the checkup first."""
    game, benched = _aura_sphere_table()
    attack = next(a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "attack" and a.disabled_reason is None)
    assert PORT.apply(game, attack).ok
    d = PORT.decision(game)
    assert d.kind == "choice"
    pick = next(a for a in PORT.legal(game, d) if a.targets == (benched.id,))
    shown = [n for n in PORT.apply(game, pick).events if n in {"PKM_KNOCKOUT", "PKM_CHECKUP_POISON", "TURN_END"}]

    assert shown == ["PKM_KNOCKOUT", "PKM_CHECKUP_POISON", "TURN_END"]

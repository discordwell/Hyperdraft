"""Every Pokémon event reaches ``state.event_log`` once.

The server's game log reads ``state.event_log`` (``ModeAdapter.log_line``), so
an event the engine only returns is one no log line can show. The engine used
to return eight kinds without logging them (a Basic benched from the hand, an
evolution from the hand, an Energy attached, a retreat, a Prize taken, a bot's
promotion, a mulligan, the first player), and the opening, Ultra Ball's two
answers and Super Rod's answer made no event at all.

The event contract is ``docs/draft-door/wave-5/PKM-5.md``, "The event
contract" (PKM-6 writes one log line per row).
"""

from __future__ import annotations

import asyncio
import random
from collections import Counter

import pytest

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import (
    BLASTOISE_EX,
    CHARMANDER,
    FIRE_ENERGY,
    LAPRAS,
    PIDGEY,
    POTION,
    SQUIRTLE,
    SUPER_ROD,
    SWITCH,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
    make_fire_deck,
    make_water_deck,
)
from src.engine.game import Game
from src.engine.pokemon_legal_actions import apply_pokemon_action
from src.engine.types import EventType, ZoneType

MAX_TURNS = 120


def _left_out(event) -> bool:
    """The events the contract leaves out of the log: a deck-out's PLAYER_LOSES
    (the pipeline has a handler for it and the end screen names the cause), and
    the checkup's Burn flip and status removals (``pokemon_status.py``)."""
    if event.type == EventType.PLAYER_LOSES:
        return event.payload.get("reason") == "deck_out"
    if event.type == EventType.PKM_COIN_FLIP:
        return event.payload.get("reason") == "burn_cure"
    return event.type == EventType.PKM_REMOVE_STATUS


def _bot_game(seed: int, difficulty: str) -> Game:
    """Fire against Water, a bot on both seats, as ``play_transcript`` builds it."""
    game = Game(mode="pokemon")
    game.state.rng_seed = seed
    fire = game.add_player("Fire")
    water = game.add_player("Water")
    game.setup_pokemon_player(fire, make_fire_deck())
    game.setup_pokemon_player(water, make_water_deck())
    game.turn_manager.set_ai_handler(PokemonAIAdapter(difficulty=difficulty))
    game.turn_manager.set_ai_player(fire.id)
    game.turn_manager.set_ai_player(water.id)
    random.seed(0)
    return game


async def _returned(game: Game) -> list:
    events = list(await game.turn_manager.setup_game())
    for _ in range(MAX_TURNS):
        if game.is_game_over():
            break
        events += await game.turn_manager.run_turn()
    return events


@pytest.mark.parametrize("difficulty", ["ultra", "hard"])
def test_every_event_a_bot_game_returns_is_logged_once(difficulty):
    missing: Counter = Counter()
    doubled: Counter = Counter()
    for seed in range(1, 21):
        game = _bot_game(seed, difficulty)
        returned = asyncio.run(_returned(game))
        logged = Counter(id(event) for event in game.state.event_log)
        for event in game.state.event_log:
            if logged[id(event)] > 1:
                doubled[event.type.name] += 1
        for event in returned:
            if id(event) not in logged and not _left_out(event):
                missing[event.type.name] += 1
    assert not missing, f"returned but never logged: {dict(missing.most_common())}"
    assert not doubled, f"logged more than once: {dict(doubled.most_common())}"


# ---------------------------------------------------------------------------
# A table with a person at it
# ---------------------------------------------------------------------------


class Table:
    """Two seats, ``me`` to move on game turn 3, neither a bot unless asked.
    Both seats have six Prize cards, so a knockout does not end the game."""

    def __init__(self):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        self.turns = self.game.turn_manager
        ts = self.turns.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 3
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

    def play(self, card):
        ok, reason, events = apply_pokemon_action(self.game, self.me, {"action_type": "PKM_PLAY_ITEM", "card_id": card.id})
        assert (ok, reason) == (True, "")
        return events

    def answer(self, pid, selected):
        choice = self.game.state.pending_choice
        ok, reason, events = self.game.submit_choice(choice.id, pid, selected)
        assert (ok, reason) == (True, "")
        return events

    def logged(self, event_type, **payload) -> list:
        return [e for e in self.game.state.event_log
                if e.type == event_type and all(e.payload.get(k) == v for k, v in payload.items())]


def _logged_once(game: Game, events: list) -> None:
    logged = Counter(id(event) for event in game.state.event_log)
    for event in events:
        assert logged[id(event)] == 1, f"{event.type.name} logged {logged[id(event)]} times"


def test_a_promotion_owed_behind_a_persons_choice_is_logged_once():
    """PKM-4's case: a bot's Active knocked out while a person's Switch is
    open waits in ``promotions_owed`` and is promoted once the person answers.
    Every event of the turn, that promotion's included, is logged once."""
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    table.card(PIDGEY, ZoneType.BENCH)
    switch = table.card(SWITCH, ZoneType.HAND)
    their_active = table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card(LAPRAS, ZoneType.BENCH, owner=table.them)
    their_pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)
    bot = PokemonAIAdapter(difficulty="hard")
    table.turns.set_ai_handler(bot)
    table.turns.set_ai_player(table.them)
    bot.choose_promote = lambda pid, state: their_pidgey.id
    actions = iter([{"action_type": "PKM_PLAY_ITEM", "card_id": switch.id}, {"action_type": "PKM_END_TURN"}])

    async def act(pid, state):
        return next(actions)

    async def answer(pid, state):
        their_active.state.damage_counters = CHARMANDER.hp // 10
        table.game.combat_manager.check_knockouts()
        table.answer(pid, [lapras.id])

    table.turns.human_action_handler = act
    table.turns.human_choice_handler = answer

    events = asyncio.run(table.turns._run_human_turn())

    assert table.zone("active_spot", table.them) == [their_pidgey.id]
    promoted = table.logged(EventType.PKM_PROMOTE_ACTIVE, player=table.them)
    assert [e.payload for e in promoted] == [{"player": table.them, "pokemon_id": their_pidgey.id, "reason": "knockout"}]
    _logged_once(table.game, events)


def test_a_persons_opening_is_logged_once_per_pokemon():
    """The person picks the opening Active and benches the rest; the other
    seat takes the default. Each Active is logged as promoted for the opening,
    each benched Basic as played for the opening, once."""
    game = Game(mode="pokemon")
    game.state.rng_seed = 2
    p1 = game.add_player("P1").id
    p2 = game.add_player("P2").id
    game.setup_pokemon_player(game.state.players[p1], make_fire_deck())
    game.setup_pokemon_player(game.state.players[p2], make_water_deck())
    turns = game.turn_manager
    turns.opening_choice_seats = {p1}

    async def handler(pid, state):
        choice = state.pending_choice
        ok, reason, _events = game.submit_choice(choice.id, pid, list(choice.callback_data["heuristic_pick"]))
        assert (ok, reason) == (True, "")

    turns.human_choice_handler = handler
    returned = asyncio.run(turns.setup_game())

    for pid in (p1, p2):
        active = game.state.zones[f"active_spot_{pid}"].objects
        bench = game.state.zones[f"bench_{pid}"].objects
        promoted = [e.payload for e in game.state.event_log
                    if e.type == EventType.PKM_PROMOTE_ACTIVE and e.payload.get("player") == pid]
        assert promoted == [{"player": pid, "pokemon_id": active[0], "reason": "opening"}]
        benched = [e.payload for e in game.state.event_log
                   if e.type == EventType.PKM_PLAY_BASIC and e.payload.get("player") == pid]
        assert benched == [{"player": pid, "pokemon_id": obj_id, "pokemon_name": game.state.objects[obj_id].name,
                            "reason": "opening"} for obj_id in bench]
    _logged_once(game, returned)
    kinds = [e.type for e in game.state.event_log]
    assert kinds.index(EventType.PKM_SETUP) < kinds.index(EventType.GAME_START)


def test_ultra_balls_two_answers_are_logged_once_and_the_search_names_no_card():
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    ball = table.card(ULTRA_BALL, ZoneType.HAND)
    energy, potion, switch = (table.card(d, ZoneType.HAND) for d in (WATER_ENERGY, POTION, SWITCH))
    wartortle = table.card(WARTORTLE, ZoneType.LIBRARY)
    table.card(BLASTOISE_EX, ZoneType.LIBRARY)
    table.play(ball)

    discard_events = table.answer(table.me, [switch.id, energy.id])
    search_events = table.answer(table.me, [wartortle.id])

    discarded = table.logged(EventType.PKM_REVEAL, result="ultra_ball_discard")
    assert [e.payload for e in discarded] == [
        {"player": table.me, "result": "ultra_ball_discard", "card_ids": [switch.id, energy.id]}]
    searched = table.logged(EventType.PKM_REVEAL, result="ultra_ball_search")
    assert [e.payload for e in searched] == [{"player": table.me, "result": "ultra_ball_search"}]
    assert wartortle.id in table.zone("hand")
    _logged_once(table.game, discard_events + search_events)


def test_super_rods_answer_is_logged_once():
    table = Table()
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    rod = table.card(SUPER_ROD, ZoneType.HAND)
    water, squirtle = (table.card(d, ZoneType.GRAVEYARD) for d in (WATER_ENERGY, SQUIRTLE))
    table.play(rod)

    events = table.answer(table.me, [squirtle.id, water.id])

    returned = table.logged(EventType.PKM_REVEAL, result="super_rod")
    assert [e.payload for e in returned] == [
        {"player": table.me, "result": "super_rod", "card_ids": [squirtle.id, water.id]}]
    _logged_once(table.game, events)


def test_super_rod_choosing_nothing_logs_no_return():
    table = Table()
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    rod = table.card(SUPER_ROD, ZoneType.HAND)
    table.card(SQUIRTLE, ZoneType.GRAVEYARD)
    table.play(rod)

    table.answer(table.me, [])

    assert table.logged(EventType.PKM_REVEAL, result="super_rod") == []

"""A person makes each Pokémon choice through the server, and the engine waits
for it.

The server used to let the engine and the cards choose for the person: the
opening Active and Bench, the promotion after a knockout (on the bot's turn
too), the Nest Ball and Ultra Ball searches, the Ultra Ball discards, the Rare
Candy pair and the Super Rod picks. Switch, Boss's Orders and Potion left a
choice in the state, but the engine asked for the next move at once. A Tool
was answered "Unknown card type for PKM_PLAY_CARD", and an index answer was
refused because the options carried no index.

Each test drives a real session made by the match route (seeded), sends moves
through ``session.handle_action`` and answers through the ``submit_choice``
route.
"""

from __future__ import annotations

import asyncio
import time

import pytest

import tests.server.test_mode_loop as mode_loop
from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import (
    BLASTOISE_EX,
    BOSS_ORDERS,
    CHARIZARD_EX,
    CHARMANDER,
    CHARMELEON,
    CHOICE_BELT,
    LAPRAS,
    NEST_BALL,
    PIDGEY,
    POTION,
    RARE_CANDY,
    SQUIRTLE,
    SUPER_ROD,
    SWITCH,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
)
from src.engine.pokemon_legal_actions import apply_pokemon_action
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest, SubmitChoiceRequest
from src.server.routes.match import get_match_state, submit_choice
from src.server.session import session_manager
from tests.server.test_mode_loop import new_match, wait_for_human_turn

BOUND_S = 1.0
# At this seed the human holds three Basics (Squirtle, Squirtle, Lapras) and
# the bot goes first.
OPENING_SEED = 8


async def _play(session):
    await session.start_game()
    await session.run_until_human_input()


async def _until(check, timeout: float = BOUND_S) -> bool:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while not check():
        if loop.time() > deadline:
            return False
        await asyncio.sleep(0.005)
    return True


def _waits_on_choice(session, pid) -> bool:
    """The engine waits on ``pid``'s choice and not on a move."""
    choice, action = session._pending_choice_future, session._pending_action_future
    return (choice is not None and not choice.done() and session._pending_choice_player_id == pid
            and (action is None or action.done()))


def _asked_for_move(session, pid, turn=None) -> bool:
    action = session._pending_action_future
    return (action is not None and not action.done() and session._pending_player_id == pid
            and (turn is None or session.game.turn_manager.turn_number == turn))


def _option_ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


def _labels(choice) -> list:
    return [o.get("label") if isinstance(o, dict) else o for o in choice.options]


async def _answer(session, pid, selected):
    choice = session.game.state.pending_choice
    return await submit_choice(session.id, SubmitChoiceRequest(choice_id=choice.id, player_id=pid, selected=selected))


class Board:
    """A served match on the human's turn, past the opening turns."""

    def __init__(self, session, human, bot, task):
        self.session, self.human, self.bot, self.task = session, human, bot, task
        self.state = session.game.state
        session.game.turn_manager.pkm_turn_state.game_turn_count = 3

    def zone(self, pid, key) -> list[str]:
        return self.state.zones[f"{key}_{pid}"].objects

    def clear(self, pid, *keys):
        for key in keys:
            zone = self.state.zones[f"{key}_{pid}"]
            for obj_id in list(zone.objects):
                zone.objects.remove(obj_id)
                self.state.objects.pop(obj_id, None)

    def put(self, pid, card_def, zone, damage=0, water=0):
        obj = self.session.game.create_object(
            name=card_def.name, owner_id=pid, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.turns_in_play = 1
        obj.state.damage_counters = damage
        for _ in range(water):
            energy = self.session.game.create_object(
                name=WATER_ENERGY.name, owner_id=pid, zone=ZoneType.BATTLEFIELD,
                characteristics=WATER_ENERGY.characteristics, card_def=WATER_ENERGY,
            )
            obj.state.attached_energy.append(energy.id)
        return obj

    def close(self):
        self.task.cancel()
        session_manager.sessions.pop(self.session.id, None)


async def _human_turn() -> Board:
    session, human, bot = await new_match("pokemon")
    task = asyncio.ensure_future(_play(session))
    await wait_for_human_turn(session, human, task)
    return Board(session, human, bot, task)


# ---------------------------------------------------------------------------
# The opening
# ---------------------------------------------------------------------------


def test_the_person_chooses_the_opening_active(monkeypatch):
    monkeypatch.setattr(mode_loop, "SEED", OPENING_SEED)

    async def run():
        session, human, bot = await new_match("pokemon")
        task = asyncio.ensure_future(_play(session))
        try:
            asked = await _until(lambda: _waits_on_choice(session, human) or _asked_for_move(session, human), 10.0)
            assert asked
            assert _waits_on_choice(session, human)
            choice = session.get_client_state(human).pending_choice
            assert _labels(choice) == ["Squirtle", "Squirtle", "Lapras"]
            assert session.get_client_state(bot).waiting_for_choice is not None
            lapras = _option_ids(choice)[2]

            response = await _answer(session, human, [lapras])

            assert response.success
            assert await _until(lambda: _waits_on_choice(session, human) or _asked_for_move(session, human))
            bench = session.game.state.pending_choice
            if bench is not None and bench.player == human:
                assert (await _answer(session, human, [])).success
            assert await _until(lambda: _asked_for_move(session, human), 30.0)
            assert session.game.state.zones[f"active_spot_{human}"].objects == [lapras]
        finally:
            task.cancel()
            session_manager.sessions.pop(session.id, None)

    asyncio.run(run())


def test_a_client_that_loads_late_sees_the_opening_choice(monkeypatch):
    monkeypatch.setattr(mode_loop, "SEED", OPENING_SEED)

    async def run():
        session, human, _bot = await new_match("pokemon")
        task = asyncio.ensure_future(_play(session))
        try:
            await _until(lambda: _waits_on_choice(session, human) or _asked_for_move(session, human), 10.0)

            state = await get_match_state(session.id, human)

            assert state.pending_choice is not None
            assert state.pending_choice.player == human
            assert _labels(state.pending_choice) == ["Squirtle", "Squirtle", "Lapras"]
        finally:
            task.cancel()
            session_manager.sessions.pop(session.id, None)

    asyncio.run(run())


# ---------------------------------------------------------------------------
# A card's choice, one test per card
# ---------------------------------------------------------------------------


def _nest_ball(b: Board):
    b.clear(b.human, "hand", "library")
    ball = b.put(b.human, NEST_BALL, ZoneType.HAND)
    pidgey = b.put(b.human, PIDGEY, ZoneType.LIBRARY)
    b.put(b.human, LAPRAS, ZoneType.LIBRARY)  # the card's own pick: the most HP
    return ball, [lambda c: [pidgey.id]], lambda: b.zone(b.human, "bench") == [pidgey.id]


def _ultra_ball(b: Board):
    b.clear(b.human, "hand", "library")
    ball = b.put(b.human, ULTRA_BALL, ZoneType.HAND)
    energy, _potion, switch = (b.put(b.human, d, ZoneType.HAND) for d in (WATER_ENERGY, POTION, SWITCH))
    wartortle = b.put(b.human, WARTORTLE, ZoneType.LIBRARY)
    b.put(b.human, BLASTOISE_EX, ZoneType.LIBRARY)  # the card's own pick: an ex
    grave = lambda: b.zone(b.human, "graveyard")  # noqa: E731
    return ball, [lambda c: [switch.id, energy.id], lambda c: [wartortle.id]], (
        lambda: switch.id in grave() and energy.id in grave() and wartortle.id in b.zone(b.human, "hand"))


def _rare_candy(b: Board):
    b.clear(b.human, "hand", "bench", "active_spot")
    b.put(b.human, LAPRAS, ZoneType.ACTIVE_SPOT)
    b.put(b.human, SQUIRTLE, ZoneType.BENCH)
    charmander = b.put(b.human, CHARMANDER, ZoneType.BENCH)
    candy = b.put(b.human, RARE_CANDY, ZoneType.HAND)
    b.put(b.human, BLASTOISE_EX, ZoneType.HAND)  # the card's own pick: the bigger Stage 2
    b.put(b.human, CHARIZARD_EX, ZoneType.HAND)
    b.put(b.human, WARTORTLE, ZoneType.LIBRARY)
    b.put(b.human, CHARMELEON, ZoneType.LIBRARY)
    pick = lambda c: [o["id"] for o in c.options if o.get("label") == "Charmander → Charizard ex"]  # noqa: E731
    return candy, [pick], lambda: charmander.name == "Charizard ex"


def _super_rod(b: Board):
    b.clear(b.human, "hand", "graveyard")
    rod = b.put(b.human, SUPER_ROD, ZoneType.HAND)
    waters = [b.put(b.human, WATER_ENERGY, ZoneType.GRAVEYARD) for _ in range(2)]
    b.put(b.human, SQUIRTLE, ZoneType.GRAVEYARD)
    blastoise = b.put(b.human, BLASTOISE_EX, ZoneType.GRAVEYARD)
    return rod, [lambda c: [blastoise.id]], (
        lambda: blastoise.id in b.zone(b.human, "library") and all(w.id in b.zone(b.human, "graveyard") for w in waters))


def _switch(b: Board):
    b.clear(b.human, "hand", "bench")
    card = b.put(b.human, SWITCH, ZoneType.HAND)
    b.put(b.human, LAPRAS, ZoneType.BENCH)  # the card's own pick: the most HP
    pidgey = b.put(b.human, PIDGEY, ZoneType.BENCH)
    return card, [lambda c: [pidgey.id]], lambda: b.zone(b.human, "active_spot") == [pidgey.id]


def _boss_orders(b: Board):
    b.clear(b.human, "hand")
    b.clear(b.bot, "bench")
    card = b.put(b.human, BOSS_ORDERS, ZoneType.HAND)
    lapras = b.put(b.bot, LAPRAS, ZoneType.BENCH)
    b.put(b.bot, PIDGEY, ZoneType.BENCH)  # the card's own pick: the least HP left
    return card, [lambda c: [lapras.id]], lambda: b.zone(b.bot, "active_spot") == [lapras.id]


def _potion(b: Board):
    b.clear(b.human, "hand", "bench", "active_spot")
    card = b.put(b.human, POTION, ZoneType.HAND)
    lapras = b.put(b.human, LAPRAS, ZoneType.ACTIVE_SPOT, damage=3)  # the card's own pick: the most damage
    pidgey = b.put(b.human, PIDGEY, ZoneType.BENCH, damage=1)
    return card, [lambda c: [pidgey.id]], (
        lambda: pidgey.state.damage_counters == 0 and lapras.state.damage_counters == 3)


def _tool(b: Board):
    b.clear(b.human, "hand", "bench")
    belt = b.put(b.human, CHOICE_BELT, ZoneType.HAND)
    pidgey = b.put(b.human, PIDGEY, ZoneType.BENCH)  # the card's own pick is the Active
    return belt, [lambda c: [pidgey.id]], lambda: pidgey.state.attached_tool == belt.id


CARDS = {
    "nest_ball": _nest_ball,
    "ultra_ball": _ultra_ball,
    "rare_candy": _rare_candy,
    "super_rod": _super_rod,
    "switch": _switch,
    "boss_orders": _boss_orders,
    "potion": _potion,
    "tool": _tool,
}


@pytest.mark.parametrize("card", list(CARDS))
def test_the_person_answers_the_cards_choice_and_plays_on(card):
    async def run():
        b = await _human_turn()
        try:
            session, human = b.session, b.human
            played, answers, done = CARDS[card](b)
            turn = session.game.turn_manager.turn_number

            started = time.monotonic()
            answer = await session.handle_action(
                PlayerActionRequest(action_type="PKM_PLAY_CARD", player_id=human, card_id=played.id))
            took = time.monotonic() - started

            assert answer == (True, "")
            assert took < BOUND_S
            assert not done()
            for pick in answers:
                choice = session.get_client_state(human).pending_choice
                assert choice is not None and choice.player == human
                assert await _until(lambda: _waits_on_choice(session, human))
                response = await _answer(session, human, pick(choice))
                assert response.success, response.message
            assert done()
            assert await _until(lambda: _asked_for_move(session, human, turn))
            assert session.game.state.pending_choice is None
        finally:
            b.close()

    asyncio.run(run())


def test_an_index_answers_a_choice():
    async def run():
        b = await _human_turn()
        try:
            card, _answers, _done = _switch(b)
            lapras, pidgey = b.zone(b.human, "bench")
            await b.session.handle_action(
                PlayerActionRequest(action_type="PKM_PLAY_CARD", player_id=b.human, card_id=card.id))

            response = await _answer(b.session, b.human, [1])

            assert b.zone(b.human, "active_spot") == [pidgey]
            assert response.success, response.message
        finally:
            b.close()

    asyncio.run(run())


# ---------------------------------------------------------------------------
# The promotion
# ---------------------------------------------------------------------------


def test_the_person_promotes_when_the_bots_attack_knocks_out_their_active(monkeypatch):
    async def attack(self, player_id, state, game):
        return apply_pokemon_action(game, player_id, {"action_type": "PKM_ATTACK", "attack_index": 0, "targets": []})[2]

    monkeypatch.setattr(PokemonAIAdapter, "take_turn", attack)

    async def run():
        b = await _human_turn()
        try:
            session, human = b.session, b.human
            b.clear(human, "active_spot", "bench")
            b.put(human, SQUIRTLE, ZoneType.ACTIVE_SPOT, damage=6)
            lapras = b.put(human, LAPRAS, ZoneType.BENCH)
            pidgey = b.put(human, PIDGEY, ZoneType.BENCH)
            b.clear(b.bot, "active_spot")
            b.put(b.bot, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
            turn = session.game.turn_manager.turn_number

            started = time.monotonic()
            answer = await session.handle_action(PlayerActionRequest(action_type="PKM_END_TURN", player_id=human))
            took = time.monotonic() - started

            assert b.zone(human, "active_spot") == []
            assert answer == (True, "")
            assert took < BOUND_S
            choice = session.get_client_state(human).pending_choice
            assert choice is not None and choice.player == human
            assert _option_ids(choice) == [lapras.id, pidgey.id]
            assert await _until(lambda: _waits_on_choice(session, human))

            response = await _answer(session, human, [pidgey.id])

            assert response.success, response.message
            assert await _until(lambda: _asked_for_move(session, human, turn + 2), 5.0)
            assert b.zone(human, "active_spot") == [pidgey.id]
        finally:
            b.close()

    asyncio.run(run())


def test_the_bots_own_promotion_reaches_no_person(monkeypatch):
    """Passes at the base too: the bot chose its promotion there as well."""
    async def no_turn(self, player_id, state, game):
        return []

    picked = []

    def choose_promote(self, player_id, state):
        pidgey = next(i for i in state.zones[f"bench_{player_id}"].objects if state.objects[i].name == "Pidgey")
        picked.append(pidgey)
        return pidgey

    monkeypatch.setattr(PokemonAIAdapter, "take_turn", no_turn)
    monkeypatch.setattr(PokemonAIAdapter, "choose_promote", choose_promote)

    async def run():
        b = await _human_turn()
        try:
            session, human = b.session, b.human
            b.clear(human, "active_spot")
            b.put(human, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
            b.clear(b.bot, "active_spot", "bench")
            b.put(b.bot, CHARMANDER, ZoneType.ACTIVE_SPOT, damage=6)
            b.put(b.bot, LAPRAS, ZoneType.BENCH)  # the engine's own pick: the most HP
            b.put(b.bot, PIDGEY, ZoneType.BENCH)

            answer = await session.handle_action(
                PlayerActionRequest(action_type="PKM_ATTACK", player_id=human, targets=[["0"]]))

            assert answer == (True, "")
            assert picked and b.zone(b.bot, "active_spot") == [picked[0]]
            assert await _until(lambda: _asked_for_move(session, human), 5.0)
            assert session.game.state.pending_choice is None
        finally:
            b.close()

    asyncio.run(run())

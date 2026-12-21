"""The Pokemon server: a refused move reaches the client with its reason, a
turn has one turn line, and each bot seat plays at its own difficulty.

The server used to answer "Action accepted" to every Pokemon move and write
"Turn N - X's turn." again after every move of the human's, and a
bot-against-bot match played both seats with one bot built from the first
seat's difficulty. Each test drives a real session made by the match routes.
"""

from __future__ import annotations

import asyncio
import random
from unittest.mock import ANY

from fastapi import BackgroundTasks

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import CHARMANDER, FIRE_ENERGY
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest, StartBotGameRequest
from src.server.routes.bot_game import start_bot_game
from src.server.routes.match import submit_action
from src.server.session import session_manager
from tests.server.test_mode_loop import new_match, wait_for_human_turn


async def _human_turn():
    """A seeded human-against-bot match, waiting on the human's first move."""
    session, human, bot = await new_match("pokemon")

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    task = asyncio.ensure_future(play())
    await wait_for_human_turn(session, human, task)
    return session, human, bot, task


def _close(session, task):
    task.cancel()
    session_manager.sessions.pop(session.id, None)


def _active(session, pid):
    return session.game.state.objects[session.game.state.zones[f"active_spot_{pid}"].objects[0]]


def _still_asked(session, human, turn) -> bool:
    future = session._pending_action_future
    return (future is not None and not future.done() and session._pending_player_id == human
            and session.game.turn_manager.turn_number == turn)


def test_a_refused_attack_reaches_the_client_with_its_reason():
    async def run():
        session, human, bot, task = await _human_turn()
        try:
            tm = session.game.turn_manager
            tm.pkm_turn_state.game_turn_count = 3  # past the opening turns
            attacker = _active(session, human)
            attacker.state.attached_energy.clear()
            defender = _active(session, bot)
            counters = defender.state.damage_counters
            turn = tm.turn_number
            attack = PlayerActionRequest(action_type="PKM_ATTACK", player_id=human, targets=[["0"]])

            answer = await session.handle_action(attack)

            assert defender.state.damage_counters == counters
            assert _still_asked(session, human, turn)
            assert not [entry for entry in session._game_log if entry.event_type == "attack"]
            assert answer == (False, ANY)
            assert "Energy" in answer[1]

            response = await submit_action(session.id, attack)

            assert defender.state.damage_counters == counters
            assert (response.success, response.message) == (False, answer[1])
            assert not [entry for entry in session._game_log if entry.event_type == "attack"]
        finally:
            _close(session, task)

    asyncio.run(run())


def test_three_moves_in_one_turn_write_one_turn_line():
    async def run():
        session, human, _bot, task = await _human_turn()
        try:
            game = session.game
            basics = [
                game.create_object(name=CHARMANDER.name, owner_id=human, zone=ZoneType.HAND,
                                   characteristics=CHARMANDER.characteristics, card_def=CHARMANDER)
                for _ in range(2)
            ]
            energy = game.create_object(name=FIRE_ENERGY.name, owner_id=human, zone=ZoneType.HAND,
                                        characteristics=FIRE_ENERGY.characteristics, card_def=FIRE_ENERGY)
            attacker = _active(session, human)
            turn = game.turn_manager.turn_number
            answers = []
            for request in (
                PlayerActionRequest(action_type="PKM_PLAY_CARD", player_id=human, card_id=basics[0].id),
                PlayerActionRequest(action_type="PKM_PLAY_CARD", player_id=human, card_id=basics[1].id),
                PlayerActionRequest(action_type="PKM_ATTACH_ENERGY", player_id=human, card_id=energy.id,
                                    targets=[[attacker.id]]),
            ):
                answers.append(await session.handle_action(request))

            bench = game.state.zones[f"bench_{human}"].objects
            assert [b.id for b in basics if b.id in bench] == [b.id for b in basics]
            assert energy.id in attacker.state.attached_energy
            turn_lines = [entry for entry in session._game_log
                          if entry.event_type == "turn_start" and entry.turn == turn and entry.player == human]
            assert len(turn_lines) == 1
            assert [ok for ok, _ in answers] == [True, True, True]
        finally:
            _close(session, task)

    asyncio.run(run())


def test_each_bot_seat_plays_at_its_own_difficulty(monkeypatch):
    seen = []
    original = PokemonAIAdapter.take_turn

    async def spy(self, player_id, state, game):
        seen.append((player_id, self.difficulty))
        return await original(self, player_id, state, game)

    monkeypatch.setattr(PokemonAIAdapter, "take_turn", spy)

    async def run():
        random.seed(5)
        response = await start_bot_game(
            StartBotGameRequest(mode="pokemon", bot1_difficulty="easy", bot2_difficulty="hard", delay_ms=0),
            BackgroundTasks(),
        )
        session = session_manager.get_session(response.game_id)
        try:
            session.game.state.rng_seed = 5
            await session.start_game()
            for _ in range(4):
                await session.game.turn_manager.run_turn()
                if session.game.is_game_over():
                    break
            wanted = {seat: profile["difficulty"] for seat, profile in session.ai_profiles_by_player.items()}
            assert sorted(wanted.values()) == ["easy", "hard"]
            assert {seat for seat, _ in seen} == set(wanted)
            assert all(difficulty == wanted[seat] for seat, difficulty in seen), (seen, wanted)
        finally:
            session_manager.sessions.pop(session.id, None)

    asyncio.run(run())

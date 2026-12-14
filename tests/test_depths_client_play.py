"""A person plays every Depths card type, uses abilities and reads true costs (DEP-7).

Regressions, each through ``session.handle_action`` with the server's game
loop running:

- A hand-made attack whose ``attacker_id`` was a list reached the turn
  manager, which used it as a dictionary key and raised ``TypeError`` inside
  the game loop, so the game stopped. The server now refuses an id that is not
  a string, and the game goes on.
"""

from __future__ import annotations

from src.engine import depths
from src.server.models import PlayerActionRequest

from tests.test_depths_human_combat import _vessel
from tests.test_depths_turn_server import _end, _prompt, _run, _running


# ---------------------------------------------------------------------------
# Step 1: ids that are not strings are refused
# ---------------------------------------------------------------------------

async def _list_attacker_then_end():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        tm = session.game.turn_manager
        turn = tm.turn_number
        raider = _vessel(session.game, human, "Coastal Raider", depths.DepthBand.DEEP)
        enemy = depths.get_flagship(bot, session.game.state)
        lines = len(session._game_log)

        refused = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DECLARE_ATTACKERS", player_id=human,
            attackers=[{"attacker_id": [raider.id], "target_id": enemy.id}],
        ))
        running = not loop_task.done()
        logged = len(session._game_log) - lines

        ended = await session.handle_action(_end(human))
        back = await _prompt(session, human, loop_task)
        return refused, running, logged, ended, back, tm.turn_number - turn


def test_a_list_attacker_id_is_refused_and_the_game_goes_on():
    refused, running, logged, ended, back, turns = _run(_list_attacker_then_end())

    assert refused == (False, "attacker_id must be an object id")
    assert running and logged == 0
    # The End is taken, the bot plays its turn and the person is asked again.
    assert ended == (True, "Turn ended")
    assert back and turns == 2


async def _answer(request_fields: dict):
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        answer = await session.handle_action(PlayerActionRequest(player_id=human, **request_fields))
        return answer, not loop_task.done()


def test_each_answer_id_and_band_must_be_a_string():
    cases = [
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "target_id": {"id": "y"}}]},
         "target_id must be an object id"),
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "firing_band": 3}]},
         "firing_band must be a band name"),
        ({"action_type": "DEPTHS_DECLARE_INTERCEPTORS", "interceptors": [{"attacker_id": "x", "interceptor_id": 7}]},
         "interceptor_id must be an object id"),
        ({"action_type": "DEPTHS_DETECT", "attackers": [{"attacker_id": ["x"]}]},
         "attacker_id must be an object id"),
    ]
    for fields, reason in cases:
        assert _run(_answer(fields)) == ((False, reason), True), fields

"""An ability's use has its own event and its own log line.

Regression (DEP-10 step 1.5): at the wave-6 cut ``depths.activate_ability`` emitted nothing of its
own, so a use of Salvage Diver's "{2S}: dive 1 band." wrote only the dive's line and the log never
said an ability was used. It now emits one ``ACTIVATE`` after paying and before the effect's events,
and the log writes "<seat> used <source>." (icon ``ability``) before the lines of what it did.
"""
from __future__ import annotations

import asyncio

from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.types import EventType
from src.server.models import PlayerActionRequest
from tests.test_depths_human_combat import _engine_game, _vessel


def test_an_abilitys_use_emits_activate_before_its_effect():
    game, a, _b = _engine_game()
    state = game.state
    state.players[a].tc = state.players[a].sc = 10
    diver = _vessel(game, a, "Salvage Diver", DepthBand.SURFACE)
    start = len(state.event_log)

    ok, _message, events = depths.activate_ability(game, a, source_id=diver.id, ability_index=0)

    assert ok
    logged = [e for e in state.event_log[start:] if e.type in (EventType.ACTIVATE, EventType.DEPTHS_DIVE)]
    assert [e.type for e in logged] == [EventType.ACTIVATE, EventType.DEPTHS_DIVE]
    assert logged[0].payload == {"object_id": diver.id, "player": a, "ability_index": 0, "targets": []}
    assert events[0] is logged[0]


def test_a_persons_ability_writes_its_line_before_the_dives():
    """A live session: the person uses Salvage Diver's ability through a request; its line comes first."""
    from tests.play.walk import waits_on_person
    from tests.test_depths_turn_server import _running

    async def run():
        async with _running() as (session, person, _bot, loop_task):
            while not waits_on_person(session, person):
                assert not loop_task.done()
                await asyncio.sleep(0.002)
            game = session.game
            game.state.players[person].tc = game.state.players[person].sc = 5
            diver = _vessel(game, person, "Salvage Diver", DepthBand.SURFACE)
            session.get_client_state(person)
            before = len(session._game_log)
            answer = await session.handle_action(PlayerActionRequest(
                action_type="DEPTHS_ACTIVATE_ABILITY", player_id=person, source_id=diver.id, ability_index=0))
            session.get_client_state(person)
            rows = [(e.text, e.icon, e.player) for e in session._game_log[before:]]
            return answer, rows, person, session.player_names[person]

    answer, rows, person, name = asyncio.run(asyncio.wait_for(run(), timeout=120))

    assert answer[0], answer
    assert rows[:2] == [(f"{name} used Salvage Diver.", "ability", person),
                        (f"{name}'s Salvage Diver dove to Periscope.", "dive", person)]

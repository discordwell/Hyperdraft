"""A person's pick reaches the card: a live match, the request a browser sends.

The match is made by the match route (``tests/server/test_mode_loop.py``'s ``new_match``) and
played to the person's first Main Phase, and the session is closed in the test.
"""
from __future__ import annotations

import asyncio
import contextlib

from ygo_card_rig import _place
from src.cards.yugioh.ygo_optimized import TRIBE_INFECTING_VIRUS
from src.cards.yugioh.ygo_starter import LUSTER_DRAGON
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest
from src.server.session import session_manager
from tests.server.test_mode_loop import new_match, wait_for_human_turn


@contextlib.asynccontextmanager
async def _persons_turn():
    """A human-vs-bot Yu-Gi-Oh! match at the person's first Main Phase 1 (game turn 2)."""
    session, human, bot = await new_match("yugioh")

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    try:
        await wait_for_human_turn(session, human, loop_task)
        yield session, human, bot, loop_task
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(session.id)


async def _send(session, human, **fields):
    """Send one request; return the answer and the log lines it wrote."""
    before = len(session._game_log)
    answer = await session.handle_action(PlayerActionRequest(player_id=human, **fields))
    return answer, [entry.text for entry in session._game_log[before:]]


def _run(coro):
    return asyncio.run(coro)


def test_a_persons_tribe_infecting_virus_discards_the_card_they_pick():
    """Tribe-Infecting Virus: "Discard 1 card": the card the person names in ``targets``, the
    third in their hand, is the one discarded."""
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            virus = _place(g, human, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
            dragons = [_place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
            hand = list(g.state.zones[f"hand_{human}"].objects)
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE", card_id=virus.id,
                                        targets=[[hand[2]]])
            return answer, lines, [g.state.objects[c].zone for c in hand[:3]], {d.zone for d in dragons}

    answer, lines, zones, dragon_zones = _run(run())
    assert answer == (True, "")
    assert zones == [ZoneType.HAND, ZoneType.HAND, ZoneType.GRAVEYARD]
    assert dragon_zones == {ZoneType.GRAVEYARD}
    assert lines == ["Human activated Tribe-Infecting Virus's effect!"]

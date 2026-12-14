"""POST /choice answers in JSON whatever the answered choice's events carry.

The route sends each event's type and payload. A Hearthstone Cinder Lance that
kills its target adds a Cinder Charge to the hand, and that ADD_TO_HAND payload
holds the Charge's card definition, functions included, so FastAPI could not
serialize the answer: the choice took effect and the person got HTTP 500.
"""

from __future__ import annotations

import asyncio
import json

from fastapi import BackgroundTasks

from src.cards.hearthstone.riftclash import cinder_lance_effect
from src.engine.game import make_minion
from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest, SubmitChoiceRequest
from src.server.routes.match import create_match, submit_choice
from src.server.session import session_manager


def test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes():
    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="hearthstone", variant="riftclash",
                                       hero_class="Pyromancer", player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        session = session_manager.get_session(response.match_id)
        game, human, bot = session.game, response.player_id, response.opponent_id
        try:
            wisp = make_minion(name="Small Wisp", attack=1, health=2)
            enemy = game.create_object(name="Small Wisp", owner_id=bot, zone=ZoneType.BATTLEFIELD,
                                       characteristics=wisp.characteristics, card_def=wisp)
            caster = game.state.objects[game.state.players[human].hero_id]
            assert cinder_lance_effect(caster, game.state) == []
            choice = game.get_pending_choice()
            assert [o["id"] for o in choice.options] == [enemy.id]

            answer = await submit_choice(response.match_id, SubmitChoiceRequest(
                choice_id=choice.id, player_id=human, selected=[enemy.id]))

            assert answer.success, answer.message
            assert enemy.zone == ZoneType.GRAVEYARD
            sent = json.loads(answer.model_dump_json())
            added = [e["payload"] for e in sent["events"] if e["type"] == "ADD_TO_HAND"]
            assert [(p["player"], p["card_def"]["name"]) for p in added] == [(human, "Cinder Charge")]
        finally:
            await session_manager.remove_session(response.match_id)

    asyncio.run(run())

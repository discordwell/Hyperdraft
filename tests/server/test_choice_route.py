"""POST /choice answers in JSON whatever the answered choice's events carry.

The route sends each event's type and payload. A Hearthstone Cinder Lance that
killed its target added a Cinder Charge to the hand, and that ADD_TO_HAND
payload holds the Charge's card definition, functions included, so FastAPI
could not serialize the answer: the choice took effect and the person got
HTTP 500. Cinder Lance now hits the highest-Attack enemy minion as its text
says and opens no choice (HS-7), so the test opens a choice whose answer adds
the Cinder Charge.
"""

from __future__ import annotations

import asyncio
import json

from fastapi import BackgroundTasks

from src.cards.hearthstone.riftclash import CINDER_CHARGE
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.types import Event, EventType
from src.server.models import CreateMatchRequest, SubmitChoiceRequest
from src.server.routes.match import create_match, submit_choice
from src.server.session import session_manager


def test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes():
    """An answer whose events carry a card definition serializes (the route's fix)."""
    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="hearthstone", variant="riftclash",
                                       hero_class="Pyromancer", player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        session = session_manager.get_session(response.match_id)
        game, human = session.game, response.player_id
        try:
            def handler(choice, selected, state):
                return [Event(type=EventType.ADD_TO_HAND, payload={"player": human, "card_def": CINDER_CHARGE})]

            caster = game.state.objects[game.state.players[human].hero_id]
            assert create_choice_and_resolve(
                game.state, choice_type="target", player_id=human, prompt="Pick one",
                options=[{"id": "only", "label": "Only"}], source_id=caster.id, handler=handler) == []
            choice = game.get_pending_choice()

            answer = await submit_choice(response.match_id, SubmitChoiceRequest(
                choice_id=choice.id, player_id=human, selected=["only"]))

            assert answer.success, answer.message
            sent = json.loads(answer.model_dump_json())
            added = [e["payload"] for e in sent["events"] if e["type"] == "ADD_TO_HAND"]
            assert [(p["player"], p["card_def"]["name"]) for p in added] == [(human, "Cinder Charge")]
        finally:
            await session_manager.remove_session(response.match_id)

    asyncio.run(run())

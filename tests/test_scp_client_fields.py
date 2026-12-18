"""The SCP client state sends an installed anomaly's threshold to the seat that may see it.

The board shows a cell's heat as ``heat 3/4`` and offers Contain only at the threshold,
so the Foundation's own cell anomalies carry ``threshold``. A face-down anomaly seen by the
Insurgency or a spectator carries no ``threshold`` key: the threshold names the anomaly's class,
so sending it would break fog of war.

Run: PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_client_fields.py
"""

from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks

from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes import match as match_routes
from src.server.routes.match import create_match
from src.server.session import session_manager


@pytest.fixture(autouse=True)
def _suppress_ultra_subprocess_spawn(monkeypatch):
    async def _noop(**_kwargs):
        return True
    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _noop)


async def _session_with_installed_anomaly(card_def):
    """A human (Foundation) vs bot (Insurgency) match where the human has installed ``card_def``
    through the server's SCP_PLAY path. Returns (session, match_id, human_id, ai_id, cell_id)."""
    from src.engine.types import ZoneType

    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="scp", ai_difficulty="medium",
            player_name="TestHuman"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(2024)
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    human_id = response.player_id
    ai_id = next(p for p in session.player_ids if p != human_id)

    card = session.game.create_object(
        name=card_def.name, owner_id=human_id, zone=ZoneType.HAND,
        characteristics=card_def.characteristics, card_def=card_def)
    ok, msg = await session.handle_action(PlayerActionRequest(
        action_type="SCP_PLAY", player_id=human_id, card_id=card.id))
    assert ok, msg
    cell = next(c for c in session.get_client_state(human_id).scp["me"]["cells"]
                if c["anomaly"] and c["anomaly"]["id"] == card.id)
    return session, response.match_id, human_id, ai_id, cell["id"]


def _cell(seat: dict, cell_id: int) -> dict:
    return next(c for c in seat["cells"] if c["id"] == cell_id)


def test_owner_sees_the_threshold_and_the_insurgency_does_not():
    from src.cards.scp import foundation as F

    async def _run():
        session, match_id, human_id, ai_id, cell_id = await _session_with_installed_anomaly(
            F.ANOMALOUS_SPECIMEN)

        mine = _cell(session.get_client_state(human_id).scp["me"], cell_id)["anomaly"]
        assert mine["hidden"] is False
        assert mine["threshold"] == F.ANOMALOUS_SPECIMEN.scp_threshold == 4

        theirs = _cell(session.get_client_state(ai_id).scp["opponent"], cell_id)["anomaly"]
        assert theirs["hidden"] is True
        assert "threshold" not in theirs

        await session_manager.remove_session(match_id)

    asyncio.run(_run())


def test_a_spectator_sees_the_face_down_anomaly_with_its_heat_and_no_threshold():
    """A state with no viewer is the public view (SCP-8 step 4): it was the Foundation's own, which a person
    playing the Insurgency could read."""
    from src.cards.scp import foundation as F

    async def _run():
        session, match_id, _human_id, _ai_id, cell_id = await _session_with_installed_anomaly(
            F.WORLDSPINE_WURM)

        spectator = session.get_client_state(None).scp
        anomaly = _cell(spectator["me"], cell_id)["anomaly"]
        assert anomaly["hidden"] is True and anomaly["name"] == "[FACE-DOWN]"
        assert "threshold" not in anomaly and "advancement" in anomaly

        await session_manager.remove_session(match_id)

    asyncio.run(_run())

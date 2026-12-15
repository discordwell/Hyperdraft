"""What the SCP server sends a person and what a person's requests do (src/server/modes/scp.py, SCP-5).

The state: no face-down Foundation card reaches an Insurgency viewer, the generic ``battlefield`` and
``graveyard`` lists go out empty, and the ``scp`` payload carries what the board shows (layer type and
strength, the hand limit, the score area, the run in progress).

Each session is made through the match route's ``create_match``, the person in seat 0 (the Foundation)
against the bot Insurgency.
"""
from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks

from src.cards.scp import foundation as F
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest
from src.server.modes import scp as scp_mode
from src.server.routes import match as match_routes
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_scp_actions import give


@pytest.fixture(autouse=True)
def _quiet_server(monkeypatch):
    async def _noop(**_kwargs):
        return True
    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _noop)
    monkeypatch.setattr(scp_mode, "BOT_ACTION_PAUSE_S", 0)


async def new_session(seed=2024):
    """A started match, the person in seat 0 (the Foundation), seeded as the recorder seeds it."""
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="scp", ai_difficulty="medium",
                                   player_name="TestHuman"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(seed)
    session.game.state.rng_seed = seed
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    human = response.player_id
    bot = next(p for p in session.player_ids if p != human)
    return session, human, bot


def rec(session, pid):
    return scp.ensure_scp_state(session.game.state, pid)


def install(session, pid, card_def, place=None):
    """``card_def`` from ``pid``'s hand to ``place`` through the engine, as a play the server took."""
    obj = give(session.game, pid, card_def)
    ok, reason, _events = scp.play_card(session.game, pid, obj.id, target=place)
    assert ok, reason
    return obj


def end_persons_turn(session, human):
    """The person's turn ends through the rules API, inside the hand limit, and the bot's turn begins."""
    game = session.game
    while len(scp.hand_ids(game.state, human)) > scp.hand_limit(game.state, human):
        scp.discard_card(game, human, scp.hand_ids(game.state, human)[0])
    ok, reason, _events = A.apply(game, A.SCPAction(human, "end_turn"))
    assert ok, reason


def layers_in(seat: dict) -> list[dict]:
    return [layer for cell in seat["cells"] for layer in cell["layers"]] + \
        [layer for stack in seat["centrals"].values() for layer in stack]


# --- Step 1: what the state sends ---------------------------------------------------------------


def test_no_state_sent_to_the_insurgency_names_a_face_down_foundation_card():
    """Regression (PLAN §4.12 item 17): the generic ``battlefield`` list named the Foundation's face-down
    cards to an Insurgency viewer while the ``scp`` board showed them face down."""
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.WORLDSPINE_WURM, ("new",))
        cell_layer = install(session, human, F.KILL_ON_SIGHT, ("cell", anomaly.state.scp_cell))
        hq_layer = install(session, human, F.AMNESTIC_MIST, ("central", "hq"))
        asset = install(session, human, F.BLACK_SITE_FUNDING)
        hidden = [anomaly, cell_layer, hq_layer, asset]
        assert all(getattr(o.state, "scp_facedown", False) for o in hidden)
        sent = session.get_client_state(bot).model_dump_json()
        assert [o.name for o in hidden if o.name in sent] == []
        # The person, who owns them, is sent their names.
        mine = session.get_client_state(human).model_dump_json()
        assert all(o.name in mine for o in hidden)
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_the_generic_battlefield_and_graveyard_go_out_empty_to_every_viewer():
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        scp.discard_card(session.game, human, scp.hand_ids(session.game.state, human)[0])
        assert session.game.get_battlefield() and session.game.get_graveyard(human)
        for viewer in (human, bot, None):
            state = session.get_client_state(viewer)
            assert (state.battlefield, state.graveyard) == ([], {}), viewer
            assert state.scp["me"] is not None, viewer
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_rezzed_layer_shows_its_type_and_strength_to_both_seats_an_unrezzed_one_to_its_owner():
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        door = install(session, human, F.BLAST_DOOR, ("cell", cell))
        nest = install(session, human, F.SNIPER_NEST, ("central", "research"))
        nest.state.scp_rezzed, nest.state.scp_facedown = True, False

        own = {layer["id"]: layer for layer in layers_in(session.get_client_state(human).scp["me"])}
        seen = {layer["id"]: layer for layer in layers_in(session.get_client_state(bot).scp["opponent"])}
        assert own[door.id] == {"id": door.id, "name": "Blast Door", "hidden": False, "rezzed": False,
                                "ltype": "barrier", "strength": F.BLAST_DOOR.scp_strength, "rez": F.BLAST_DOOR.scp_rez,
                                "text": F.BLAST_DOOR.text}
        assert seen[door.id] == {"id": door.id, "name": "[FACE-DOWN]", "rezzed": False, "hidden": True}
        for view in (own, seen):
            layer = view[nest.id]
            assert (layer["name"], layer["ltype"], layer["strength"], layer["rez"], layer["rezzed"]) == \
                ("Sniper Nest", "sentry", F.SNIPER_NEST.scp_strength, F.SNIPER_NEST.scp_rez, True)
        # The person's own cell anomaly carries its threshold, Value and trap flag; the Insurgency's view none.
        mine = session.get_client_state(human).scp["me"]["cells"][0]["anomaly"]
        theirs = session.get_client_state(bot).scp["opponent"]["cells"][0]["anomaly"]
        assert (mine["threshold"], mine["value"], mine["trap"]) == (F.SENTIENT_LOCKBOX.scp_threshold,
                                                                    F.SENTIENT_LOCKBOX.scp_value, False)
        assert set(theirs) == {"id", "advancement", "name", "hidden"}
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_each_seat_sends_its_hand_limit_and_the_score_area_lists_a_contained_anomaly():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        for viewer in (human, bot):
            view = session.get_client_state(viewer).scp
            assert view["me"]["hand_limit"] == scp.hand_limit(game.state, viewer)
            assert view["opponent"]["hand_limit"] == scp.hand_limit(game.state, scp.opponent_of(game.state, viewer))
            assert view["me"]["contained"] == [] and view["opponent"]["contained"] == []
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        anomaly.state.scp_advancement = F.SENTIENT_LOCKBOX.scp_threshold
        assert scp.contain(game, human, anomaly.id)[0]
        entry = {"id": anomaly.id, "name": anomaly.name, "value": F.SENTIENT_LOCKBOX.scp_value}
        assert session.get_client_state(human).scp["me"]["contained"] == [entry]
        assert session.get_client_state(bot).scp["opponent"]["contained"] == [entry]
        assert session.get_client_state(bot).scp["me"]["contained"] == []
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_run_names_the_target_and_the_layer_at_a_rez_stop_and_is_null_after_the_run():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        door = install(session, human, F.BLAST_DOOR, ("cell", cell))
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] is None
        end_persons_turn(session, human)
        ok, reason, _events = A.apply(game, A.SCPAction(bot, "infiltrate", place=("cell", cell)))
        assert ok, reason
        assert A.decision(game) == A.SCPDecision(human, scp.REZ)
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] == {
                "target": ["cell", str(cell)], "layer": door.id, "pending": "rez"}, viewer
        ok, reason, _events = A.apply(game, A.SCPAction(human, "decline", door.id))
        assert ok, reason
        assert anomaly.zone == ZoneType.GRAVEYARD, "the run passed the door and freed the anomaly"
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] is None
        await session_manager.remove_session(session.id)

    asyncio.run(run())

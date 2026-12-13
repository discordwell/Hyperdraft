"""The SCP server drives the game through the rules API (src/server/modes/scp.py).

Each session is made through the match route's ``create_match``. End Turn answers before the bot's
first action and the bot's turn runs after it, one action at a time; each decision is asked of the
seat that owns it, a person's seat answered by its stand-in bot until the client asks the person.
"""
from __future__ import annotations

import asyncio
import random
from collections import Counter

import pytest
from fastapi import BackgroundTasks

from src.ai.core.fork import fork
from src.ai.scp_adapter import SCPAIAdapter
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes import scp as scp_mode
from src.server.routes import match as match_routes
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_scp_actions import give, scp_digest


@pytest.fixture(autouse=True)
def _suppress_ultra_subprocess_spawn(monkeypatch):
    async def _noop(**_kwargs):
        return True
    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _noop)


async def new_session(seed=2024, difficulty="medium", mode="human_vs_bot"):
    """A started match, the person in seat 0 (the Foundation)."""
    response = await create_match(
        request=CreateMatchRequest(mode=mode, game_mode="scp", ai_difficulty=difficulty, player_name="TestHuman"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(seed)
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    human = response.player_id
    bot = next(p for p in session.player_ids if p != human)
    return session, human, bot


async def settle(session):
    """Wait for the bot turn the server left in flight, if any."""
    task = scp_mode.bot_turn(session) if hasattr(scp_mode, "bot_turn") else None
    if task is not None:
        await task


def request(**fields):
    return PlayerActionRequest(**fields)


def rec(session, pid):
    return scp.ensure_scp_state(session.game.state, pid)


def test_end_turn_returns_before_the_bots_first_action(monkeypatch):
    acts = []
    real_act = SCPAIAdapter.act

    def spy(self, game, player_id, **kwargs):
        acted, events = real_act(self, game, player_id, **kwargs)
        acts.append(acted)
        return acted, events

    monkeypatch.setattr(SCPAIAdapter, "act", spy)

    async def run():
        session, human, bot = await new_session()
        pushes = []

        async def push(pid, state):
            pushes.append((pid, state["scp"]["active_player"]))

        session.on_state_change = push
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert (ok, msg) == (True, "Turn ended")
        assert acts == [], "the bot acted inside the End Turn request"
        view = session.get_client_state(human).scp
        assert view["active_player"] == bot and view["your_turn"] is False
        assert (human, bot) in pushes, "End Turn pushes the person the state with the bot active"
        pushes.clear()
        await settle(session)
        assert session.game.state.active_player == human
        view = session.get_client_state(human).scp
        assert view["your_turn"] is True and view["me"]["ap"] == scp.AP_PER_TURN
        actions = acts.count(True)
        assert actions >= 1
        assert len([p for p in pushes if p[0] == human]) >= actions, "a push per bot action"
        await session_manager.remove_session(session.id)

    asyncio.run(run())


class _RezSpy(SCPAIAdapter):
    """A stand-in whose rez policy records each layer it is asked about and declines."""

    def __init__(self):
        super().__init__("medium")
        self.asked = []

    def rez_policy(self, game, runner):
        def policy(frec, layer):
            self.asked.append(layer.id)
            return False
        return policy


def test_the_foundation_seats_adapter_is_asked_its_rez():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        fr, ir = rec(session, human), rec(session, bot)
        fr.update(ap=50, credits=50)
        ir.update(ap=50, credits=50)
        anomaly = give(game, human, F.SENTIENT_LOCKBOX)
        assert scp.play_card(game, human, anomaly.id)[0]
        door = give(game, human, F.BLAST_DOOR)
        assert scp.play_card(game, human, door.id, cell_id=anomaly.state.scp_cell)[0]
        anomaly.state.scp_advancement = 3
        # Three breakers of two types and 10 Cells: whatever it draws, the medium Insurgency skips
        # building its rig and strikes the heat-3 cell (scp_adapter.py, steps 2 and 4).
        for cd in (I.INFILTRATOR, I.GHOST, I.GHOST):
            assert scp.play_card(game, bot, give(game, bot, cd).id)[0]
        fr["credits"], ir["credits"] = 10, 10
        spy = _RezSpy()
        scp_mode.seat_bots(session)[human] = spy  # at the base one adapter plays both seats: no lookup
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert ok, msg
        await settle(session)
        assert spy.asked == [door.id]
        assert not door.state.scp_rezzed
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_persons_discard_is_the_stand_ins_choice_never_a_random_card(monkeypatch):
    # The bot does nothing on its turn, so only the person's own end-of-turn discards move cards.
    monkeypatch.setattr(SCPAIAdapter, "act", lambda self, game, player_id, **kwargs: (False, []))

    async def run():
        seen = set()
        for k in range(6):
            session, human, _bot = await new_session(seed=7)
            game = session.game
            limit = scp.hand_limit(game.state, human)
            deck = scp.deck_ids(game.state, human)
            while len(scp.hand_ids(game.state, human)) < limit + 2:
                scp._relocate(game, game.state.objects[deck.pop()], ZoneType.HAND)
            hand = scp.hand_ids(game.state, human)
            copy, stand_in, answers = fork(game), SCPAIAdapter("medium"), []
            for _ in range(2):
                answers.append(stand_in.discard(copy, human))
                scp.discard_card(copy, human, answers[-1])
            random.seed(1000 + k)
            ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
            assert ok, msg
            gone = sorted(o for o in hand if game.state.objects[o].zone == ZoneType.GRAVEYARD)
            assert gone == sorted(answers), k
            seen.add(tuple(sorted(game.state.objects[o].name for o in gone)))
            await settle(session)
            await session_manager.remove_session(session.id)
        assert len(seen) == 1

    asyncio.run(run())


def test_the_foundation_cannot_run():
    async def run():
        session, human, _bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        anomaly = give(game, human, F.SENTIENT_LOCKBOX)
        assert scp.play_card(game, human, anomaly.id)[0]
        before, lines = scp_digest(game), len(session._game_log)
        ok, msg = await session.handle_action(request(
            action_type="SCP_INFILTRATE", player_id=human, scp_target=["cell", str(anomaly.state.scp_cell)]))
        assert (ok, msg) == (False, "Only the Insurgency runs")
        assert scp_digest(game) == before and len(session._game_log) == lines
        assert anomaly.zone == ZoneType.BATTLEFIELD and rec(session, human)["liberation_points"] == 0
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_two_contains_score_once():
    """A guard: the engine refused a second contain before this unit (SCP-3)."""
    async def run():
        session, human, _bot = await new_session()
        game = session.game
        r = rec(session, human)
        r.update(ap=50, credits=50)
        anomaly = give(game, human, F.SENTIENT_LOCKBOX)
        ok, msg = await session.handle_action(request(action_type="SCP_PLAY", player_id=human, card_id=anomaly.id))
        assert ok, msg
        for _ in range(anomaly.card_def.scp_threshold):
            ok, msg = await session.handle_action(request(
                action_type="SCP_ADVANCE", player_id=human, anomaly_id=anomaly.id))
            assert ok, msg
        assert (await session.handle_action(request(
            action_type="SCP_CONTAIN", player_id=human, anomaly_id=anomaly.id)))[0]
        points = r["containment_points"]
        assert points == anomaly.card_def.scp_value
        ok, msg = await session.handle_action(request(
            action_type="SCP_CONTAIN", player_id=human, anomaly_id=anomaly.id))
        assert (ok, msg) == (False, "Anomaly is not in a cell")
        assert r["containment_points"] == points
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_bot_against_bot_pushes_to_both_seats_and_records_a_frame_per_turn():
    """The checks of the deleted SCP row of tests/test_mode_adapter_dead_llm.py, on a real match."""
    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="bot_vs_bot", game_mode="scp", ai_difficulty="medium",
                                       player_name="Watcher"),
            background_tasks=BackgroundTasks())
        session = session_manager.get_session(response.match_id)
        pushes = Counter()

        async def push(pid, _state):
            pushes[pid] += 1

        session.on_state_change = push
        random.seed(5)
        await session.start_game()
        await session.run_until_human_input()
        game = session.game
        assert session.is_finished and game.is_game_over()
        frames = [f.action for f in session.replay_frames
                  if (f.action or {}).get("action_type") == "SCP_TURN_COMPLETE"]
        turns = game.turn_manager.turn_number
        assert [f["turn"] for f in frames] == list(range(1, turns + 1))
        assert set(pushes) == set(session.player_ids)
        assert all(n >= turns for n in pushes.values())
        await session_manager.remove_session(session.id)

    asyncio.run(run())

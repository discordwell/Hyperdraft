"""The SCP server drives the game through the rules API (src/server/modes/scp.py).

Each session is made through the match route's ``create_match``. End Turn answers before the bot's
first action and the bot's turn runs after it, one action at a time; each decision is asked of the
seat that owns it: a bot's of its bot, a person's of the person, by request (but a person's break,
which a stand-in answers until SCP-8).
"""
from __future__ import annotations

import asyncio
import random
from collections import Counter

import pytest
from fastapi import BackgroundTasks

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
    # No pause between the bot's actions where a test listens to the pushes.
    monkeypatch.setattr(scp_mode, "BOT_ACTION_PAUSE_S", 0, raising=False)


async def new_session(seed=2024, difficulty="medium", mode="human_vs_bot"):
    """A started match, the person in seat 0 (the Foundation). Its state is seeded before setup, as
    the recorder seeds it, so the match rides on the game's own RNG and not on the global stream."""
    response = await create_match(
        request=CreateMatchRequest(mode=mode, game_mode="scp", ai_difficulty=difficulty, player_name="TestHuman"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(seed)
    session.game.state.rng_seed = seed
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    human = response.player_id
    bot = next(p for p in session.player_ids if p != human)
    return session, human, bot


async def settle(session):
    """Return once the person decides: the bot's turn the server left in flight is done, or it waits on
    the person's answer. No clock: it yields to the bot's task until one of the two holds."""
    waits = getattr(scp_mode, "waits_on_person", lambda _session: False)  # the base has no prompt
    while (task := scp_mode.bot_turn(session)) is not None and not task.done() and not waits(session):
        await asyncio.sleep(0)


def request(**fields):
    return PlayerActionRequest(**fields)


async def answer_prompts(session, person, choose):
    """Let the bot's turn run to its end, answering each prompt it waits on with ``choose(legal)``."""
    await settle(session)
    while not scp_mode.bot_turn(session).done():
        legal = session.get_client_state(person).scp["legal"]
        ok, msg = await session.handle_action(request(player_id=person, **choose(legal)["request"]))
        assert ok, msg
        await settle(session)


def rez_all(legal):
    """Rez every layer asked about; at a sentry's choice, the oldest breaker (offered first)."""
    return next((e for e in legal if e["kind"] == "rez"), legal[0])


def rec(session, pid):
    return scp.ensure_scp_state(session.game.state, pid)


def test_end_turn_returns_before_the_bots_first_action(monkeypatch):
    acts = []
    real_act = getattr(SCPAIAdapter, "act", None)  # None at the base, whose server calls take_turn

    def spy(self, game, player_id, **kwargs):
        acted, events = real_act(self, game, player_id, **kwargs)
        acts.append(acted)
        return acted, events

    monkeypatch.setattr(SCPAIAdapter, "act", spy, raising=False)

    async def run():
        session, human, bot = await new_session()
        pushes = []

        async def push(pid, state):
            pushes.append((pid, state["scp"]["active_player"]))

        session.on_state_change = push
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert (ok, msg) == (True, "Turn ended")
        view = session.get_client_state(human).scp
        assert view["active_player"] == bot and view["your_turn"] is False, "the bot's turn already ran"
        assert acts == [], "the bot acted inside the End Turn request"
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


def test_a_watched_bot_turn_pauses_before_each_action(monkeypatch):
    monkeypatch.setattr(scp_mode, "BOT_ACTION_PAUSE_S", 0.2)

    async def run():
        session, human, bot = await new_session()
        loop = asyncio.get_running_loop()
        pushes = []

        async def push(pid, state):
            if pid == human:
                pushes.append((loop.time(), state["scp"]["opponent"]["ap"]))

        session.on_state_change = push
        ok, _msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert ok
        await asyncio.sleep(0.05)
        assert [ap for _t, ap in pushes] == [scp.AP_PER_TURN], "no bot action within the first pause"
        await settle(session)
        times = [t for t, _ap in pushes]
        assert len(times) >= 3
        assert all(b - a >= 0.19 for a, b in zip(times[1:], times[2:])), "a pause before each bot action"
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def _a_bot_run_will_meet_the_persons_door(session, human, bot):
    """The person's Sentient Lockbox at heat 3 behind an unrezzed Blast Door, 10 Funding to rez it; the
    bot's rig of three breakers of two types and 10 Cells. Whatever it draws, the medium Insurgency
    skips building its rig and strikes the heat-3 cell (scp_adapter.py, steps 2 and 4)."""
    game = session.game
    fr, ir = rec(session, human), rec(session, bot)
    fr.update(ap=50, credits=50)
    ir.update(ap=50, credits=50)
    anomaly = give(game, human, F.SENTIENT_LOCKBOX)
    assert scp.play_card(game, human, anomaly.id, target=("new",))[0]
    door = give(game, human, F.BLAST_DOOR)
    assert scp.play_card(game, human, door.id, target=("cell", anomaly.state.scp_cell))[0]
    anomaly.state.scp_advancement = 3
    for cd in (I.INFILTRATOR, I.GHOST, I.GHOST):
        assert scp.play_card(game, bot, give(game, bot, cd).id)[0]
    fr["credits"], ir["credits"] = 10, 10
    return anomaly, door


@pytest.mark.parametrize("answer", ["rez", "decline"])
def test_a_bot_run_that_meets_the_persons_layer_asks_the_person_to_rez_it(answer):
    """Regression (PLAN §3.1, the person decides their rez): the person's stand-in answered it."""
    async def run():
        session, human, bot = await new_session()
        game = session.game
        anomaly, door = _a_bot_run_will_meet_the_persons_door(session, human, bot)
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert (ok, msg) == (True, "Turn ended")
        await settle(session)
        assert not scp_mode.bot_turn(session).done(), "the bot's turn stops at the person's rez"
        assert anomaly.zone == ZoneType.BATTLEFIELD, "before the run ends"
        view = session.get_client_state(human).scp
        assert [e["label"] for e in view["legal"]] == ["Rez Blast Door for 4", "Leave Blast Door unrezzed"]
        assert view["your_turn"] is False
        assert session.get_client_state(bot).scp["legal"] == []
        offer = next(e for e in view["legal"] if e["kind"] == answer)
        assert offer["request"] == {"action_type": "SCP_ACTIVATE", "ability_id": f"{answer}:{door.id}"}
        ok, msg = await session.handle_action(request(player_id=human, **offer["request"]))
        assert (ok, msg) == (True, "Action accepted")
        if answer == "rez":
            assert door.state.scp_rezzed and rec(session, human)["credits"] == 10 - F.BLAST_DOOR.scp_rez == 6
        else:
            assert door.state.scp_facedown and not door.state.scp_rezzed and rec(session, human)["credits"] == 10
        await answer_prompts(session, human, lambda legal: next(e for e in legal if e["kind"] != "rez"))
        assert scp_mode.bot_turn(session).done(), "the bot's turn went on to its end"
        assert scp_mode.A.decision(game) == scp_mode.SCPDecision(human, "main")
        assert session.get_client_state(human).scp["your_turn"] is True
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_bot_run_that_meets_the_persons_rezzed_sentry_asks_the_person_which_breaker_it_trashes():
    """Regression (PLAN §4.11): a sentry that fired inside the legacy Insurgency's run trashed the oldest
    breaker without asking the person's Foundation (``scp.infiltrate``)."""
    async def run():
        session, human, bot = await new_session()
        game = session.game
        fr, ir = rec(session, human), rec(session, bot)
        fr.update(ap=50, credits=50)
        ir.update(ap=50, credits=50)
        anomaly = give(game, human, F.SENTIENT_LOCKBOX)
        assert scp.play_card(game, human, anomaly.id, target=("new",))[0]
        team = give(game, human, F.RESPONSE_TEAM)
        assert scp.play_card(game, human, team.id, target=("cell", anomaly.state.scp_cell))[0]
        team.state.scp_rezzed, team.state.scp_facedown = True, False
        anomaly.state.scp_advancement = 3
        rig = [give(game, bot, cd) for cd in (I.INFILTRATOR, I.GHOST, I.GHOST)]
        for card in rig:
            assert scp.play_card(game, bot, card.id)[0]
        fr["credits"], ir["credits"] = 10, 10
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert (ok, msg) == (True, "Turn ended")
        await settle(session)
        assert not scp_mode.bot_turn(session).done(), "the bot's turn stops at the person's choice"
        legal = session.get_client_state(human).scp["legal"]
        assert [e["id"] for e in legal] == [f"neutralize:{card.id}" for card in rig]
        ok, msg = await session.handle_action(request(player_id=human, **legal[-1]["request"]))
        assert (ok, msg) == (True, "Action accepted")
        assert rig[-1].zone == ZoneType.GRAVEYARD and rig[0].zone == ZoneType.BATTLEFIELD, "the one the person named"
        await answer_prompts(session, human, lambda offers: offers[-1])
        assert scp_mode.bot_turn(session).done()
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_person_over_the_hand_limit_chooses_each_discard(monkeypatch):
    """Regression (scp.play.md break 6, as SCP-4 left it): the stand-in chose the person's discards."""
    # The bot does nothing on its turn, so only the person's discards move cards.
    monkeypatch.setattr(SCPAIAdapter, "act", lambda self, game, player_id, **kwargs: (False, []))

    async def run():
        session, human, bot = await new_session(seed=7)
        game = session.game
        limit = scp.hand_limit(game.state, human)
        deck = scp.deck_ids(game.state, human)
        while len(scp.hand_ids(game.state, human)) < limit + 2:
            scp._relocate(game, game.state.objects[deck.pop()], ZoneType.HAND)
        hand = list(scp.hand_ids(game.state, human))
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert (ok, msg) == (True, "Turn ended")
        assert scp.hand_ids(game.state, human) == hand, "no card leaves the hand unasked"
        assert scp_mode.bot_turn(session) is None, "the bot's turn waits for the discards"
        legal = session.get_client_state(human).scp["legal"]
        assert [e["id"] for e in legal] == [f"discard:{oid}" for oid in hand]
        chosen = [hand[3], hand[0]]
        for k, oid in enumerate(chosen):
            offer = next(e for e in session.get_client_state(human).scp["legal"] if e["id"] == f"discard:{oid}")
            ok, msg = await session.handle_action(request(player_id=human, **offer["request"]))
            assert (ok, msg) == (True, "Action accepted")
            assert game.state.objects[oid].zone == ZoneType.GRAVEYARD
            if k == 0:
                assert scp_mode.bot_turn(session) is None, "the bot's turn starts after the last discard, not before"
        assert scp_mode.bot_turn(session) is not None and game.state.active_player == bot
        await settle(session)
        gone = [o for o in hand if game.state.objects[o].zone == ZoneType.GRAVEYARD]
        assert sorted(gone) == sorted(chosen)
        await session_manager.remove_session(session.id)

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


class _RezAll(SCPAIAdapter):
    """A stand-in that rezzes every layer it can pay for."""

    def __init__(self):
        super().__init__("medium")

    def rez_policy(self, game, runner):
        return lambda frec, layer: frec["credits"] >= scp._rez_cost(layer)


def test_the_bots_turn_is_logged_a_line_per_action_and_per_run_step(monkeypatch):
    from src.engine.types import EventType
    from src.server.modes.base import fits_log_line

    acts = []
    real_act = SCPAIAdapter.act

    def spy(self, game, player_id, **kwargs):
        acted, events = real_act(self, game, player_id, **kwargs)
        acts.append((player_id, acted, [e.type for e in events]))
        return acted, events

    monkeypatch.setattr(SCPAIAdapter, "act", spy)

    async def run():
        session, human, bot = await new_session()
        game, state = session.game, session.game.state
        fr, ir = rec(session, human), rec(session, bot)
        fr.update(ap=50, credits=50)
        ir.update(ap=50, credits=50)
        anomaly = give(game, human, F.SENTIENT_LOCKBOX)
        assert scp.play_card(game, human, anomaly.id)[0]
        # A Blast Door its Infiltrator breaks, then an MTF Response Team none of its breakers can:
        # the sentry fires on a rig of three and trashes one; then the anomaly is freed.
        for cd in (F.BLAST_DOOR, F.RESPONSE_TEAM):
            assert scp.play_card(game, human, give(game, human, cd).id, cell_id=anomaly.state.scp_cell)[0]
        anomaly.state.scp_advancement = 3
        for cd in (I.INFILTRATOR, I.GHOST, I.GHOST):
            assert scp.play_card(game, bot, give(game, bot, cd).id)[0]
        fr["credits"], ir["credits"] = 10, 10
        session.get_client_state(human)  # the person's own turn is logged up to here
        lines_before, events_before = len(session._game_log), len(state.event_log)
        ok, msg = await session.handle_action(request(action_type="SCP_END_TURN", player_id=human))
        assert ok, msg
        await answer_prompts(session, human, rez_all)  # the person rezzes both layers
        session.get_client_state(human)
        bot_turn_no = state.turn_number - 1
        lines = [e for e in session._game_log[lines_before:] if e.turn == bot_turn_no]
        events = state.event_log[events_before:]
        start = next(k for k, e in enumerate(events) if e.type == EventType.TURN_START)
        end = next(k for k, e in enumerate(events) if e.type == EventType.TURN_START and k > start)
        events = events[start:end]

        actions = sum(1 for seat, acted, _ in acts if seat == bot and acted)
        assert actions >= 1
        assert len([e for e in lines if e.player == bot]) >= actions + 1  # its turn line too
        for etype in (EventType.SCP_INFILTRATE, EventType.SCP_LAYER_ENCOUNTER, EventType.SCP_FREE):
            assert len([e for e in lines if e.event_type == etype.name.lower()]) == \
                len([e for e in events if e.type == etype]), etype
        assert [e.text for e in lines if e.event_type == "scp_layer_encounter"][:2] == [
            "Insurgency broke Blast Door", "MTF Response Team trashed Field Infiltrator"]
        discarded = [e.payload["object_id"] for e in events
                     if e.type == EventType.ZONE_CHANGE and e.payload["to_zone_type"] == ZoneType.GRAVEYARD]
        assert anomaly.id in discarded
        for oid in discarded:
            assert len([e for e in lines if oid in e.card_ids]) == 1, state.objects[oid].name

        hidden = {oid for oid, o in state.objects.items()
                  if o.zone in (ZoneType.HAND, ZoneType.LIBRARY)
                  or (o.zone == ZoneType.BATTLEFIELD and getattr(o.state, "scp_facedown", False))}
        for entry in session._game_log[lines_before:]:
            assert fits_log_line(entry.text), entry.text
            assert entry.amount is None or not any(ch.isdigit() for ch in entry.text), entry.text
            named = [cid for cid in entry.card_ids if state.objects[cid].name in entry.text]
            assert not set(named) & hidden, entry.text
            public_names = {state.objects[cid].name for cid in named}
            # A hidden card's name may sit inside a longer public one ("Saboteur" in "Insurgency
            # installed Veteran Saboteur"), so the public names leave the text before the search.
            rest = entry.text
            for name in sorted(public_names, key=len, reverse=True):
                rest = rest.replace(name, "")
            for oid in hidden:
                name = state.objects[oid].name
                assert name not in rest or name in public_names, (entry.text, name)
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action():
    async def run():
        session, human, bot = await new_session(seed=11)  # a match of 48 decisions for the person
        game = session.game
        rng = random.Random(11)
        decisions = 0
        while not game.is_game_over() and decisions < 200:
            view = session.get_client_state(human).scp
            assert session.get_client_state(bot).scp["legal"] == []
            assert scp_mode.SCPModeAdapter().client_fields(session, game.state, None)["scp"]["legal"] == []
            legal = view["legal"]
            # The person decides at every state it is sent: its turn, or a prompt during the bot's.
            prompt = {e["kind"] for e in legal} <= {"rez", "decline", "neutralize"}
            assert legal and (view["your_turn"] or prompt), view["your_turn"]
            decisions += 1
            for entry in legal:
                assert entry["label"] and set(entry) == {"id", "kind", "label", "disabled_reason", "request"}
                action = scp_mode.to_action(game.state, request(player_id=human, **entry["request"]))
                assert action.id == entry["id"], entry
            # A seeded random enabled action, contains and advances weighted up, End Turn last.
            enabled = [e for e in legal if not e["disabled_reason"]]
            weights = [0.5 if e["kind"] == "end_turn" else 20 if e["kind"] == "contain"
                       else 6 if e["kind"] == "advance" else 1 for e in enabled]
            entry = rng.choices(enabled, weights)[0]
            ok, msg = await session.handle_action(request(player_id=human, **entry["request"]))
            assert ok, (entry, msg)
            await settle(session)
        assert decisions >= 30, decisions
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_person_in_seat_one_plays_after_the_bot_foundations_first_turn_and_its_run_asks_the_foundation():
    """A person in seat 1 plays the Insurgency after the bot Foundation's first turn; its run asks the bot
    Foundation for the rez and the person for the break."""
    async def run():
        session = await session_manager.create_session(mode="human_vs_bot", game_mode="scp")
        bot = session.add_player("Bot", is_ai=True)
        human = session.add_player("Person")
        random.seed(3)
        await session.mode_adapter.setup_game(session)
        session.is_started = True
        game = session.game
        assert scp.faction_of(game.state, human) == scp.INSURGENCY
        assert game.state.active_player == human and game.state.turn_number == 2, "the bot's turn 1 ran"

        fr, ir = rec(session, bot), rec(session, human)
        fr.update(ap=50, credits=50)
        anomaly = give(game, bot, F.SENTIENT_LOCKBOX)
        assert scp.play_card(game, bot, anomaly.id, target=("new",))[0]
        door = give(game, bot, F.BLAST_DOOR)
        assert scp.play_card(game, bot, door.id, cell_id=anomaly.state.scp_cell)[0]
        ir.update(ap=50, credits=50)
        assert scp.play_card(game, human, give(game, human, I.INFILTRATOR).id)[0]
        fr["credits"], ir["credits"] = 10, 10
        scp_mode.seat_bots(session)[bot] = _RezAll()
        ok, msg = await session.handle_action(request(
            action_type="SCP_INFILTRATE", player_id=human, scp_target=["cell", str(anomaly.state.scp_cell)]))
        assert (ok, msg) == (True, "Action accepted")
        assert door.state.scp_rezzed and fr["credits"] == 10 - F.BLAST_DOOR.scp_rez, "the Foundation's bot rezzed"
        assert scp_mode.A.decision(game) == scp_mode.SCPDecision(human, scp.BREAK), "the person decides the break"
        ok, msg = await session.handle_action(request(
            action_type="SCP_ACTIVATE", player_id=human, ability_id=f"break:{door.id}"))
        assert (ok, msg) == (True, "Action accepted")
        assert ir["credits"] == 8 and anomaly.zone == ZoneType.GRAVEYARD, "the person broke it and freed"
        assert scp_mode.A.decision(game) == scp_mode.SCPDecision(human, "main")
        session.get_client_state(human)
        texts = [e.text for e in session._game_log]
        assert texts[-4:-1] == [f"Insurgency ran cell {anomaly.state.scp_cell}", "Insurgency broke Blast Door",
                                f"Insurgency freed {anomaly.name}: Value {anomaly.card_def.scp_value}"]
        await session_manager.remove_session(session.id)

    asyncio.run(run())

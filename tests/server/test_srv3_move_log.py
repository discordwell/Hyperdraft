"""A taken move's log lines are in every state pushed after the engine answers.

In a mode whose engine reports its answer (``human_action_result``), the
server wrote a person's move lines only when the request that sent the move
woke up, after the game loop had already pushed its next state. When the
move ended the game no push came after, so the last state a person saw
lacked the move that ended it ("Human ended the turn."), and so did a state
built when the loop ended (the recorder's end snapshot). Each case here
plays a real match made by the match route, makes a position where the
person's next move ends the game, and reads the move's lines without naming
them as text: from the ``log`` the mode hands to ``submit_human_action``, or,
in a game whose lines are written from the engine's events (Pokemon, Finance
and Depths), from the lines the server's log gained after the move.
"""

from __future__ import annotations

import asyncio
from types import SimpleNamespace

import pytest

from src.server.models import PlayerActionRequest
from src.server.modes.base import ModeAdapter, log_entry, pipeline_log_line
from tests.server import test_mode_loop
from tests.server.test_mode_loop import ENDINGS, new_match, wait_for_human_turn

LOOP_END_S = 10.0


async def _depths_ending(session, human, bot):
    session.game.state.zones[f"library_{bot}"].objects.clear()
    return PlayerActionRequest(action_type="DEPTHS_END_TURN", player_id=human)


_ENDINGS = {**ENDINGS, "depths": _depths_ending}

# Minecraft, Finance, Pokemon and Depths report their answer; Yu-Gi-Oh!'s turn
# manager does not, so its lines go in at the submit (a guard case).
MODES = ("minecraft", "finance", "pokemon", "depths", "yugioh")
# These write a move's lines from the engine's events (PKM-6, FIN-8, DEP-9), so
# the move passes no log of its own.
FROM_EVENTS = ("finance", "pokemon", "depths")


def _times(entries: list[dict], line: dict) -> int:
    return sum(1 for entry in entries if entry == line)


def _keep_logs(monkeypatch, adapter) -> list[tuple[str, list]]:
    """Record the ``log`` each move hands to ``submit_human_action``.

    The adapter is the mode's one shared instance, so the spy goes in its
    ``__dict__`` with ``setitem``, whose undo deletes the key. ``setattr``'s
    undo would leave the original bound method there, hiding any spy a later
    test puts on the class."""
    original = adapter.submit_human_action
    passed: list[tuple[str, list]] = []

    async def keep(session, request, action_dict, log=()):
        passed.append((request.action_type, list(log)))
        return await original(session, request, action_dict, log)

    monkeypatch.setitem(vars(adapter), "submit_human_action", keep)
    return passed


async def _end_the_game(session, human, bot, mode, socket: bool):
    """Play to the person's turn, send the move that ends the game, and return
    the request, the states pushed to the person, the state built as the loop
    ends, the state built after the move's answer, and the lines the server's
    log gained from the move on."""
    pushed: list[dict] = []
    if socket:
        async def on_state_change(pid, dump):
            if pid == human:
                pushed.append(dump)

        session.on_state_change = on_state_change

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    answer_task = None
    try:
        await wait_for_human_turn(session, human, loop_task)
        request = await _ENDINGS[mode](session, human, bot)
        session.get_client_state(human)  # writes the lines of the events so far
        logged_before = len(session._game_log)
        answer_task = asyncio.ensure_future(session.handle_action(request))
        await asyncio.wait_for(loop_task, timeout=LOOP_END_S)
        at_loop_end = session.get_client_state(human).model_dump()
        answer = await answer_task
        after = session.get_client_state(human).model_dump()
    finally:
        for task in (loop_task, answer_task):
            if task is not None and not task.done():
                task.cancel()
    assert session.game.is_game_over(), "the set-up position did not end the game"
    assert answer[0], answer
    return request, pushed, at_loop_end, after, list(session._game_log[logged_before:])


@pytest.mark.parametrize("socket", [True, False], ids=["socket", "no_socket"])
@pytest.mark.parametrize("mode", MODES)
def test_the_move_that_ends_the_game_is_in_the_last_state(mode, socket, monkeypatch):
    monkeypatch.setitem(test_mode_loop._OFF_TURN_ANSWER, "depths", "DEPTHS_DETECT")

    async def run():
        session, human, bot = await new_match(mode)
        passed = _keep_logs(monkeypatch, session.mode_adapter)
        request, pushed, at_loop_end, after, gained = await _end_the_game(session, human, bot, mode, socket)
        action_type, lines = passed[-1]
        assert action_type == request.action_type
        if mode in FROM_EVENTS:
            assert lines == [], f"{mode}'s {action_type} passed a log line beside its events"
            lines = gained
            assert lines, f"{mode}'s {action_type} wrote no line from its events"
        else:
            assert lines, f"{mode}'s {action_type} passed no log line"
        for line in (entry.model_dump() for entry in lines):
            if socket:
                assert _times(pushed[-1]["game_log"], line) == 1, f"last push: {line['text']!r}"
            assert _times(at_loop_end["game_log"], line) == 1, f"state at the loop's end: {line['text']!r}"
            assert _times(after["game_log"], line) == 1, f"state after the answer: {line['text']!r}"

    asyncio.run(run())


@pytest.mark.parametrize("mode", MODES)
def test_keeping_the_logs_leaves_the_shared_adapter_as_it_was(mode):
    """Each mode's adapter is one shared instance. Once the spy is undone, a
    spy put on its class is the one a move calls (the Depths X test and the
    Finance ability test put theirs there)."""
    from src.server.modes import get_server_mode_adapter

    adapter = get_server_mode_adapter(mode)
    with pytest.MonkeyPatch.context() as patch:
        _keep_logs(patch, adapter)
        assert "submit_human_action" in vars(adapter)
    assert "submit_human_action" not in vars(adapter)


# --- A stub game no other unit changes -------------------------------------


class _StubTurnManager:
    """A turn manager that reports: its one turn asks the person for a move,
    takes it, and the game is over."""

    turn_number = 1

    def __init__(self):
        self.human_action_result = None
        self.human_action_handler = None
        self.over = False

    async def run_turn(self):
        await self.human_action_handler("person", None)
        self.human_action_result = (True, "Won")
        self.over = True


class _StubSession:
    """What the shared game loop, prompt and submit read of a session."""

    def __init__(self):
        self.game = SimpleNamespace(turn_manager=_StubTurnManager())
        self.game.is_game_over = lambda: self.game.turn_manager.over
        self.game.get_active_player = lambda: "person"
        self.player_ids = ["person", "bot"]
        self.player_names = {"person": "Person", "bot": "Bot"}
        self.is_finished = False
        self.record_actions_for_replay = False
        self.on_state_change = None
        self._game_log = []
        self._pending_action_future = None
        self._pending_player_id = None
        self._action_processed_event = None
        self._consecutive_timeouts = 0

    def finish_match(self):
        self.is_finished = True
        if self._action_processed_event:
            self._action_processed_event.set()

    def _record_frame(self, action):
        return None

    def get_client_state(self, player_id):
        log = [entry.model_dump() for entry in self._game_log[-50:]]
        return SimpleNamespace(model_dump=lambda: {"game_log": log})


class _StubMode(ModeAdapter):
    """A mode that passes one line for the move."""

    async def handle_action(self, session, request):
        line = log_entry(session, "Person won.", "win", request.player_id)
        return await self.submit_human_action(session, request, {"action_type": "WIN"}, [line])


@pytest.mark.parametrize("socket", [True, False], ids=["socket", "no_socket"])
def test_a_reporting_engines_game_ending_move_is_in_the_last_state(socket):
    async def run():
        session, mode = _StubSession(), _StubMode()
        session.game.turn_manager.human_action_handler = (
            lambda pid, game_state: mode.get_human_action(session, pid, game_state)
        )
        pushed: list[dict] = []
        if socket:
            async def on_state_change(pid, dump):
                if pid == "person":
                    pushed.append(dump)

            session.on_state_change = on_state_change
        loop_task = asyncio.ensure_future(mode.run_game_loop(session))
        while session._pending_action_future is None:
            await asyncio.sleep(0)
        request = PlayerActionRequest(action_type="PASS", player_id="person")
        answer_task = asyncio.ensure_future(mode.handle_action(session, request))
        await asyncio.wait_for(loop_task, timeout=LOOP_END_S)
        at_loop_end = session.get_client_state("person").model_dump()
        assert await answer_task == (True, "Won")
        after = session.get_client_state("person").model_dump()
        line = session._game_log[-1].model_dump()
        assert line["text"] == "Person won."
        if socket:
            assert _times(pushed[-1]["game_log"], line) == 1
        assert _times(at_loop_end["game_log"], line) == 1
        assert _times(after["game_log"], line) == 1

    asyncio.run(run())


# --- The move route's answer -------------------------------------------------


def test_the_move_route_answers_in_the_engines_words():
    """``POST /api/match/{id}/action`` answered "Action processed" for every
    taken move; it answers what the engine said."""
    from src.server.routes.match import submit_action

    async def run():
        session, human, bot = await new_match("minecraft")

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, human, loop_task)
            request = await ENDINGS["minecraft"](session, human, bot)
            response = await submit_action(session.id, request)
        finally:
            if not loop_task.done():
                loop_task.cancel()
        assert (response.success, response.message) == (True, "Turn ended")
        assert response.new_state is not None and response.new_state.is_game_over

    asyncio.run(run())


# --- A line's number, once -------------------------------------------------------


def test_a_damage_or_life_line_has_its_number_once():
    """``pipeline_log_line`` put a damage or life line's number in its text
    and in ``amount``, and the client's log draws both, so Hearthstone's log
    showed each number twice. The number is in the text only."""
    from src.engine.types import Event, EventStatus, EventType

    async def run():
        session, human, bot = await new_match("hearthstone")
        damage = Event(type=EventType.DAMAGE, payload={"target": bot, "amount": 3}, status=EventStatus.RESOLVED)
        life = Event(type=EventType.LIFE_CHANGE, payload={"player": human, "amount": 4},
                     status=EventStatus.RESOLVED)
        return [pipeline_log_line(session, event) for event in (damage, life)]

    lines = asyncio.run(run())
    assert [(line.text, line.icon, line.amount) for line in lines] == [
        ("AI Opponent took 3 damage.", "damage", None),
        ("Human gained 4 life.", "heal", None),
    ]

"""The client state of one seeded game per mode, compared with its recording.

``tests/server/snapshot_recorder.py`` replays each game in a fresh interpreter
and records ``GameSession.get_client_state`` for both seats at every decision
point, plus hand-built states for branches no game reaches. The fixtures were
recorded before the per-game state code moved from ``session.py`` into the
server modes (SRV-1), so this test is the proof that the client sees the same
thing.

A failure names the first snapshot and field that differ. When a change to what
the client sees, or to how a game plays, is deliberate, re-record that mode::

    python3 -m tests.server.snapshot_recorder <mode> --write
"""

import asyncio
import enum
import json
import os
import subprocess
import sys
from types import SimpleNamespace

import pytest

from tests.server import snapshot_recorder as recorder


@pytest.mark.parametrize("mode", recorder.MODES)
def test_client_state_matches_recording(mode):
    expected = recorder.load_fixture(mode)
    actual = recorder.record(mode, expected["seed"])

    # A recording that reached game over keeps its end screen; checked before
    # the fixture, so a change that inserts decision points shows here first.
    if mode in recorder.ENDS:
        assert any(s["kind"] == "end" for s in actual), (
            f"{mode}: no end snapshot within the cap of {recorder.max_points(mode)} decision points; "
            f"raise its entry in snapshot_recorder.POINT_CAPS"
        )
    shown = {(s["state"].get("pending_choice") or {}).get("choice_type") for s in actual if s["viewer"] == "human"}
    for choice_type in recorder.SHOWN_CHOICES.get(mode, ()):
        assert choice_type in shown, f"{mode}: the person is never shown a {choice_type!r} choice"
    assert expected["max_points"] == recorder.max_points(mode)
    assert expected["difficulty"] == recorder.DIFFICULTY
    for want, got in zip(expected["snapshots"], actual):
        difference = recorder.first_difference(want, got)
        assert difference is None, (
            f"{mode}: snapshot {want['point']} ({want['kind']}, {want['viewer']} viewer) "
            f"differs at {difference}"
        )
    assert len(actual) == len(expected["snapshots"]), (
        f"{mode}: {len(actual)} snapshots recorded, {len(expected['snapshots'])} expected"
    )


# The recorder's own entry point with 6 uuid4 draws from outside ``src`` between
# seeding the ids and the game: what ``opentelemetry`` draws when a newer
# ``fastapi`` imports it, which moved four recorded games on the Linux suite box.
_PACKAGE_DRAWS_IDS = """
import sys, uuid
from tests.server import snapshot_recorder as recorder
seeded = recorder.seed_ids
def seed_then_draw(seed):
    seeded(seed)
    for _ in range(6):
        uuid.uuid4()
recorder.seed_ids = seed_then_draw
sys.exit(recorder.main(sys.argv[1:]))
"""


def test_a_package_that_draws_ids_does_not_move_the_recorded_game(tmp_path):
    """Clankers deals by a hash of each seat's id, so a shifted id stream changes its first hand."""
    plain = recorder.record("clankers")
    out = tmp_path / "clankers.json"
    run = subprocess.run(
        [sys.executable, "-c", _PACKAGE_DRAWS_IDS, "clankers", "--out", str(out)],
        cwd=str(recorder.REPO_ROOT), capture_output=True, text=True, timeout=900,
        env=dict(os.environ, PYTHONHASHSEED="0", PYTHONPATH=str(recorder.REPO_ROOT)),
    )
    assert run.returncode == 0, run.stderr[-4000:]
    drawn = json.loads(out.read_text())["snapshots"]

    assert recorder.first_difference(plain, drawn) is None


def test_renumber_follows_the_id_rule():
    """PLAN section 2.1: first appearance numbers an id, in strings and keys;
    an id first met in a set is #?; a set becomes a sorted list."""
    from src.ai.core.fork import renumber

    value = {
        "p1-aaaa": {"text": "p1-aaaa plays obj-bbbb", "seen": {"obj-cccc", "p1-aaaa"}},
        "later": ["obj-cccc", ("hand_p1-aaaa", "obj-bbbbb")],
    }
    known = ["p1-aaaa", "obj-bbbb", "obj-cccc", "obj-bbbbb"]

    assert renumber(value, known) == {
        "#1": {"text": "#1 plays #2", "seen": ["#1", "#?"]},
        "later": ["#3", ["hand_#1", "#4"]],
    }


def test_renumber_returns_a_leaf_that_is_not_json_unchanged():
    """The event log's payloads hold enum members; the caller writes them as text."""
    from src.ai.core.fork import renumber

    class Band(enum.Enum):
        MID = "mid"

    assert renumber({"band": Band.MID, "who": "p1-aaaa"}, ["p1-aaaa"]) == {"band": Band.MID, "who": "#1"}


def test_renumber_sorts_a_mixed_set_by_type_name_first():
    """The recordings were made with sets sorted by (type name, JSON), so a number sorts before a string."""
    from src.ai.core.fork import renumber

    assert renumber({"zeta", 10}, []) == [10, "zeta"]
    assert renumber({"obj-cccc", 3}, ["obj-cccc"]) == [3, "#?"]


def _mulligan_session(human: str, future):
    """A session the recorder reads: no choice or action pending, a Minecraft mulligan offer to ``human``."""
    game = SimpleNamespace(
        get_active_player=lambda: human,
        state=SimpleNamespace(game_mode="minecraft", zones={}),
        turn_manager=SimpleNamespace(turn_number=1),
    )
    return SimpleNamespace(
        game=game,
        _pending_choice_future=None,
        _pending_action_future=None,
        _pending_mulligan_futures={human: future},
    )


def test_recorder_keeps_a_pending_minecraft_mulligan():
    human = "p-human"
    loop = asyncio.new_event_loop()
    try:
        future = loop.create_future()
        session = _mulligan_session(human, future)

        assert recorder._waiting_on(session, human) == "mulligan"
        move = recorder._mc_move(session, human, {}, recorder._Tried())
        assert (move.action_type, move.player_id, move.keep) == ("MC_MULLIGAN_DECISION", human, True)

        future.set_result(True)
        assert recorder._waiting_on(session, human) is None
        assert recorder._mc_move(session, human, {}, recorder._Tried()).action_type == "MC_END_TURN"
    finally:
        loop.close()

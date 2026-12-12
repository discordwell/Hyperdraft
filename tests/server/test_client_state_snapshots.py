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

import pytest

from tests.server import snapshot_recorder as recorder


@pytest.mark.parametrize("mode", recorder.MODES)
def test_client_state_matches_recording(mode):
    expected = recorder.load_fixture(mode)
    assert expected["max_points"] == recorder.MAX_POINTS
    assert expected["difficulty"] == recorder.DIFFICULTY

    actual = recorder.record(mode, expected["seed"])

    for want, got in zip(expected["snapshots"], actual):
        difference = recorder.first_difference(want, got)
        assert difference is None, (
            f"{mode}: snapshot {want['point']} ({want['kind']}, {want['viewer']} viewer) "
            f"differs at {difference}"
        )
    assert len(actual) == len(expected["snapshots"]), (
        f"{mode}: {len(actual)} snapshots recorded, {len(expected['snapshots'])} expected"
    )


def test_renumber_follows_the_id_rule():
    """PLAN section 2.1: first appearance numbers an id, in strings and keys;
    an id first met in a set is #?; a set becomes a sorted list."""
    value = {
        "p1-aaaa": {"text": "p1-aaaa plays obj-bbbb", "seen": {"obj-cccc", "p1-aaaa"}},
        "later": ["obj-cccc", ("hand_p1-aaaa", "obj-bbbbb")],
    }
    known = ["p1-aaaa", "obj-bbbb", "obj-cccc", "obj-bbbbb"]

    assert recorder.renumber(value, known) == {
        "#1": {"text": "#1 plays #2", "seen": ["#1", "#?"]},
        "later": ["#3", ["hand_#1", "#4"]],
    }

"""One seeded medium-against-medium Depths game plays the same as when the
fixture was recorded.

The game is wired the way the server wires a bot seat
(``src/server/modes/depths_mode.py``): ``Game(mode="depths")`` and its own
``DepthsTurnManager``, one raw ``DepthsAIAdapter("medium")`` per seat, then
``run_turn()`` until the game ends or ``MAX_TURNS``. The record is every
event of ``state.event_log`` as its type and payload, plus the turn count and
the winner.

Comparing two runs (PLAN section 2.1): each side runs in its own interpreter
with ``PYTHONHASHSEED=0``, ``random.seed(SEED)``, ``state.rng_seed = SEED``
and ``uuid.uuid4`` drawing from the client-state recorder's seeded streams
(``tests.server.snapshot_recorder.seed_ids``): the game's own code (``src``)
draws from one, every other caller from another, so a package that draws ids
cannot move the game's ids, and play that orders by id is the same each run
on every machine. Ids are then renumbered by ``src.ai.core.fork.renumber``.

The fixture was recorded at the wave-1 base (7fdc571e6). Re-record it only
after a deliberate change to how a medium game plays::

    PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --write

This module imports nothing from ``src`` at import time: ``uuid.uuid4`` must
be replaced before the engine binds it.
"""

from __future__ import annotations

import gzip
import importlib.util
import json
import os
import random
import subprocess
import sys
from pathlib import Path
from typing import Any

from tests.server.snapshot_recorder import seed_ids

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "depths" / "medium_game_event_log.json.gz"
SEED = 20261212
MAX_TURNS = 80
DECKS = ("SUBS_wolfpack", "SUBS_silent_hunter")


def _jsonable(value: Any) -> Any:
    """Plain JSON values; an enum member is written ``Class.MEMBER``."""
    if isinstance(value, dict):
        return {str(k): _jsonable(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_jsonable(v) for v in value]
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    return str(value)


# ---------------------------------------------------------------------------
# Recording (runs in the child interpreter)
# ---------------------------------------------------------------------------

def record(seed: int = SEED) -> dict:
    seed_ids(seed)
    random.seed(seed)

    import asyncio

    from src.ai.depths_adapter import DepthsAIAdapter
    from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
    from src.engine.game import Game

    known: dict[str, None] = {}

    def collect(state) -> None:
        for collection in (state.players, state.objects, state.interceptors):
            for key in collection:
                known[str(key)] = None

    async def play() -> dict:
        game = Game(mode="depths")
        seats = [game.add_player("Alice"), game.add_player("Bob")]
        game.state.rng_seed = seed
        tm = game.turn_manager
        for player in seats:
            tm.set_ai_handler(DepthsAIAdapter(difficulty="medium"), player.id)
            tm.set_ai_player(player.id)
        await tm.setup_game(
            game,
            SUBS_STARTER_DECKS[DECKS[0]](),
            SUBS_STARTER_DECKS[DECKS[1]](),
            make_subs_flagship("Alice Flagship"),
            make_subs_flagship("Bob Flagship"),
        )
        collect(game.state)
        turns = 0
        while turns < MAX_TURNS and not game.is_game_over():
            await tm.run_turn()
            turns += 1
            collect(game.state)
        events = [
            {"type": getattr(ev.type, "name", str(ev.type)), "payload": ev.payload}
            for ev in game.state.event_log
        ]
        return {
            "events": events,
            "turns": turns,
            "game_over": game.is_game_over(),
            "winner": game.get_winner() if game.is_game_over() else None,
        }

    raw = asyncio.run(play())
    from src.ai.core.fork import renumber

    return _jsonable(renumber(raw, known))


def _code_root() -> str:
    """The folder this interpreter imports ``src`` from, so the child runs the same code."""
    spec = importlib.util.find_spec("src")
    if spec is None or not spec.submodule_search_locations:
        return str(Path(__file__).resolve().parents[1])
    return str(Path(list(spec.submodule_search_locations)[0]).parent)


def record_in_child(out: Path, program: list[str] | None = None) -> dict:
    """Record in a fresh interpreter: this file run as a script, or ``program``."""
    env = dict(os.environ, PYTHONHASHSEED="0", PYTHONPATH=_code_root())
    subprocess.run(
        [sys.executable, *(program or [str(Path(__file__).resolve())]), "--out", str(out)],
        env=env, check=True, stdout=subprocess.DEVNULL, timeout=600,
    )
    return _load(out)


def _load(path: Path) -> dict:
    with gzip.open(path, "rt", encoding="utf-8") as fh:
        return json.load(fh)


def _dump(data: dict, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as fh, gzip.GzipFile(filename="", mode="wb", fileobj=fh, mtime=0) as raw:
        raw.write(json.dumps(data, indent=1).encode("utf-8"))


# ---------------------------------------------------------------------------
# The test
# ---------------------------------------------------------------------------

def test_seeded_medium_game_event_log_matches_base_fixture(tmp_path):
    expected = _load(FIXTURE)
    actual = record_in_child(tmp_path / "medium_game_event_log.json.gz")

    for index, (want, got) in enumerate(zip(expected["events"], actual["events"])):
        assert got == want, f"event {index} differs:\n  base: {want}\n  head: {got}"
    assert len(actual["events"]) == len(expected["events"]), (
        f"base logged {len(expected['events'])} events, head {len(actual['events'])}"
    )
    assert {k: v for k, v in actual.items() if k != "events"} == \
        {k: v for k, v in expected.items() if k != "events"}


# This file's own recording with 6 uuid4 draws from outside ``src`` between
# seeding the ids and the game: what ``opentelemetry`` draws when a newer
# ``fastapi`` is imported, which moved four client-state recordings (T4).
_PACKAGE_DRAWS_IDS = """
import sys, uuid
from pathlib import Path
import tests.test_depths_event_log_unchanged as log
seeded = log.seed_ids
def seed_then_draw(seed):
    seeded(seed)
    for _ in range(6):
        uuid.uuid4()
log.seed_ids = seed_then_draw
log._dump(log.record(), Path(sys.argv[2]))
"""


def test_a_package_that_draws_ids_does_not_move_the_recorded_game(tmp_path):
    plain = record_in_child(tmp_path / "plain.json.gz")
    drawn = record_in_child(tmp_path / "drawn.json.gz", ["-c", _PACKAGE_DRAWS_IDS])
    assert drawn == plain


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--out"]:
        _dump(record(), Path(args[1]))
    elif args[:1] == ["--write"]:
        record_in_child(FIXTURE)
    else:
        raise SystemExit("usage: --out <file> | --write")

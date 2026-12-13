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
and ``uuid.uuid4`` drawing from a seeded RNG, so play that orders by id is the
same each run. Ids are then renumbered by ``renumber`` below.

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
import re
import subprocess
import sys
import uuid
from pathlib import Path
from typing import Any, Optional

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "depths" / "medium_game_event_log.json.gz"
SEED = 20261212
MAX_TURNS = 80
DECKS = ("SUBS_wolfpack", "SUBS_silent_hunter")


# ---------------------------------------------------------------------------
# The renumbering rule (PLAN section 2.1; the same contract SRV-1 and CORE-1
# write, merged by T2)
# ---------------------------------------------------------------------------

def seed_ids(seed: int) -> None:
    """Make ``uuid.uuid4`` draw from a seeded RNG. Run before importing ``src``."""
    rng = random.Random(f"uuid4:{seed}")

    def _uuid4() -> uuid.UUID:
        return uuid.UUID(int=rng.getrandbits(128), version=4)

    uuid.uuid4 = _uuid4  # type: ignore[assignment]


def _literal_pattern(words) -> Optional[re.Pattern]:
    """One regex matching any of ``words``, longest first, built as a trie."""
    trie: dict = {}
    for word in words:
        node = trie
        for char in word:
            node = node.setdefault(char, {})
        node[""] = {}

    def build(node: dict) -> str:
        branches = [re.escape(char) + build(child) for char, child in sorted(node.items()) if char]
        if not branches:
            return ""
        body = branches[0] if len(branches) == 1 else "(?:" + "|".join(branches) + ")"
        return f"(?:{body})?" if "" in node else body

    return re.compile(build(trie)) if trie else None


def _set_sort_key(value: Any) -> tuple[str, str]:
    return (type(value).__name__, json.dumps(value, sort_keys=True, default=str))


def renumber(value: Any, known_ids) -> Any:
    """Return ``value`` with every known id replaced by ``#<n>``.

    The walk is depth-first: lists and tuples in order, dicts in insertion
    order, each key before its value. Every occurrence of a known id inside
    any string (dict keys and log text included) becomes ``#<n>``, ``n``
    counting ids in order of first appearance. An id first met inside a set
    becomes ``#?``, and a set is written as a sorted list.
    """
    pattern = _literal_pattern({i for i in known_ids if i})
    numbers: dict[str, int] = {}

    def sub(text: str, in_set: bool) -> str:
        if pattern is None:
            return text

        def repl(match: re.Match) -> str:
            found = match.group(0)
            if found in numbers:
                return f"#{numbers[found]}"
            if in_set:
                return "#?"
            numbers[found] = len(numbers) + 1
            return f"#{numbers[found]}"

        return pattern.sub(repl, text)

    def walk(node: Any, in_set: bool) -> Any:
        if isinstance(node, str):
            return sub(node, in_set)
        if isinstance(node, dict):
            out = {}
            for key, item in node.items():
                new_key = walk(key, in_set)
                out[new_key] = walk(item, in_set)
            return out
        if isinstance(node, (list, tuple)):
            return [walk(item, in_set) for item in node]
        if isinstance(node, (set, frozenset)):
            return sorted((walk(item, True) for item in node), key=_set_sort_key)
        return node

    return walk(value, False)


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
    return _jsonable(renumber(raw, known))


def _code_root() -> str:
    """The folder this interpreter imports ``src`` from, so the child runs the same code."""
    spec = importlib.util.find_spec("src")
    if spec is None or not spec.submodule_search_locations:
        return str(Path(__file__).resolve().parents[1])
    return str(Path(list(spec.submodule_search_locations)[0]).parent)


def record_in_child(out: Path) -> dict:
    env = dict(os.environ, PYTHONHASHSEED="0", PYTHONPATH=_code_root())
    subprocess.run(
        [sys.executable, str(Path(__file__).resolve()), "--out", str(out)],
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


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--out"]:
        _dump(record(), Path(args[1]))
    elif args[:1] == ["--write"]:
        record_in_child(FIXTURE)
    else:
        raise SystemExit("usage: --out <file> | --write")

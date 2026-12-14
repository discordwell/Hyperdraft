"""``renumber`` builds its id pattern once per id set (PLAN §4.12 item 3), and what it returns is unchanged."""
from __future__ import annotations

import enum
import importlib
import random
import re
from typing import Any, Iterable

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import game_ids, renumber, state_digest
from src.ai.scp import registry as R
from src.ai.scp.port import PORT
from src.engine import scp_actions as A

# The module, not the function ``src.ai.core`` exports under the same name.
F = importlib.import_module("src.ai.core.fork")


def clear_cache() -> None:
    """Empty the pattern cache (the base, ce560a848, has none: the tests run there too)."""
    cached = getattr(F, "_pattern_for", None)
    if cached is not None:
        cached.cache_clear()


def renumber_at_base(value: Any, ids: Iterable[str]) -> Any:
    """``renumber`` as it was before the cache (ce560a848), kept to compare against."""
    pattern = F._literal_pattern({i for i in ids if i})
    numbers: dict[str, int] = {}

    def number(match: re.Match[str], in_set: bool) -> str:
        ident = match.group(0)
        n = numbers.get(ident)
        if n is None:
            if in_set:
                return "#?"
            n = numbers[ident] = len(numbers) + 1
        return f"#{n}"

    def walk(v: Any, in_set: bool) -> Any:
        if isinstance(v, str):
            return pattern.sub(lambda m: number(m, in_set), v) if pattern else v
        if isinstance(v, dict):
            out = {}
            for key, item in v.items():
                key = walk(key, in_set)
                out[key] = walk(item, in_set)
            return out
        if isinstance(v, (list, tuple)):
            return [walk(item, in_set) for item in v]
        if isinstance(v, (set, frozenset)):
            return sorted((walk(item, True) for item in v), key=F._set_order)
        return v

    return walk(value, False)


class Band(enum.Enum):
    MID = "mid"


def scp_event_log() -> tuple[list, set[str]]:
    """A seeded SCP game played 12 half-turns by random-legal bots: its event log as plain pairs, and its ids."""
    game = R.build_match(5, "SCP_dr_light", "SCP_black_lodge_cell", "x", "y").game
    A.start(game)
    bots = {pid: RandomLegal(pid, random.Random(k)) for k, pid in enumerate(game.state.players)}
    while (d := PORT.decision(game)) is not None and game.state.turn_number <= 12:
        assert PORT.apply(game, bots[d.seat].decide(game, d, PORT)).ok
    return [[e.type.name, R._plain(e.payload)] for e in game.state.event_log], game_ids(game)


# The cases of tests/server/test_client_state_snapshots.py's renumber tests, and an SCP game's event log.
CASES = [
    ({"p1-aaaa": {"text": "p1-aaaa plays obj-bbbb", "seen": {"obj-cccc", "p1-aaaa"}},
      "later": ["obj-cccc", ("hand_p1-aaaa", "obj-bbbbb")]},
     ["p1-aaaa", "obj-bbbb", "obj-cccc", "obj-bbbbb"]),
    ({"band": Band.MID, "who": "p1-aaaa"}, ["p1-aaaa"]),
    ({"zeta", 10}, []),
    ({"obj-cccc", 3}, ["obj-cccc"]),
    (scp_event_log()),
]


def test_two_digests_of_one_game_build_the_id_pattern_once(table, monkeypatch):
    """The regression test: at ce560a848 every ``state_digest`` rebuilt the pattern (2 builds here)."""
    clear_cache()
    built = []
    real = F._literal_pattern

    def spy(words):
        built.append(len(words))
        return real(words)

    monkeypatch.setattr(F, "_literal_pattern", spy)
    first = state_digest(table.game)
    second = state_digest(table.game)

    assert first == second
    assert len(built) == 1, built


def test_the_output_is_the_bases_with_a_cold_cache_a_warm_one_and_after_another_set():
    for value, ids in CASES:
        expected = renumber_at_base(value, ids)
        clear_cache()
        cold = renumber(value, ids)
        warm = renumber(value, ids)
        renumber(["other-1 other-22"], ["other-1", "other-22"])
        after = renumber(value, ids)
        assert cold == warm == after == expected


def test_an_id_added_between_two_calls_is_renumbered():
    clear_cache()
    ids = ["p1-aaaa", "obj-bbbb"]
    assert renumber("p1-aaaa obj-bbbb obj-new1", ids) == "#1 #2 obj-new1"
    assert renumber("p1-aaaa obj-bbbb obj-new1", ids + ["obj-new1"]) == "#1 #2 #3"

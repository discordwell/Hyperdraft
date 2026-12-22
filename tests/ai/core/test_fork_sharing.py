"""The fork shares card code and copies everything a closure holds of one game (CORE-4).

A function whose globals are its own module's dict forks as a reference to its code and that dict, and loads as
a new function whose cells, defaults, keyword defaults and ``__dict__`` are copies. These tests hold what that
must keep: a game forked and stepped plays on exactly as one never forked, a function's attributes come
through, a blob loads only in the process that dumped it, and a function outside any module's dict still forks
by value, as cloudpickle forks it.
"""
from __future__ import annotations

import importlib
import os
import pickle
import random
import subprocess
import sys
import types
from pathlib import Path
from typing import Any, Callable, NamedTuple

import pytest

from src.ai.core.fork import _dumps, closure_census, fork, state_digest

F = importlib.import_module("src.ai.core.fork")
REPO = Path(__file__).resolve().parents[3]
TURNS = 20
FORK_EVERY = 5


class RulesPath(NamedTuple):
    """One game on the shared engine, driven through its own decision, legal-list and apply functions."""

    new: Callable[[], Any]
    decision: Callable[[Any], Any]
    enabled: Callable[[Any, Any], list[Any]]
    apply: Callable[[Any, Any], bool]
    facts: Callable[[Any], dict[str, Any]]


def finance() -> RulesPath:
    from src.ai.finance import registry as R
    from src.engine import finance_actions as A

    def new():
        bot = R.BOTS["random"]
        return R.build_match(8, "FINA_derivatives", "FINA_dark_arbitrage", bot(8, ""), bot(9, "")).game

    return RulesPath(new, A.decision, lambda g, d: [a for a in A.legal_actions(g, d.seat) if a.disabled_reason is None],
                     lambda g, a: A.apply(g, a).ok, A.state_facts)


def depths() -> RulesPath:
    from src.engine import depths_actions as A
    from tests.test_depths_actions import new_game

    return RulesPath(lambda: new_game(8, "SUBS_wolfpack", "SUBS_carrier"), A.decision,
                     lambda g, d: [a for a in A.legal_actions(g, d.seat) if a.disabled_reason is None],
                     lambda g, a: A.apply(g, a)[0], A.state_facts)


def scp() -> RulesPath:
    from src.engine import scp_actions as A
    from tests.test_scp_actions import new_game

    def new():
        g = new_game("SCP_sentry_aggro", "SCP_discordwell_gambit", seed=8, rng_seed=8, rng=False)[0]
        A.start(g)
        return g

    return RulesPath(new, A.decision, lambda g, d: [a for a in A.legal_actions(g, d.seat) if not a.disabled_reason],
                     lambda g, a: A.apply(g, a)[0], A.state_facts)


def mtg() -> RulesPath:
    from src.ai.mtg.port import PORT
    from src.ai.mtg.registry import deal

    def new():
        g = deal(8, "mono_red_netdeck", "golgari_midrange_netdeck")
        PORT.start(g)
        return g

    return RulesPath(new, PORT.decision, lambda g, d: [a for a in PORT.legal(g, d) if a.disabled_reason is None],
                     lambda g, a: PORT.apply(g, a).ok, PORT.facts)


def play(path: RulesPath, game: Any, rng: random.Random, until_turn: int, forks: bool) -> int:
    """Random-legal play to the end or ``until_turn``; with ``forks``, every fifth decision forks the game and
    plays the fork on two turns first. The global random is kept as it was around each fork's play: what this
    test looks for is module state reached through a closure's shared globals."""
    decisions = 0
    while (d := path.decision(game)) is not None and game.state.turn_number <= until_turn:
        if forks and decisions % FORK_EVERY == 0:
            saved = random.getstate()
            copy = fork(game)
            play(path, copy, random.Random(decisions), copy.state.turn_number + 1, forks=False)
            random.setstate(saved)
        assert path.apply(game, rng.choice(path.enabled(game, d)))
        decisions += 1
    return decisions


@pytest.mark.parametrize("make", [finance, depths, scp, mtg], ids=["finance", "depths", "scp", "mtg"])
def test_a_game_forked_and_stepped_along_the_way_ends_as_one_never_forked(make):
    path = make()
    ends = []
    for forks in (False, True):
        saved = random.getstate()
        random.seed(8)
        try:
            game = path.new()
            decisions = play(path, game, random.Random(8), TURNS, forks)
        finally:
            random.setstate(saved)
        ends.append((decisions, state_digest(game, path.facts(game)), [str(e.type) for e in game.state.event_log]))

    (plain_decisions, plain_digest, plain_events), (forked_decisions, forked_digest, forked_events) = ends
    assert plain_decisions >= 2 * FORK_EVERY
    assert (forked_decisions, forked_digest) == (plain_decisions, plain_digest)
    assert forked_events == plain_events


# ---------------------------------------------------------------- a function's own attributes
class Holder:
    def __init__(self) -> None:
        self.hits: list[int] = []


def closures(holder: Holder) -> dict[str, Any]:
    """Closures in a module: a cell that holds the function itself, an empty cell, defaults, keyword
    defaults, a ``__dict__`` and annotations."""
    def recur(n: int = 2, *, into: Holder = holder) -> int:
        """Counts down, recording into ``into``."""
        into.hits.append(n)
        return 0 if n == 0 else recur(n - 1)

    def reads_later() -> Any:
        return later

    if not reads_later:  # never: ``later`` is never bound, so its cell stays empty
        later = None
    recur.tag = {"holder": holder}
    return {"holder": holder, "recur": recur, "reads_later": reads_later}


def test_a_shared_function_keeps_its_code_and_module_and_copies_what_it_holds():
    original = closures(Holder())
    copy = fork(original)
    recur, source = copy["recur"], original["recur"]

    assert recur is not source and recur.__code__ is source.__code__ and recur.__globals__ is sys.modules[__name__].__dict__
    assert (recur.__name__, recur.__qualname__, recur.__module__, recur.__doc__, recur.__annotations__) == (
        source.__name__, source.__qualname__, source.__module__, source.__doc__, source.__annotations__)
    assert recur.__annotations__ is not source.__annotations__
    assert recur.__defaults__ == (2,) and recur.__kwdefaults__["into"] is copy["holder"]
    assert recur.tag == {"holder": copy["holder"]} and recur.tag["holder"] is not original["holder"]
    assert recur.__closure__[0].cell_contents is recur  # the cell that held the function holds the copy
    with pytest.raises(NameError):
        copy["reads_later"]()  # its cell came through empty

    recur()
    assert copy["holder"].hits == [2, 1, 0] and original["holder"].hits == []


def test_a_fork_with_no_function_names_none_of_the_pickler_s_helpers():
    blob, _ = _dumps({"cards": [Holder(), Holder()], "log": [(1, "x")]})
    assert b"_shared_function" not in blob and b"_fill_cells" not in blob and b"src.ai.core.fork" not in blob


# ---------------------------------------------------------------- the process's table
def test_a_blob_dumped_in_another_process_fails_to_load_and_says_why(tmp_path):
    path = tmp_path / "fork.pickle"
    dump = (f"import pickle, sys; sys.path.insert(0, {str(REPO)!r}); "
            "from tests.ai.core.test_fork_sharing import Holder, closures; from src.ai.core.fork import _dumps; "
            f"open({str(path)!r}, 'wb').write(_dumps(closures(Holder()))[0])")
    run = subprocess.run([sys.executable, "-c", dump], cwd=REPO, capture_output=True, text=True,
                         env={**os.environ, "PYTHONPATH": str(REPO)})
    assert run.returncode == 0, run.stderr

    with pytest.raises(pickle.UnpicklingError, match="dumped by another process"):
        pickle.loads(path.read_bytes())


def test_a_blob_dumped_before_the_process_token_changed_fails_to_load(monkeypatch):
    """A child forked after the dump gets a token of its own (``os.register_at_fork``)."""
    blob, _ = _dumps(closures(Holder()))
    assert pickle.loads(blob)["recur"]() == 0
    monkeypatch.setattr(F, "_TOKEN", os.urandom(8))

    with pytest.raises(pickle.UnpicklingError, match="dumped by another process"):
        pickle.loads(blob)


# ---------------------------------------------------------------- a function outside every module's dict
MADE_BY_EXEC = '''
def handler_over(obj):
    def handler(event, state):
        return obj.name
    return handler
'''


def test_a_function_made_by_exec_forks_by_value_and_the_copy_stays_coherent(table):
    game = fork(table.game)
    namespace: dict[str, Any] = {}
    exec(MADE_BY_EXEC, namespace)
    interceptor = next(iter(game.state.interceptors.values()))
    target = next(iter(game.state.objects.values()))
    interceptor.handler = namespace["handler_over"](target)
    assert interceptor.handler.__globals__ is namespace

    copy = fork(game)
    handler = copy.state.interceptors[interceptor.id].handler

    assert handler.__globals__ is not namespace and type(handler) is types.FunctionType
    assert handler.__closure__[0].cell_contents is copy.state.objects[target.id]
    assert handler(None, copy.state) == target.name
    to_original, to_copy = closure_census(copy, game)
    assert (to_original, to_copy > 0) == (0, True)

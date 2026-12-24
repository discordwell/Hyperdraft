"""The suite's domain table, the marker it gives every test, and the census of what each file collects.

Every test file under tests/ belongs to one domain: one of the ten Draft-door
games, ``deckbuilder``, or ``shared`` (tests whose subject every game uses).
The first rule in ``RULES`` whose pattern matches the file's path, relative to
tests/, decides. A hook marks each collected test with its file's domain, so
``pytest -m pokemon`` selects the Pokemon tests, and ``scripts/ci_quick.sh
<domain>`` runs the files ``domain_files`` lists.

A game's tests are placed by their path (``test_<game>*``, ``ai/<game>/``,
``cards/<game>/``, ``play/test_walk_<game>.py``). A file named otherwise gets
a rule here; a file is never renamed to move it. A new game gets its line.

The census plugin records, during collection, how many tests each file gave
and which files skipped themselves at module level, for
tests/test_suite_census.py. With ``SUITE_CENSUS_OUT=<file>`` set it also
writes that record as JSON when collection ends.
"""
from __future__ import annotations

import fnmatch
import json
import os
import sys
from collections import Counter
from pathlib import Path

import pytest

TESTS = Path(__file__).resolve().parent

# The tests of the server's own AI agents start none (they stub the start), so the suite runs with them allowed; that a
# site refuses them by default is tests/server/test_no_agents_for_visitors.py's to show.
os.environ.setdefault("HYPERDRAFT_SERVER_AGENTS", "on")

# A card whose code trips fails the test that met it; in a match it is skipped and told (src/engine/faults.py).
os.environ.setdefault("HYPERDRAFT_STRICT", "1")


@pytest.fixture(autouse=True)
def _a_disk_with_room(monkeypatch):
    """A match keeps its position only while the disk has room, and no test may hang on how full this machine is: two
    failed on a disk with 1.9 GB left, as if saved matches were lost (2026-12-23)."""
    if (store := sys.modules.get("src.table.store")) is not None:
        monkeypatch.setattr(store, "_free", lambda _folder: 1 << 40)


GAMES = ("mtg", "hearthstone", "pokemon", "yugioh", "cats", "clankers", "depths", "finance", "minecraft", "scp")
DOMAINS = (*GAMES, "deckbuilder", "shared")
# Folders whose tests play through a port, the table, the server or the card kit, which open Magic's priority windows
# themselves.
PLAYED = ("ai", "cards", "play", "server", "table")


def _game(game: str, *named_otherwise: str) -> tuple[tuple[str, str], ...]:
    standard = (f"test_{game}*", f"ai/{game}/**", f"cards/{game}/**", f"play/test_walk_{game}.py")
    return tuple((pattern, game) for pattern in (*standard, *named_otherwise))


RULES: tuple[tuple[str, str], ...] = (
    # The bot core, the server outside a game's own mode, the suite's own
    # tooling, and tests that cover several games at once.
    ("ai/core/**", "shared"),
    ("server/**", "shared"),
    ("wiki/**", "shared"),
    ("test_tool_paths.py", "shared"),
    ("test_suite_census.py", "shared"),
    ("test_time_bounds.py", "shared"),
    ("test_doc_paths.py", "shared"),
    ("test_zone_gating.py", "shared"),
    ("test_mode_adapter_dead_llm.py", "shared"),
    ("test_non_mtg_mode_health.py", "shared"),
    ("test_eventtype_references.py", "shared"),
    ("test_match_replay.py", "shared"),
    ("test_auto_repair.py", "shared"),
    ("test_bot_game_list.py", "shared"),
    ("test_phase4_routes.py", "shared"),
    ("test_strategy_doc.py", "shared"),
    ("test_ultra_pending_auth.py", "shared"),
    ("test_ultra_telemetry.py", "shared"),
    # Hero powers, weapons, secrets and the Stormrift, Riftclash and
    # Frierenrift sets are Hearthstone.
    *_game(
        "hearthstone", "hearthstone/**", "test_hs_*", "test_all_hero_powers.py", "test_hero_power_effects.py",
        "test_weapon_mechanics.py", "test_keyword_mechanics.py", "test_complex_interactions.py",
        "test_server_hearthstone_match_create.py", "test_stormrift*", "test_riftclash_*", "test_frierenrift_*",
    ),
    # Beyond Ravnica (test_brv_* too) is a Pokemon set.
    *_game("pokemon", "test_beyond_ravnica*", "test_brv_*", "test_card_fire_debug.py", "test_trace_markers.py"),
    # Beyond Kamigawa is a Yu-Gi-Oh! set.
    *_game("yugioh", "test_ygo_*", "test_beyond_kamigawa*"),
    *_game("cats"),
    *_game("clankers", "test_clan.py", "test_clan_*"),
    # SUBS is a Depths set.
    *_game("depths", "test_subs.py"),
    # FINA is a Finance set.
    *_game("finance", "test_fina.py"),
    *_game("minecraft"),
    *_game("scp"),
    ("test_deckbuilder*", "deckbuilder"),
    # MTG last: test_mtg_* and every
    # other file, since nearly every generic engine test plays MTG rules.
    ("*", "mtg"),
)


def domain_of(rel: str) -> str:
    """The domain of a test file, given its path relative to tests/ with forward slashes."""
    return next(domain for pattern, domain in RULES if fnmatch.fnmatchcase(rel, pattern))


def suite_files(root: Path = TESTS) -> list[str]:
    """Every file pytest collects tests from under ``root``, relative to it, sorted."""
    found = {*root.rglob("test_*.py"), *root.rglob("*_test.py")}
    rels = (path.relative_to(root).as_posix() for path in found)
    return sorted(rel for rel in rels if not any(part.startswith((".", "__")) for part in rel.split("/")[:-1]))


def domain_files(domain: str, root: Path = TESTS) -> list[str]:
    """The test files of ``domain`` as paths from the repository root (``tests/...``), sorted."""
    return [f"{root.name}/{rel}" for rel in suite_files(root) if domain_of(rel) == domain]


class SuiteCensus:
    """What this session collected: the tests per file (before any deselection) and each module-level skip."""

    name = "suite_census"

    def __init__(self) -> None:
        self.modules: set[str] = set()
        self.tests: Counter[str] = Counter()
        self.skips: dict[str, str] = {}

    def pytest_collectreport(self, report: pytest.CollectReport) -> None:
        if not report.nodeid.endswith(".py") or "::" in report.nodeid:
            return
        self.modules.add(report.nodeid)
        if report.skipped:
            longrepr = report.longrepr
            self.skips[report.nodeid] = longrepr[2] if isinstance(longrepr, tuple) else str(longrepr)

    def count(self, items: list[pytest.Item]) -> None:
        for item in items:
            self.tests[item.nodeid.split("::")[0]] += 1

    def pytest_collection_finish(self, session: pytest.Session) -> None:
        out = os.environ.get("SUITE_CENSUS_OUT")
        if out:
            record = {"modules": sorted(self.modules), "tests": dict(self.tests), "skips": self.skips}
            Path(out).write_text(json.dumps(record, indent=1))


def pytest_configure(config: pytest.Config) -> None:
    if not config.pluginmanager.has_plugin(SuiteCensus.name):
        config.pluginmanager.register(SuiteCensus(), SuiteCensus.name)


@pytest.fixture(autouse=True)
def both_players_pass(request: pytest.FixtureRequest, monkeypatch: pytest.MonkeyPatch) -> None:
    """In Magic a triggered ability waits for the next priority window (``src/engine/stack.py``). A test that puts a
    card down with ``emit`` and looks at what it did opens none, so here both players pass after each event or
    answered choice, and what triggered resolves. A test about the wait itself, or one that runs the priority loop, is
    marked ``pytest.mark.priority`` and gets the engine as it is, and so does every test in the folders of ``PLAYED``.
    """
    if request.node.get_closest_marker("mtg") is None or request.node.get_closest_marker("priority"):
        return
    from src.engine.game import Game
    from src.engine.pipeline import EventPipeline
    from src.engine.stack import process_pending_triggers

    emit, submit_choice = EventPipeline.emit, Game.submit_choice
    waiting: dict[int, set[int]] = {}
    depth = 0  # above 0 an event is on its way, and what it triggers waits until it is over

    def passes(state) -> list:
        """Resolve the abilities that waited, and what they trigger, down to the first choice."""
        nonlocal depth
        game = getattr(state, "_game", None)
        if depth or game is None or state.game_mode != "mtg":
            return []
        depth += 1
        try:
            events, mine = [], waiting.setdefault(id(game), set())
            while state.pending_choice is None:
                if state.pending_triggers:
                    new = {id(trigger) for trigger in state.pending_triggers}
                    process_pending_triggers(state, game.stack)
                    mine |= new
                if not game.stack.items or id(game.stack.items[-1]) not in mine:
                    break
                mine.discard(id(game.stack.items[-1]))
                for event in game.stack.resolve_top():
                    events += emit(game.pipeline, event)
            return events
        finally:
            depth -= 1

    def emit_and_pass(pipeline: EventPipeline, event) -> list:
        nonlocal depth
        depth += 1
        try:
            events = emit(pipeline, event)
        finally:
            depth -= 1
        return events + passes(pipeline.state)

    def submit_and_pass(game: Game, *args, **kwargs):
        ok, error, events = submit_choice(game, *args, **kwargs)
        return ok, error, events + passes(game.state)

    monkeypatch.setattr(EventPipeline, "emit", emit_and_pass)
    monkeypatch.setattr(Game, "submit_choice", submit_and_pass)


@pytest.hookimpl(tryfirst=True)
def pytest_collection_modifyitems(config: pytest.Config, items: list[pytest.Item]) -> None:
    """Mark each test with its file's domain, and count it, before -m, -k or --deselect drop any."""
    for item in items:
        if item.path.is_relative_to(TESTS):
            path = item.path.relative_to(TESTS)
            item.add_marker(domain_of(path.as_posix()))
            if path.parts[0] in PLAYED:
                item.add_marker("priority")
    config.pluginmanager.get_plugin(SuiteCensus.name).count(items)

"""The suite's census, its domain table (tests/conftest.py), and scripts/ci_quick.sh.

- Every test file collects at least one test, and none skips itself at module
  level. The counts come from this session's own collection when it collected
  all of tests/, and from one ``--collect-only`` subprocess otherwise.
- Each domain selects exactly its game's files: the files named in PLACED land
  where they belong, every file is in one domain, ``pytest -m <game>`` selects
  by the same table, and ``ci_quick.sh --plan <domain>`` lists the table's files.
- ci_quick.sh escalates to the full suite on a shared change since the merge
  base, committed or not, and plans vitest and the build on a frontend change.
  It runs the interpreter it is given in ``PYTHON`` (this session's), not
  ``python3`` or ``pytest`` from PATH. These run the real script in scratch
  repositories.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from tests.conftest import DOMAINS, domain_files, domain_of, suite_files

ROOT = Path(__file__).resolve().parents[1]


# ---------------------------------------------------------------------------
# The census
# ---------------------------------------------------------------------------

def census_problems(files: list[str], tests: dict[str, int], skips: dict[str, str]) -> list[str]:
    """One line per test file (relative to tests/) that collects no test or skips itself at module level."""
    problems = []
    for rel in files:
        node = f"tests/{rel}"
        if node in skips:
            problems.append(f"{node} skips itself at module level: {skips[node]}")
        elif not tests.get(node):
            problems.append(f"{node} collects no test")
    return problems


def collect_in_child(root: Path, out: Path) -> dict:
    """The census record of ``pytest --collect-only tests`` run in ``root``."""
    run = subprocess.run(
        [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider", "tests"],
        cwd=root, env={**os.environ, "SUITE_CENSUS_OUT": str(out)},
        capture_output=True, text=True, timeout=900,
    )
    assert out.exists(), run.stdout[-3000:] + run.stderr[-3000:]
    return json.loads(out.read_text())


def test_every_test_file_collects_a_test_and_none_skips_itself(request, tmp_path):
    files = suite_files()
    census = request.config.pluginmanager.get_plugin("suite_census")
    whole = ({f"tests/{rel}" for rel in files} <= census.modules
             and not request.config.getoption("lf", default=False))
    record = ({"tests": census.tests, "skips": census.skips} if whole
              else collect_in_child(ROOT, tmp_path / "census.json"))

    assert census_problems(files, record["tests"], record["skips"]) == []


def test_the_census_names_a_file_with_no_test_and_a_module_skip(tmp_path):
    root = tmp_path / "repo"
    (root / "tests").mkdir(parents=True)
    shutil.copy(ROOT / "tests" / "conftest.py", root / "tests")
    shutil.copy(ROOT / "pytest.ini", root)
    (root / "tests" / "test_has_one.py").write_text("def test_one():\n    pass\n")
    (root / "tests" / "test_defines_none.py").write_text("HELPER = 1\n")
    (root / "tests" / "test_skips_itself.py").write_text(
        "import pytest\n\npytest.skip('run it as a script', allow_module_level=True)\n\n\ndef test_hidden():\n    pass\n"
    )
    record = collect_in_child(root, tmp_path / "census.json")

    assert census_problems(suite_files(root / "tests"), record["tests"], record["skips"]) == [
        "tests/test_defines_none.py collects no test",
        "tests/test_skips_itself.py skips itself at module level: Skipped: run it as a script",
    ]


# ---------------------------------------------------------------------------
# The domain table
# ---------------------------------------------------------------------------

# Where a file belongs: the files today's ci_quick.sh globs missed (tests.md
# section 2), the four T1b brought under pytest, the MTG sets named like other
# games, the files wave 2 adds, and the plan's paths for a game's tests.
PLACED = {
    "test_beyond_ravnica.py": "pokemon",
    "test_beyond_ravnica_balance.py": "pokemon",
    "test_beyond_ravnica_depth.py": "pokemon",
    "test_beyond_ravnica_full.py": "pokemon",
    "test_beyond_ravnica_synergies.py": "pokemon",
    "test_brv_gap_v3.py": "pokemon",
    "test_brv_spice_v1.py": "pokemon",
    "test_brv_spice_v2.py": "pokemon",
    "test_card_fire_debug.py": "pokemon",
    "test_beyond_kamigawa.py": "yugioh",
    "test_beyond_kamigawa_balance.py": "yugioh",
    "test_beyond_kamigawa_depth.py": "yugioh",
    "test_beyond_kamigawa_full.py": "yugioh",
    "test_ygo_ignition.py": "yugioh",
    "test_ygo_lord_atk_swings.py": "yugioh",
    "test_ygo_recovery_fixes.py": "yugioh",
    "test_fina.py": "finance",
    "test_all_hero_powers.py": "hearthstone",
    "test_hero_power_effects.py": "hearthstone",
    "test_hs_secret_fix.py": "hearthstone",
    "test_weapon_mechanics.py": "hearthstone",
    "test_server_hearthstone_match_create.py": "hearthstone",
    "test_stormrift.py": "hearthstone",
    "test_stormrift_balance.py": "hearthstone",
    "test_riftclash_legendaries.py": "hearthstone",
    "test_frierenrift_legendaries.py": "hearthstone",
    "hearthstone/unhappy/test_hs_unhappy1.py": "hearthstone",
    "test_clan_text_drift.py": "clankers",
    "test_mha_interceptors.py": "mtg",
    "test_otj_interceptors.py": "mtg",
    "test_one_piece_interceptors.py": "mtg",
    "test_mtg_pokemon_horizons.py": "mtg",
    "test_mtg_pokemon_horizons_depth.py": "mtg",
    "test_mtg_pokemon_horizons_interceptors.py": "mtg",
    "test_mtg_pokemon_horizons_spice.py": "mtg",
    "test_finc_spice.py": "mtg",
    "test_final_fantasy.py": "mtg",
    "test_final_fantasy_rulings.py": "mtg",
    "test_mtg_engine_rules.py": "mtg",
    "test_mtg_mana_pool.py": "mtg",
    "test_mtg_mana_rules.py": "mtg",
    "test_mtg_deck_census.py": "mtg",
    "test_keywords_from_text.py": "mtg",
    "test_zone_gating.py": "shared",
    "test_depths_rules.py": "depths",
    "test_depths_turn_server.py": "depths",
    "test_subs.py": "depths",
    "test_scp_actions.py": "scp",
    "ai/core/test_bench.py": "shared",
    "server/test_match_config.py": "shared",
    "wiki/test_wiki_checks.py": "shared",
    "test_tool_paths.py": "shared",
    "test_suite_census.py": "shared",
    "ai/cats/test_bot.py": "cats",
    "cards/minecraft/test_card_effects.py": "minecraft",
    "play/test_walk_scp.py": "scp",
    "test_clankers_smoke.py": "clankers",
    "test_deckbuilder_scorer.py": "deckbuilder",
    "test_phase5b_saga_framework.py": "mtg",
}


def test_each_named_file_lands_in_its_domain():
    assert {rel: domain_of(rel) for rel in PLACED} == PLACED


def test_every_test_file_is_in_exactly_one_domain():
    listed = [path for domain in DOMAINS for path in domain_files(domain)]

    assert sorted(listed) == [f"tests/{rel}" for rel in suite_files()]


def test_pytest_m_selects_a_games_tests_by_the_table():
    files = ["tests/test_pokemon.py", "tests/test_card_fire_debug.py", "tests/test_mtg_pokemon_horizons.py"]

    def collected(*args: str) -> list[str]:
        run = subprocess.run(
            [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider", *args, *files],
            cwd=ROOT, capture_output=True, text=True, timeout=300,
        )
        return [line for line in run.stdout.splitlines() if "::" in line]

    every = collected()
    pokemon = collected("-m", "pokemon")

    assert {node.split("::")[0] for node in every} == set(files)
    assert pokemon == [node for node in every if not node.startswith("tests/test_mtg_pokemon_horizons.py")]


# ---------------------------------------------------------------------------
# scripts/ci_quick.sh, in scratch repositories
# ---------------------------------------------------------------------------

# One stub test file or more per domain, and where the table puts each.
STUBS = {
    "tests/test_engine_stub.py": "mtg",
    "tests/test_mtg_pokemon_horizons_stub.py": "mtg",
    "tests/test_finc_spice.py": "mtg",
    "tests/hearthstone/unhappy/test_hs_unhappy_stub.py": "hearthstone",
    "tests/test_all_hero_powers.py": "hearthstone",
    "tests/test_beyond_ravnica_stub.py": "pokemon",
    "tests/test_card_fire_debug.py": "pokemon",
    "tests/test_ygo_stub.py": "yugioh",
    "tests/test_cats_stub.py": "cats",
    "tests/test_clan_stub.py": "clankers",
    "tests/test_subs.py": "depths",
    "tests/test_fina.py": "finance",
    "tests/test_finance_stub.py": "finance",
    "tests/test_minecraft_stub.py": "minecraft",
    "tests/test_scp_stub.py": "scp",
    "tests/test_deckbuilder_stub.py": "deckbuilder",
    "tests/server/test_server_stub.py": "shared",
}
# ci_quick.sh's pytest arguments before the files: quiet, and no test marked slow.
QUICK = ("-q", "-m", "not slow")
QUICK_ARGS = " ".join(QUICK)
SOURCES = ("src/engine/game.py", "src/engine/types.py", "src/engine/cats.py", "frontend/src/main.ts")
GIT_ENV = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1"}


def put(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True,
                          env=GIT_ENV).stdout.strip()


def commit(repo: Path, message: str) -> None:
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", message)


@pytest.fixture
def ci_repo(tmp_path: Path) -> Path:
    """The real ci_quick.sh, table and pytest.ini; a stub test per domain; origin/main at the first commit."""
    repo = tmp_path / "repo"
    for rel in ("scripts/ci_quick.sh", "tests/conftest.py", "pytest.ini"):
        put(repo / rel, (ROOT / rel).read_text())
    for rel in STUBS:
        put(repo / rel, "import pytest\n\n\n@pytest.mark.priority  # no engine here to pass priority in\ndef test_stub():\n    pass\n")
    for rel in SOURCES:
        put(repo / rel, "# a stub\n")
    subprocess.run(["git", "init", "-q", str(repo)], check=True, env=GIT_ENV)
    git(repo, "config", "user.email", "t@example.invalid")
    git(repo, "config", "user.name", "test")
    commit(repo, "stubs")
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD")
    return repo


def ci_quick(repo: Path, *args: str, path: str | None = None) -> subprocess.CompletedProcess:
    """Run the script with this session's interpreter as ``PYTHON``, the way a caller in a virtual environment does."""
    env = {**GIT_ENV, "PYTHON": sys.executable}
    if path is not None:
        env["PATH"] = path
    return subprocess.run(["bash", "scripts/ci_quick.sh", *args], cwd=repo, env=env,
                          capture_output=True, text=True, timeout=300)


def plan(repo: Path, *args: str, path: str | None = None) -> dict[str, str]:
    run = ci_quick(repo, "--plan", *args, path=path)
    assert run.returncode == 0, run.stdout + run.stderr
    return dict(line.split(": ", 1) for line in run.stdout.splitlines()
                if line.startswith(("domain: ", "pytest: ", "frontend: ")))


def test_ci_quick_plan_lists_exactly_each_domains_files(ci_repo):
    for domain in DOMAINS:
        files = sorted(rel for rel, owner in STUBS.items() if owner == domain)
        assert files == domain_files(domain, ci_repo / "tests")

        assert plan(ci_repo, domain) == {"domain": domain, "pytest": " ".join([*QUICK, *files]), "frontend": "skip"}


def test_a_committed_change_to_shared_code_escalates_to_full(ci_repo):
    put(ci_repo / "src/engine/game.py", "# changed\n")
    commit(ci_repo, "a shared change")
    # The change list ci_quick.sh read before (uncommitted work only) is now empty.
    assert git(ci_repo, "diff", "--name-only", "HEAD") == ""
    assert git(ci_repo, "diff", "--name-only", "--cached") == ""
    assert git(ci_repo, "ls-files", "--others", "--exclude-standard") == ""

    run = ci_quick(ci_repo, "finance")

    assert "escalating from 'finance' to 'full'" in run.stdout, run.stdout + run.stderr
    assert f"{len(STUBS)} passed" in run.stdout
    assert run.returncode == 0
    assert run.stdout.rstrip().endswith("ci_quick: full passed.")


def test_ci_quick_runs_the_interpreter_it_is_given_not_python3_from_path(ci_repo, tmp_path):
    wrong = tmp_path / "wrong-bin"
    for tool in ("python3", "pytest"):
        put(wrong / tool, "#!/bin/sh\necho 'wrong interpreter' >&2\nexit 1\n")
        (wrong / tool).chmod(0o755)
    path = f"{wrong}{os.pathsep}{os.environ['PATH']}"

    assert plan(ci_repo, "cats", path=path) == {
        "domain": "cats", "pytest": f"{QUICK_ARGS} tests/test_cats_stub.py", "frontend": "skip"}
    run = ci_quick(ci_repo, "cats", path=path)

    assert run.returncode == 0, run.stdout + run.stderr
    assert "1 passed" in run.stdout
    assert "wrong interpreter" not in run.stdout + run.stderr


def test_ci_quick_deselects_a_slow_test_and_the_whole_suite_runs_it(ci_repo):
    put(ci_repo / "tests/test_cats_slow_stub.py",
        "import pytest\n\n\n@pytest.mark.slow\ndef test_minutes():\n    pass\n")
    commit(ci_repo, "a slow Cats test")

    quick = ci_quick(ci_repo, "--base", "HEAD", "cats")
    whole = subprocess.run([sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests/test_cats_stub.py",
                            "tests/test_cats_slow_stub.py"], cwd=ci_repo, capture_output=True, text=True, timeout=300)

    assert quick.returncode == 0, quick.stdout + quick.stderr
    assert "1 passed, 1 deselected" in quick.stdout
    assert whole.returncode == 0, whole.stdout + whole.stderr
    assert "2 passed" in whole.stdout


def test_escalation_counts_every_change_since_the_merge_base(ci_repo):
    put(ci_repo / "src/engine/cats.py", "# a Cats change\n")
    commit(ci_repo, "a game's own change")
    assert plan(ci_repo, "cats")["domain"] == "cats"

    put(ci_repo / "src/engine/types.py", "# uncommitted\n")
    assert plan(ci_repo, "cats")["domain"] == "full"
    git(ci_repo, "checkout", "--", "src/engine/types.py")
    put(ci_repo / "src/ai/core/new_part.py", "# untracked\n")
    assert plan(ci_repo, "cats")["domain"] == "full"
    (ci_repo / "src/ai/core/new_part.py").unlink()
    assert plan(ci_repo, "cats")["domain"] == "cats"

    put(ci_repo / "src/engine/game.py", "# changed\n")
    commit(ci_repo, "a shared change")
    assert plan(ci_repo, "cats")["domain"] == "full"
    assert plan(ci_repo, "--base", "HEAD", "cats") == {
        "domain": "cats", "pytest": f"{QUICK_ARGS} tests/test_cats_stub.py", "frontend": "skip"}


def test_a_frontend_change_plans_vitest_and_the_build(ci_repo):
    put(ci_repo / "frontend/src/main.ts", "export const changed = true;\n")
    commit(ci_repo, "a client change")

    assert plan(ci_repo, "cats") == {
        "domain": "cats", "pytest": f"{QUICK_ARGS} tests/test_cats_stub.py", "frontend": "vitest and build"}


def test_an_unknown_domain_runs_everything_and_names_the_tables_domains(ci_repo):
    run = ci_quick(ci_repo, "--plan", "chess")

    assert f"domain: full\npytest: {QUICK_ARGS}\n" in run.stdout
    assert f"(Known: full {' '.join(DOMAINS)}.)" in run.stderr


def test_plan_runs_nothing_and_the_run_keeps_the_untracked_import_check(ci_repo):
    put(ci_repo / "src/engine/cats.py", "from src.engine.helper_new import HELP\n")
    commit(ci_repo, "a tracked import")
    put(ci_repo / "src/engine/helper_new.py", "HELP = 1\n")

    planned = ci_quick(ci_repo, "--plan", "cats")
    ran = ci_quick(ci_repo, "cats")

    assert planned.returncode == 0
    assert "Checking untracked" not in planned.stdout
    assert ran.returncode == 1
    assert "FAIL  src/engine/helper_new.py imported by tracked code" in ran.stdout

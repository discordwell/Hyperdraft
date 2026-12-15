#!/usr/bin/env bash
#
# Domain-scoped CI pre-flight: one game's tests, escalated to the whole suite
# when shared code changed, plus an always-on check for untracked files
# imported by tracked code.
#
# Usage:
#   scripts/ci_quick.sh [--base <ref>] [--plan] [domain]
#
#   domain       a domain of the table in tests/conftest.py (a game: mtg,
#                hearthstone, pokemon, yugioh, cats, clankers, depths,
#                finance, minecraft, scp; or deckbuilder, shared), which
#                runs exactly that domain's test files; or full (the
#                default), which runs every file. Either way a test marked
#                slow (over five minutes, pytest.ini) is deselected; the
#                whole suite (`pytest -q`) runs it.
#   --base <ref> where the change list starts: every path that differs from
#                `git merge-base HEAD <ref>`, committed or not, plus untracked
#                files. Default origin/main. A branch far ahead of origin/main
#                has changed shared files and always escalates; pass the
#                commit it started from (a Draft-door wave unit passes its
#                wave base).
#   --plan       print the domain after escalation, the pytest arguments and
#                whether the frontend step runs, then exit 0 having run
#                nothing.
#
#   PYTHON       (environment) the interpreter that runs the table's code and
#                pytest (`$PYTHON -m pytest`). Default python3 from PATH. A
#                caller whose suite runs in a virtual environment that is not
#                first on PATH passes its own interpreter here.
#
# A changed shared path (the list in is_shared below) escalates the run to
# full. A changed path under frontend/ adds vitest and the build.

set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
export PYTHONPATH=.
PY="${PYTHON:-python3}"

BASE="origin/main"
PLAN=0
DOMAIN="full"
while [[ $# -gt 0 ]]; do
    case "$1" in
        --base)
            [[ $# -ge 2 ]] || { echo "ci_quick: --base needs a ref" >&2; exit 2; }
            BASE="$2"
            shift 2
            ;;
        --plan)
            PLAN=1
            shift
            ;;
        -*)
            echo "ci_quick: unknown option '$1' (usage: scripts/ci_quick.sh [--base <ref>] [--plan] [domain])" >&2
            exit 2
            ;;
        *)
            DOMAIN="$1"
            shift
            ;;
    esac
done

# ---------- 1. The domain, from the table in tests/conftest.py ----------
KNOWN=$("$PY" -c 'from tests.conftest import DOMAINS; print(" ".join(DOMAINS))')
if [[ "$DOMAIN" != "full" && " $KNOWN " != *" $DOMAIN "* ]]; then
    echo "  WARN  unknown domain '$DOMAIN' — falling through to 'full'." >&2
    echo "  (Known: full $KNOWN.)" >&2
    echo "  (To place a new game's tests, add a rule to the table in tests/conftest.py.)" >&2
    DOMAIN="full"
fi

# ---------- 2. What changed since the merge base ----------
# Shared: code every game's tests run through. A change here runs everything.
is_shared() {
    case "$1" in
        src/engine/game.py|src/engine/pipeline/*|src/engine/types.py|\
        src/engine/turn.py|src/engine/turn_state.py|src/engine/mode_adapter.py|\
        src/engine/queries.py|src/engine/mana.py|src/engine/combat.py|\
        src/engine/casting_costs.py|src/engine/cost_query.py|src/engine/cast_permission.py|\
        src/cards/interceptor_helpers.py|\
        src/decks/deck.py|src/decks/__init__.py|\
        src/ai/core/*|\
        src/server/main.py|src/server/session.py|src/server/models.py|src/server/modes/base.py|\
        src/server/services/game_registry.py|src/server/services/deck_storage.py|\
        src/server/routes/match.py|src/server/routes/deckbuilder.py|\
        requirements-server.txt|pytest.ini|tests/conftest.py|tests/server/snapshot_recorder.py|\
        tests/time_bounds.py|scripts/ci_quick.sh)
            return 0
            ;;
    esac
    return 1
}

if ! MERGE_BASE=$(git merge-base HEAD "$BASE" 2>/dev/null); then
    echo "ci_quick: HEAD and '$BASE' have no merge base; pass --base <ref>." >&2
    exit 2
fi
SHARED_CHANGE=""
FRONTEND=0
while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    if [[ -z "$SHARED_CHANGE" ]] && is_shared "$f"; then
        SHARED_CHANGE="$f"
    fi
    if [[ "$f" == frontend/* ]]; then
        FRONTEND=1
    fi
done < <({ git diff --name-only --no-renames "$MERGE_BASE"
           git diff --name-only --no-renames --cached "$MERGE_BASE"
           git ls-files --others --exclude-standard; } | sort -u)

if [[ "$DOMAIN" != "full" && -n "$SHARED_CHANGE" ]]; then
    echo "==> Shared code changed since $BASE ($SHARED_CHANGE) — escalating from '$DOMAIN' to 'full'."
    DOMAIN="full"
fi

PYTEST_ARGS=(-q -m "not slow")
NFILES=0
if [[ "$DOMAIN" != "full" ]]; then
    FILES=$("$PY" -c 'import sys; from tests.conftest import domain_files; print("\n".join(domain_files(sys.argv[1])))' "$DOMAIN")
    while IFS= read -r f; do
        [[ -z "$f" ]] && continue
        PYTEST_ARGS+=("$f")
        NFILES=$((NFILES + 1))
    done <<< "$FILES"
fi

if [[ $PLAN -eq 1 ]]; then
    echo "domain: $DOMAIN"
    if [[ "$DOMAIN" != "full" && $NFILES -eq 0 ]]; then
        echo "pytest: none (no test files)"
    else
        echo "pytest: ${PYTEST_ARGS[*]}"
    fi
    if [[ $FRONTEND -eq 1 ]]; then
        echo "frontend: vitest and build"
    else
        echo "frontend: skip"
    fi
    exit 0
fi

# ---------- 3. Untracked files imported by tracked code (always) ----------
# Domain-scoped pytest doesn't import every module, so a tracked file that
# imports a brand-new untracked file will silently pass locally and explode
# in CI. This check closes that gap.
echo "==> Checking untracked-but-imported files..."
bad=0
while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    case "$f" in
        *.py)
            # src/server/services/game_registry.py -> src.server.services.game_registry
            module="${f%.py}"
            module="${module//\//.}"
            if git grep -qE "(^|[^.])(from|import)[[:space:]]+${module}([[:space:]]|\.|\$)" -- 'src' 'tests' 'scripts' 2>/dev/null; then
                echo "  FAIL  $f imported by tracked code as '$module' but not tracked"
                bad=1
            fi
            ;;
        *.ts|*.tsx)
            stem=$(basename "${f%.*}")
            if git grep -qE "from[[:space:]]+['\"][^'\"]*/${stem}['\"]" -- 'frontend/src' 2>/dev/null; then
                echo "  FAIL  $f imported by tracked code as '.../${stem}' but not tracked"
                bad=1
            fi
            ;;
    esac
done < <(git ls-files --others --exclude-standard -- 'src/' 'frontend/src/' 'tests/' 'scripts/')
if [[ $bad -eq 1 ]]; then
    echo
    echo "Run 'git add' on the flagged files (or remove the imports) before pushing."
    exit 1
fi
echo "    OK"

# ---------- 4. Backend tests ----------
echo "==> Backend tests ($DOMAIN)..."
if [[ "$DOMAIN" != "full" && $NFILES -eq 0 ]]; then
    echo "    no test files in '$DOMAIN'"
else
    "$PY" -m pytest "${PYTEST_ARGS[@]}"
fi

# ---------- 5. Frontend (only if frontend changed) ----------
# Vite and vitest keep their cache in a temporary folder, not in the default
# .vite folder inside node_modules: in a worktree whose node_modules links to
# another checkout's packages, that is the other checkout's cache. Both take
# cacheDir from their config only, so two configs written into the folder
# import the real ones and move it. A folder in the checkout would be an
# untracked path under frontend/ and turn this step on for every later run.
# vitest 2.1.9 refuses --maxWorkers without --minWorkers.
if [[ $FRONTEND -eq 1 ]]; then
    echo "==> Frontend changed — running vitest and the build..."
    fe_tmp=$(mktemp -d "${TMPDIR:-/tmp}/ci_quick_fe.XXXXXX")
    trap 'rm -rf "$fe_tmp"' EXIT
    js_str() { node -e 'process.stdout.write(JSON.stringify(process.argv[1]))' "$1"; }
    for tool in vitest vite; do
        printf 'import base from %s;\nexport default { ...base, root: %s, cacheDir: %s };\n' \
            "$(js_str "$PWD/frontend/$tool.config.ts")" "$(js_str "$PWD/frontend")" "$(js_str "$fe_tmp/vite")" \
            > "$fe_tmp/$tool.ci.config.mts"
    done
    log="$fe_tmp/log"
    (cd frontend \
        && npm test -- --config "$fe_tmp/vitest.ci.config.mts" --minWorkers=1 --maxWorkers=4 \
        && npm run build -- --config "$fe_tmp/vite.ci.config.mts") > "$log" 2>&1 || {
        echo "Frontend tests or build failed:"
        cat "$log"
        exit 1
    }
    grep -E '^[[:space:]]*(Test Files|Tests)[[:space:]]+[0-9]' "$log" | sed -E 's/^[[:space:]]*/    /' || true
    echo "    OK"
else
    echo "==> Frontend unchanged — skipping vitest and the build."
fi

echo
echo "ci_quick: $DOMAIN passed."

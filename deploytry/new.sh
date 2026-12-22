#!/usr/bin/env bash
# Hyperdraft production deploy: rsync source to the host (hetzner-gpu since
# 2026-12-06; ovh2 before, whose disk was full) and (re)build/start
# the docker-compose service. Replaces the previous systemd-based deploy;
# the one-shot ``scripts/deploy/migrate_off_systemd.sh`` handles the cutover.
#
# Card art and SCP art are NOT rsync'd here — they're hydrated separately via
# Git LFS using ``make seed-art`` (one-time or when art changes). The compose
# file bind-mounts /opt/hyperdraft/assets/card_art and
# /opt/hyperdraft/frontend/public/scp-art into the container.
#
# This ships the server and the card games. The roguelikes are not in the image:
# they live in the host's published folder (${REMOTE_DIR}/storage/roguelike,
# which the rsync below never touches) and scripts/roguelike/publish.sh puts
# them there, one at a time, with no deploy. A deploy checks that every game
# the site shows is in that folder before it replaces anything, and that each
# is served after.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-hetzner-gpu}"
REMOTE_DIR="${DEPLOY_REMOTE_PATH:-/opt/hyperdraft}"
SITE_NAME="hyperdraft.discordwell.com"
REBOOT_SCRIPT="${HOME}/Projects/shared/reboot-vps.sh"

# SSH connection pooling — one master, persist 60s past last child.
CONTROL_DIR="$(mktemp -d "${TMPDIR:-/tmp}/hyperdraft-deploy-ssh.XXXXXX")"
CONTROL_PATH="${CONTROL_DIR}/control"
SSH=(ssh -o ControlMaster=auto -o ControlPath="${CONTROL_PATH}" -o ControlPersist=60)
SCP=(scp -o ControlMaster=auto -o ControlPath="${CONTROL_PATH}" -o ControlPersist=60)
RSYNC_SSH="ssh -o ControlMaster=auto -o ControlPath=${CONTROL_PATH} -o ControlPersist=60"

cleanup() {
  "${SSH[@]}" -O exit "${SSH_HOST}" >/dev/null 2>&1 || true
  rm -rf "${CONTROL_DIR}"
  [ -n "${STAGE:-}" ] && rm -rf "${STAGE}" || true   # build-from-ref temp stage
}
trap cleanup EXIT
# A command that fails ends the script (set -e). Which one it was goes to the same place as the steps, because whoever
# reads a deploy afterwards may have only that; a full disk is the first thing they would ask about.
failed() {
  local rc=$?
  echo "ERROR: stopped at line $1 (exit ${rc}): $(head -n 1 <<< "$2")"
  df -h "${TMPDIR:-/tmp}" | tail -n 1
}
trap 'failed "${LINENO}" "${BASH_COMMAND}"' ERR

# --- Step 0: SSH kicker (reboot via OVH API if unreachable) ---
ensure_ssh() {
  if "${SSH[@]}" -o ConnectTimeout=10 -o BatchMode=yes "$SSH_HOST" "true" 2>/dev/null; then
    return 0
  fi
  if [[ "$SSH_HOST" != "ovh2" ]]; then
    echo "ERROR: ${SSH_HOST} is unreachable over ssh" >&2
    exit 1
  fi
  echo ">> SSH unreachable — kicking server via OVH API..."
  if [[ -x "$REBOOT_SCRIPT" ]]; then
    "$REBOOT_SCRIPT" ovh2 --wait
  else
    echo "ERROR: reboot script not found: $REBOOT_SCRIPT" >&2
    exit 1
  fi
}

echo "=== Hyperdraft Deploy to ${SSH_HOST} ==="
ensure_ssh

# --- Step 1: pre-deploy gate — refuse mid-game wipes ---
#
# session_manager.sessions is in-memory; step 5's ``docker compose up``
# replaces the container and wipes every running match. Query the existing
# server for live Ultra matches; abort unless --force is passed.
echo ">> [1/6] Pre-deploy gate (checking for in-flight ultra matches)..."
FORCE_DEPLOY="${FORCE_DEPLOY:-0}"
# The /ultra-pending endpoint is localhost-gated (Phase 2.4) so we call it
# from INSIDE the container — a host-side curl through docker's port-forward
# sees the docker bridge gateway as the source IP, not 127.0.0.1, and would
# get a 404. If the container isn't running yet (first deploy), there's
# nothing to gate on; the fallback returns "pending: []".
PENDING_JSON="$("${SSH[@]}" "$SSH_HOST" \
  "docker exec hyperdraft-hyperdraft-1 curl -fsS --max-time 5 http://127.0.0.1:8030/api/match/ultra-pending 2>/dev/null || echo '{\"pending\": []}'")"
PENDING_COUNT="$(printf '%s' "$PENDING_JSON" | python3 -c 'import json,sys;print(len(json.load(sys.stdin).get("pending",[])))' 2>/dev/null || echo 0)"
if [ "${PENDING_COUNT:-0}" -gt 0 ]; then
  echo "  WARN: ${PENDING_COUNT} ultra match(es) currently in-flight."
  if [ "$FORCE_DEPLOY" != "1" ]; then
    echo "  Re-run with FORCE_DEPLOY=1 to proceed anyway (this WILL drop running games)."
    exit 1
  fi
  echo "  FORCE_DEPLOY=1 — proceeding."
fi

# --- Step 2: ensure host directory + ownership ---
echo ">> [2/6] Ensuring ${SSH_HOST}:${REMOTE_DIR} exists..."
"${SSH[@]}" "$SSH_HOST" "sudo mkdir -p $REMOTE_DIR && sudo chown \$(id -un):\$(id -gn) $REMOTE_DIR"

# --- The published roguelikes stay up ---
#
# The new container serves the published folder and nothing else, so it must
# hold every game the site shows now, at the same commit
# (scripts/roguelike/published.py `ready`, run on the host). Before the one
# switch to that folder it does not, and this stops with the old site up.
PUBLISHED="${REMOTE_DIR}/storage/roguelike"
echo ">> Checking the published roguelikes..."
if ! ROGUELIKES="$("${SSH[@]}" "$SSH_HOST" "python3 - ready ${PUBLISHED} http://127.0.0.1:8030" < "${SCRIPT_DIR}/scripts/roguelike/published.py")"; then
  echo "ERROR: this deploy would take a roguelike off the site or set it back (above). Nothing was changed: the site is up as it was."
  echo "       Before the first deploy with a published folder, and after any deploy from a checkout older than it:"
  echo "         scripts/roguelike/first-switch.sh"
  exit 1
fi
echo "  live, and staying: ${ROGUELIKES}"

# --- Step 3: rsync source (excludes art; bind-mounted into container) ---
#
# Exclusions mirror .dockerignore so the build context inside the container
# matches what gets shipped. Art directories are deliberately NOT rsync'd:
# the host hydrates them via ``make seed-art`` (Git LFS pull from R2).
# Build from a COMMITTED ref by default (deterministic): stage `git archive` of
# $DEPLOY_REF so the deploy ships exactly that commit, regardless of which branch
# or uncommitted WIP is checked out in the working tree. Set DEPLOY_REF="" to fall
# back to rsyncing the live working tree (local-hotfix workflow).
DEPLOY_REF="${DEPLOY_REF-origin/main}"
SYNC_SRC="${SCRIPT_DIR}/"
if [ -n "${DEPLOY_REF}" ]; then
  echo ">> [3/6] Staging committed ref '${DEPLOY_REF}' (deterministic build)..."
  git -C "${SCRIPT_DIR}" fetch origin --quiet || true
  if ! EXPECT_SHA="$(git -C "${SCRIPT_DIR}" rev-parse "${DEPLOY_REF}" 2>/dev/null)"; then
    echo "  ERROR: ref '${DEPLOY_REF}' not found — aborting"; exit 1
  fi
  # A deploy cut short by a crash or a reset leaves its stage behind: ours from
  # before are taken away first (two of 4 GB filled a disk, 2026-12-22).
  # `|| true`: find fails when one folder there is closed to us or goes away while it looks, and with pipefail that
  # ended the deploy here without a word (2026-12-22, twice).
  { find "${TMPDIR:-/tmp}" -maxdepth 2 -path '*/tmp.*/DEPLOYED_SHA' -mmin +240 2>/dev/null || true; } \
    | while read -r OLD; do rm -rf "$(dirname "${OLD}")"; done
  STAGE="$(mktemp -d)"
  # The art is never shipped: the rsync below excludes all three folders, the
  # host has its own (make seed-art, make seed-yard-art). Left in, git-lfs's
  # smudge filter would write 7 GB of it into the stage on every deploy.
  git -C "${SCRIPT_DIR}" archive "${DEPLOY_REF}" -- . ':(exclude)art-runs' \
    ':(exclude)assets/card_art' ':(exclude)frontend/public/scp-art' | tar -x -C "${STAGE}"
  mkdir -p "${STAGE}/assets" "${STAGE}/frontend/public"   # the art's parents stay, so --delete has nothing to say of them
  # GUARD (fail-closed): the staged tree must carry the expected commit's content
  # before anything ships — proves we deploy ${DEPLOY_REF}, not stale/working state.
  if ! diff -q <(git -C "${SCRIPT_DIR}" show "${DEPLOY_REF}:src/cards/set_registry.py") \
                "${STAGE}/src/cards/set_registry.py" >/dev/null 2>&1; then
    echo "  ERROR: staged tree does not match ${DEPLOY_REF} (${EXPECT_SHA:0:8}) — aborting"; exit 1
  fi
  echo "${EXPECT_SHA}" > "${STAGE}/DEPLOYED_SHA"   # traceability of what is live
  echo "  ✓ staged ${DEPLOY_REF} @ ${EXPECT_SHA:0:8} (guard passed)"
  SYNC_SRC="${STAGE}/"
  # The run log service is one file, bundled here because the image's Node
  # cannot run TypeScript; kept until something it is made of changes.
  echo ">> [3b/6] Bundling the roguelikes' run log service from ${DEPLOY_REF}..."
  "${SCRIPT_DIR}/scripts/roguelike/build-runlog.sh" "${DEPLOY_REF}" "${STAGE}/roguelike/_runlog"
else
  echo ">> [3/6] Syncing LIVE WORKING TREE (DEPLOY_REF unset) to ${SSH_HOST}:${REMOTE_DIR}..."
fi
rsync -az --delete \
  --exclude='.git/' \
  --exclude='.venv/' \
  --exclude='venv/' \
  --exclude='node_modules/' \
  --exclude='frontend/node_modules/' \
  --exclude='__pycache__/' \
  --exclude='*.pyc' \
  --exclude='.pytest_cache/' \
  --exclude='.mypy_cache/' \
  --exclude='.ruff_cache/' \
  --exclude='frontend/dist/' \
  --exclude='claudepad.md' \
  --exclude='oldpad.md' \
  --exclude='.claude/' \
  --exclude='logs/' \
  --exclude='storage/' \
  --exclude='art-runs/' \
  --exclude='data/raw/' \
  --exclude='codex-pokemon-strategy/scratch/' \
  --exclude='.env' \
  --exclude='.env.local' \
  --exclude='.DS_Store' \
  --exclude='assets/card_art/' \
  --exclude='frontend/public/scp-art/' \
  -e "${RSYNC_SSH}" \
  "${SYNC_SRC}" \
  "${SSH_HOST}:${REMOTE_DIR}/"

# --- Step 4: verify art has been seeded ---
#
# The container's bind mounts will fail to find files if these directories
# don't exist on the host. ``make seed-art`` is the one-time hydration step;
# we just warn here rather than refuse, so the operator can deploy code-only
# changes even if art is mid-sync. A roguelike's art is publish.sh's to check.
echo ">> [4/6] Verifying art hydration..."
# art-runs is made here as the deploy user if missing, so Docker never creates the
# mount point as root and `make seed-yard-art` can still write into it.
ART_STATUS="$("${SSH[@]}" "$SSH_HOST" "
  mkdir -p ${REMOTE_DIR}/art-runs
  card_art_count=\$(find ${REMOTE_DIR}/assets/card_art -type f -name '*.png' 2>/dev/null | head -10 | wc -l || echo 0)
  scp_art_count=\$(find ${REMOTE_DIR}/frontend/public/scp-art -type f -name '*.png' 2>/dev/null | head -10 | wc -l || echo 0)
  echo \"card_art=\${card_art_count} scp_art=\${scp_art_count}\"
")"
echo "${ART_STATUS}" | sed 's/^/  /'
if printf '%s' "$ART_STATUS" | grep -q 'card_art=0\|scp_art=0'; then
  echo "  WARN: art directory empty or missing. Run 'make seed-art' to hydrate."
fi

# --- Step 5: migrate off systemd (one-shot, idempotent), then docker compose ---
echo ">> [5/6] Migrating off systemd (no-op if already migrated)..."
"${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && bash scripts/deploy/migrate_off_systemd.sh"

echo ">> Building, then (re)starting docker compose..."
# scripts/deploy/compose-up.sh (rsync'd above): `compose build`, then `compose up -d --no-build`, each under a time
# limit (COMPOSE_BUILD_TIMEOUT, default 1800 s; COMPOSE_UP_TIMEOUT, default 300 s). Whatever stops it, its last lines
# say whether the old site is still up, a new one runs, or none does; scripts/roguelike/local-site.sh runs the same
# script here. --pull is omitted to keep the base layer cached between deploys; DOCKER_BUILD_FRESH=1 adds it.
"${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && DOCKER_BUILD_FRESH=${DOCKER_BUILD_FRESH:-0} COMPOSE_BUILD_TIMEOUT=${COMPOSE_BUILD_TIMEOUT:-1800} COMPOSE_UP_TIMEOUT=${COMPOSE_UP_TIMEOUT:-300} bash scripts/deploy/compose-up.sh -f docker-compose.prod.yml -p hyperdraft"

# --- Step 6: Caddy reload + health check ---
echo ">> [6/6] Updating Caddy site and reloading..."
"${SCP[@]}" -q "${SCRIPT_DIR}/caddy.conf" "${SSH_HOST}:/tmp/${SITE_NAME}"
"${SSH[@]}" "$SSH_HOST" "sudo mkdir -p /etc/caddy/sites && sudo mv /tmp/${SITE_NAME} /etc/caddy/sites/${SITE_NAME} && sudo systemctl reload caddy"

echo ">> Waiting for service to start..."
sleep 5
STATUS="$("${SSH[@]}" "$SSH_HOST" "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8030/api/health")"
if [ "$STATUS" != "200" ]; then
  echo "WARNING: Health check returned $STATUS"
  echo "--- last 80 lines of container logs ---"
  "${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && docker compose -f docker-compose.prod.yml -p hyperdraft logs --tail=80 hyperdraft"
  exit 1
fi

# --- The roguelike shelf: every game it lists is served whole, and runs are recorded ---
#
# /api/health says nothing about the games under /roguelike/<id>/: with the
# published folder not mounted the site has none, and the music and art can be
# missing while a page loads. scripts/roguelike/check-shelf.py runs in the
# container: every game that was live before is listed and served whole, a
# malformed run log chunk refused (400), and a check run's chunk stored and
# read back from the runlog service's volume; its file is deleted after. A game
# that is not served, or a run log route that does not record, fails the
# deploy; missing music or art is reported.
echo ">> Checking the roguelike shelf..."
SHELF_OK=1
REPORT="$("${SSH[@]}" "$SSH_HOST" "docker exec -i hyperdraft-hyperdraft-1 python3 - http://127.0.0.1:8030 ${ROGUELIKES}" < "${SCRIPT_DIR}/scripts/roguelike/check-shelf.py")" || SHELF_OK=0
printf '%s\n' "${REPORT}" | grep -v '^CHECK-RUN ' | sed 's/^/  /'
CHECK_RUN="$(printf '%s\n' "${REPORT}" | sed -n 's/^CHECK-RUN \(r-deploy-check-[0-9]*\)$/\1/p')"
if [ -n "${CHECK_RUN}" ]; then
  "${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && docker compose -f docker-compose.prod.yml -p hyperdraft exec -T runlog rm -f /app/runs/runlogs/${CHECK_RUN}.jsonl" || echo "  WARN: the check run ${CHECK_RUN} could not be deleted from the run store"
fi
if [ "${SHELF_OK}" != "1" ] || [ -z "${REPORT}" ]; then
  echo "ERROR: the API is up but the roguelike shelf is not served whole, or its runs are not recorded (above)."
  exit 1
fi

echo "=== Deploy successful! ==="
echo "URL: https://${SITE_NAME}"

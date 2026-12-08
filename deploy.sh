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
# session_manager.sessions is in-memory; ``docker compose up -d --build``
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
  STAGE="$(mktemp -d)"
  # art-runs/ (YARD's pictures, 3+ GB in Git LFS) is never shipped: the rsync
  # below excludes it and the host seeds its one frozen folder itself (make
  # seed-yard-art). Left in, git-lfs's smudge filter would write all of it
  # into the stage on every deploy.
  git -C "${SCRIPT_DIR}" archive "${DEPLOY_REF}" -- . ':(exclude)art-runs' | tar -x -C "${STAGE}"
  # GUARD (fail-closed): the staged tree must carry the expected commit's content
  # before anything ships — proves we deploy ${DEPLOY_REF}, not stale/working state.
  if ! diff -q <(git -C "${SCRIPT_DIR}" show "${DEPLOY_REF}:src/cards/set_registry.py") \
                "${STAGE}/src/cards/set_registry.py" >/dev/null 2>&1; then
    echo "  ERROR: staged tree does not match ${DEPLOY_REF} (${EXPECT_SHA:0:8}) — aborting"; exit 1
  fi
  echo "${EXPECT_SHA}" > "${STAGE}/DEPLOYED_SHA"   # traceability of what is live
  echo "  ✓ staged ${DEPLOY_REF} @ ${EXPECT_SHA:0:8} (guard passed)"
  SYNC_SRC="${STAGE}/"
  # The roguelikes are built here, not on the host: its shared disk had no room
  # for the build stage (2026-12-06). YARD_MUSIC=optional ships without a music
  # bed that could not be downloaded.
  echo ">> [3b/6] Building the roguelikes from ${DEPLOY_REF}..."
  "${SCRIPT_DIR}/scripts/roguelike/build-yard.sh" "${DEPLOY_REF}" "${STAGE}/roguelike"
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
# changes even if art is mid-sync.
echo ">> [4/6] Verifying art hydration..."
# Four Dollars' art (docker-compose.prod.yml's default HYPERDRAFT_YARD_ART_PATH)
# is made here as the deploy user if missing, so Docker never creates the
# mount point as root and `make seed-yard-art` can still write into it.
YARD_ART_DIR="${REMOTE_DIR}/art-runs/yard-noir/final/B-frozen-story3"
ART_STATUS="$("${SSH[@]}" "$SSH_HOST" "
  mkdir -p ${YARD_ART_DIR}
  card_art_count=\$(find ${REMOTE_DIR}/assets/card_art -type f -name '*.png' 2>/dev/null | head -10 | wc -l || echo 0)
  scp_art_count=\$(find ${REMOTE_DIR}/frontend/public/scp-art -type f -name '*.png' 2>/dev/null | head -10 | wc -l || echo 0)
  yard_art_count=\$(find ${YARD_ART_DIR} -type f -name '*.webp' 2>/dev/null | head -10 | wc -l || echo 0)
  echo \"card_art=\${card_art_count} scp_art=\${scp_art_count} yard_art=\${yard_art_count}\"
")"
echo "  ${ART_STATUS}"
if printf '%s' "$ART_STATUS" | grep -q 'card_art=0\|scp_art=0'; then
  echo "  WARN: art directory empty or missing. Run 'make seed-art' to hydrate."
fi
if printf '%s' "$ART_STATUS" | grep -q 'yard_art=0'; then
  echo "  WARN: Four Dollars' art is missing; the game draws every picture in code until 'make seed-yard-art'."
fi

# --- Step 5: migrate off systemd (one-shot, idempotent), then docker compose ---
echo ">> [5/6] Migrating off systemd (no-op if already migrated)..."
"${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && bash scripts/deploy/migrate_off_systemd.sh"

echo ">> Building and (re)starting docker compose..."
# --pull is omitted to keep base layer cached between deploys; rebuild from scratch with
# DOCKER_BUILD_FRESH=1 if a new base image is desired.
BUILD_FLAGS=""
if [ "${DOCKER_BUILD_FRESH:-0}" = "1" ]; then
  BUILD_FLAGS="--pull"
fi
"${SSH[@]}" "$SSH_HOST" "cd $REMOTE_DIR && docker compose -f docker-compose.prod.yml -p hyperdraft up -d --build ${BUILD_FLAGS}"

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

# --- The roguelike shelf: every game it lists is served whole ---
#
# /api/health says nothing about the games under /roguelike/<id>/: a build
# missing from the image falls through to the SPA (a blank page), and the
# music and art can be missing while the page loads. The games are the ones
# the shelf links to (frontend/src/roguelike/shelf.ts). A game that is not
# served fails the deploy; missing music or art is reported.
echo ">> Checking the roguelike shelf..."
ROGUELIKES="$(grep -o "href: '/roguelike/[^']*/'" "${SYNC_SRC}frontend/src/roguelike/shelf.ts" | sed "s|href: '/roguelike/||; s|/'||")"
SHELF_OK=1
for game in ${ROGUELIKES}; do
  REPORT="$("${SSH[@]}" "$SSH_HOST" "docker exec -i hyperdraft-hyperdraft-1 python3 - '${game}'" <<'PY'
import json, re, sys, urllib.request
game = sys.argv[1]
base = f"http://127.0.0.1:8030/roguelike/{game}/"
def get(path):
    with urllib.request.urlopen(base + path, timeout=10) as r:
        return r.read()
try:
    page = get("").decode()
    scripts = re.findall(r'src="\./(assets/[^"]+\.js)"', page)
    if not scripts:
        print(f"FAIL {game}: /roguelike/{game}/ is not the game's page (the build is missing from the image?)")
        sys.exit()
    for s in scripts:
        get(s)
    json.loads(get("save-format.json"))
    beds = json.loads(get("audio/index.json")).get("beds", {})
except Exception as e:
    print(f"FAIL {game}: {e}")
    sys.exit()
try:
    # Four Dollars draws in style B; a game in another style has no status here.
    art = json.loads(get("art/B/status.json")).get("real", {})
except Exception:
    art = None
print(f"OK {game}: page and scripts served; {len(beds)} music beds; {'no style-B' if art is None else len(art)} pictures")
if art == {}:
    print(f"WARN {game}: no art mounted, every picture is drawn in code until 'make seed-yard-art'")
PY
)" || REPORT="FAIL ${game}: the check could not run in the container"
  printf '%s\n' "${REPORT}" | sed 's/^/  /'
  case $'\n'"${REPORT}" in *$'\n'FAIL*) SHELF_OK=0 ;; esac
done
if [ "${SHELF_OK}" != "1" ]; then
  echo "ERROR: the API is up but a roguelike on the shelf is not served (above)."
  exit 1
fi

echo "=== Deploy successful! ==="
echo "URL: https://${SITE_NAME}"

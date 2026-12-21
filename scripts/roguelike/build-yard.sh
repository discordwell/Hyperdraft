#!/bin/bash
# Build the roguelike shelf from a committed ref into OUT (docs/yard/site/DESIGN.md 3.3), served by
# src/server/roguelike.py:
#
#   scripts/roguelike/build-yard.sh <ref> <out-dir>
#
# The shelf is every YARD game with a release pin at <ref>: yard/games/<id>/release.json, {commit, art, note}. A pin
# names the commit the site builds the game from, so a deploy made for any other reason never publishes a game's
# unfinished head. For each pin, the pinned commit's yard folder is copied out of git and its own
# `pnpm shelf:build --game <id>` builds the game into OUT/<id> (the steps travel with the game; nothing here names
# one). Its client is either a folder with its own build (the first game's) or a module the shell draws
# (yard/packages/core clientOf); shelf:build builds both, and here only a folder client gets the music cache. Then OUT/_runlog/server.mjs, the run log service bundled from <ref>, and OUT/games.json, the list the server,
# the front door and the deploy check read (games-json.mjs: it refuses two games with one id or save key, an id
# another game was formerly served under, and a run log format the service does not read).
#
# Why here and not in the Dockerfile (2026-12-06): the production host is a shared disk that was full; a Node 25 +
# ffmpeg build stage there needed about 2 GB more than it had. The image only copies the built files. Needs on this
# machine: git, node 25, pnpm (the version in yard/package.json), ffmpeg and unzip (music beds; tools/audio/music.ts).
#
# Music beds are downloaded once and kept in YARD_AUDIO_CACHE (default: this checkout's own
# yard/packages/client/node_modules/.cache/yard-audio). YARD_MUSIC=optional ships without a bed that could not be
# downloaded; by default a missing bed fails the build.
#
# A game's build is its pinned commit's, its art folder's and the settings' below, so it is kept in YARD_SHELF_CACHE
# (default: yard/shelf in the git folder every worktree shares) and a deploy builds only what a pin moved: seven games
# took over twenty minutes on a busy machine for a deploy that changed one (2026-12-21). YARD_SHELF_CACHE=off builds
# all of them anew. A build no deploy has used for 14 days goes.
set -euo pipefail
REF="${1:?usage: build-yard.sh <ref> <out-dir>}"
OUT="${2:?usage: build-yard.sh <ref> <out-dir>}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
YARD_MUSIC="${YARD_MUSIC:-required}"
CACHE="${YARD_AUDIO_CACHE:-${ROOT}/yard/packages/client/node_modules/.cache/yard-audio}"
WORK="$(mktemp -d)"
trap 'rm -rf "${WORK}"' EXIT

if [ -e "${OUT}" ] && [ -n "$(ls -A "${OUT}")" ]; then
  echo "ERROR: ${OUT} is not empty; the shelf is built into an empty folder" >&2
  exit 1
fi
mkdir -p "${OUT}" "${CACHE}"
KEEP="${YARD_SHELF_CACHE:-$(git -C "${ROOT}" rev-parse --path-format=absolute --git-common-dir)/yard/shelf}"
[ "${KEEP}" = off ] || mkdir -p "${KEEP}"
OUT="$(cd "${OUT}" && pwd)"

# The site's settings every game's client is built with: the title's kicker links back to the shelf
# (packages/client/src/run/Title.tsx), and runs are sent to `runlog` beside the page, which the site's server forwards
# to the run log service (packages/client/src/main.tsx).
export VITE_YARD_HOME=/roguelike/ VITE_YARD_HOME_LABEL="HYPERDRAFT / ROGUELIKE" VITE_YARD_RUNLOG=runlog

# The site's own parts at <ref>: the run log service and the list's assembler.
mkdir -p "${WORK}/site"
git -C "${ROOT}" archive "${REF}" -- yard scripts/roguelike | tar -x -C "${WORK}/site"
(cd "${WORK}/site/yard" && pnpm install --frozen-lockfile --silent && pnpm -s runlog:bundle --out "${OUT}/_runlog")

PINS="${WORK}/pins.jsonl"
: > "${PINS}"
json() { node -e 'const v=JSON.parse(require("fs").readFileSync(0,"utf8"))[process.argv[1]]; process.stdout.write(v == null ? "" : String(v))' "$1"; }
# The list's line for the pin at hand: when it was first committed (following a move; its place in history breaks a tie),
# and the pinned commit's date.
note_pin() {
  FIRST="$(git -C "${ROOT}" log --follow --format='%H %ct' "${REF}" -- "${PIN}" | tail -1)"
  PINNED="${FIRST#* } $(git -C "${ROOT}" rev-list --count "${FIRST%% *}")"
  DATE="$(git -C "${ROOT}" show -s --format=%cI "${COMMIT}")"
  git -C "${ROOT}" show "${REF}:${PIN}" | node -e '
    const p = JSON.parse(require("fs").readFileSync(0, "utf8"));
    const [id, commit, pinned, date] = process.argv.slice(1);
    console.log(JSON.stringify({ id, commit, art: p.art ?? null, note: p.note ?? null, pinned: pinned.split(" ").map(Number), date }));
  ' "${ID}" "${SHORT}" "${PINNED}" "${DATE}" >> "${PINS}"
}
for PIN in $(git -C "${ROOT}" ls-tree -r --name-only "${REF}" -- yard/games | grep -E '^yard/games/[a-z0-9][a-z0-9-]*/release\.json$' || true); do
  ID="$(basename "$(dirname "${PIN}")")"
  COMMIT="$(git -C "${ROOT}" show "${REF}:${PIN}" | json commit)"
  if [ -z "${COMMIT}" ] || ! git -C "${ROOT}" cat-file -e "${COMMIT}^{commit}" 2>/dev/null; then
    echo "ERROR: ${PIN} names commit '${COMMIT}', which this repository does not hold (git fetch origin)" >&2
    exit 1
  fi
  SHORT="$(git -C "${ROOT}" rev-parse --short=8 "${COMMIT}")"
  ART="$(git -C "${ROOT}" show "${REF}:${PIN}" | json art)"
  KEY="$(printf '%s\n' "$(git -C "${ROOT}" rev-parse "${COMMIT}")" "${ART}" "${VITE_YARD_HOME}" "${VITE_YARD_HOME_LABEL}" "${VITE_YARD_RUNLOG}" "${YARD_MUSIC}" | git hash-object --stdin)"
  KEPT="${KEEP}/${ID}-${SHORT}-${KEY:0:12}"
  if [ "${KEEP}" != off ] && [ -d "${KEPT}" ]; then
    echo ">> ${ID}: ${SHORT} as it was built before"
    touch "${KEPT}"
    cp -Rp "${KEPT}" "${OUT}/${ID}"
    note_pin
    continue
  fi
  echo ">> ${ID}: building ${SHORT}"
  G="${WORK}/game-${ID}"
  mkdir -p "${G}"
  git -C "${ROOT}" archive "${COMMIT}" -- yard docs/yard | tar -x -C "${G}"
  CLIENT="$(json client < "${G}/yard/games/${ID}/game.json")"
  if [ -n "${ART}" ] && [ -f "${G}/${CLIENT}" ]; then
    if [[ ! "$ART" =~ ^art-runs/[A-Za-z0-9_][A-Za-z0-9_./-]*$ || "/$ART/" == */../* ]]; then
      echo "ERROR: invalid art folder in ${PIN}" >&2
      exit 1
    fi
    git -C "${ROOT}" archive "${COMMIT}" -- "${ART}" | tar -x -C "${G}"
    if grep -rlq '^version https://git-lfs' "${G}/${ART}"; then
      echo "ERROR: ${ID} needs hydrated art for its Vite imports in ${ART}" >&2
      exit 1
    fi
  fi
  (
    cd "${G}/yard"
    pnpm install --frozen-lockfile --silent
    if [ -n "${CLIENT}" ] && [ -d "${G}/${CLIENT}" ]; then
      mkdir -p "${G}/${CLIENT}/node_modules/.cache"
      ln -sfn "${CACHE}" "${G}/${CLIENT}/node_modules/.cache/yard-audio"
    fi
    # The commit every run this build records names (vite.config.ts): a copy out of git has no .git to ask.
    VITE_YARD_COMMIT="${SHORT}" pnpm -s shelf:build --game "${ID}" --out "${OUT}/${ID}"
  )
  if [ -n "${CLIENT}" ] && [ -f "${G}/${CLIENT}/src/audio/beds.ts" ]; then
    node "${WORK}/site/scripts/roguelike/yard-beds-built.mjs" "${G}/${CLIENT}" "${YARD_MUSIC}"
  fi
  if [ "${KEEP}" != off ]; then
    rm -rf "${KEPT}.part"
    cp -Rp "${OUT}/${ID}" "${KEPT}.part"
    mv "${KEPT}.part" "${KEPT}"
  fi
  note_pin
  rm -rf "${G}"
done
[ "${KEEP}" = off ] || find "${KEEP}" -mindepth 1 -maxdepth 1 -mtime +14 -exec rm -rf {} +

node "${WORK}/site/scripts/roguelike/games-json.mjs" "${OUT}" "${PINS}"

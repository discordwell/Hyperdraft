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
# (yard/packages/core clientOf); shelf:build builds both, their music too. Then OUT/_runlog/server.mjs, the run log
# service bundled from <ref>, and OUT/games.json, the list the server, the shelf page and the deploy check read
# (games-json.mjs: it refuses two games with one id or save key, an id another game was formerly served under, and a run
# log format the service does not read).
#
# Why here and not in the Dockerfile (2026-12-06): the production host is a shared disk that was full; a Node 25 +
# ffmpeg build stage there needed about 2 GB more than it had. The image only copies the built files. Needs on this
# machine: git, node 25, pnpm (the version in yard/package.json), ffmpeg and unzip (music beds; tools/audio/music.ts).
#
# Music beds are downloaded once and kept in YARD_AUDIO_CACHE (default: this checkout's own
# yard/packages/client/node_modules/.cache/yard-audio), for every game: shelf:build makes a shell game's beds from it and
# says on lines of their own which it could not make, which holds nothing back; a folder client's own build finds it at
# its place in that client. For a folder client a missing bed fails the build, unless YARD_MUSIC=optional.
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
OUT="$(cd "${OUT}" && pwd)"
CACHE="$(cd "${CACHE}" && pwd)"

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
for PIN in $(git -C "${ROOT}" ls-tree -r --name-only "${REF}" -- yard/games | grep -E '^yard/games/[a-z0-9][a-z0-9-]*/release\.json$' || true); do
  ID="$(basename "$(dirname "${PIN}")")"
  COMMIT="$(git -C "${ROOT}" show "${REF}:${PIN}" | json commit)"
  if [ -z "${COMMIT}" ] || ! git -C "${ROOT}" cat-file -e "${COMMIT}^{commit}" 2>/dev/null; then
    echo "ERROR: ${PIN} names commit '${COMMIT}', which this repository does not hold (git fetch origin)" >&2
    exit 1
  fi
  SHORT="$(git -C "${ROOT}" rev-parse --short=8 "${COMMIT}")"
  echo ">> ${ID}: building ${SHORT}"
  G="${WORK}/game-${ID}"
  mkdir -p "${G}"
  git -C "${ROOT}" archive "${COMMIT}" -- yard docs/yard | tar -x -C "${G}"
  CLIENT="$(json client < "${G}/yard/games/${ID}/game.json")"
  ART="$(git -C "${ROOT}" show "${REF}:${PIN}" | json art)"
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
    VITE_YARD_COMMIT="${SHORT}" YARD_AUDIO_CACHE="${CACHE}" pnpm -s shelf:build --game "${ID}" --out "${OUT}/${ID}"
  )
  if [ -n "${CLIENT}" ] && [ -f "${G}/${CLIENT}/src/audio/beds.ts" ]; then
    node "${WORK}/site/scripts/roguelike/yard-beds-built.mjs" "${G}/${CLIENT}" "${YARD_MUSIC}"
  fi
  # When the pin was first committed (following a move; its place in history breaks a tie), and the pinned commit's date.
  FIRST="$(git -C "${ROOT}" log --follow --format='%H %ct' "${REF}" -- "${PIN}" | tail -1)"
  PINNED="${FIRST#* } $(git -C "${ROOT}" rev-list --count "${FIRST%% *}")"
  DATE="$(git -C "${ROOT}" show -s --format=%cI "${COMMIT}")"
  git -C "${ROOT}" show "${REF}:${PIN}" | node -e '
    const p = JSON.parse(require("fs").readFileSync(0, "utf8"));
    const [id, commit, pinned, date] = process.argv.slice(1);
    console.log(JSON.stringify({ id, commit, art: p.art ?? null, note: p.note ?? null, pinned: pinned.split(" ").map(Number), date }));
  ' "${ID}" "${SHORT}" "${PINNED}" "${DATE}" >> "${PINS}"
  rm -rf "${G}"
done

node "${WORK}/site/scripts/roguelike/games-json.mjs" "${OUT}" "${PINS}"

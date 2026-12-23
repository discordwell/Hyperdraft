#!/bin/bash
# Build roguelikes from a committed ref, each from the commit its release pin names, ready to publish:
#
#   scripts/roguelike/build-yard.sh <ref> <out-dir> <id>...
#
# A game's pin at <ref> is yard/games/<id>/release.json, {commit, art, note, news}: the commit the site's build of it is
# made from, so its unfinished head is never published. The pinned commit's yard folder is copied out of git and its own
# `pnpm shelf:build --game <id>` builds the game (the steps travel with the game; nothing here names one). Its client
# is either a folder with its own build (the first game's) or a module the shell draws (yard/packages/core clientOf);
# shelf:build builds both, and both take their music from one cache. OUT gets a folder a game:
#
#   OUT/<id>/build      the build (a link into the cache below, unless that is off)
#   OUT/<id>/pin.json   {id, commit (8 hex, as a run's header names it), art, note, news, date (the pinned commit's)}
#
# which is what scripts/roguelike/published.py describes and publish.sh copies to the site.
#
# Why here and not on the host (2026-12-06): the production host is a shared disk that was full; a Node 25 + ffmpeg
# build there needed about 2 GB more than it had. Needs on this machine: git, node 25, pnpm (the version in
# yard/package.json), ffmpeg and unzip (music beds; tools/audio/music.ts). A build already in the cache needs git and
# node alone.
#
# Music beds are downloaded once and kept in YARD_AUDIO_CACHE (default: this checkout's own
# yard/packages/client/node_modules/.cache/yard-audio). YARD_MUSIC=optional ships without a bed that could not be
# downloaded; by default a missing bed fails the build.
#
# Each script, style sheet and JSON file of a build is written once more beside itself pressed with brotli at its hardest
# (<file>.br, frontend/press.mjs), and the site's server sends that copy. What comes before a title is over a quarter
# smaller than as the proxy presses it: Last Train's 310 KB for 423, the Beast's 440 for 614 (2026-12-22).
#
# A game's build is its pinned commit's, its art folder's and the settings' below, so it is kept in YARD_SHELF_CACHE
# (default: yard/shelf in the git folder every worktree shares) and only a moved pin is built: seven games took over
# twenty minutes on a busy machine for a deploy that changed one (2026-12-21). YARD_SHELF_CACHE=off builds anew. A
# build nothing has used for 14 days goes.
set -euo pipefail
USAGE="usage: build-yard.sh <ref> <out-dir> <id>..."
REF="${1:?${USAGE}}"
OUT="${2:?${USAGE}}"
: "${3:?${USAGE}}"
shift 2
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
YARD_MUSIC="${YARD_MUSIC:-required}"
PRESS="${ROOT}/frontend/press.mjs"
CACHE="${YARD_AUDIO_CACHE:-${ROOT}/yard/packages/client/node_modules/.cache/yard-audio}"
WORK="$(mktemp -d)"
PART=""
trap 'rm -rf "${WORK}" "${PART}"' EXIT

KEEP="${YARD_SHELF_CACHE:-$(git -C "${ROOT}" rev-parse --path-format=absolute --git-common-dir)/yard/shelf}"
[ "${KEEP}" = off ] || mkdir -p "${KEEP}"
mkdir -p "${OUT}" "${CACHE}"
OUT="$(cd "${OUT}" && pwd)"
CACHE="$(cd "${CACHE}" && pwd)"

# The site's settings every game's client is built with: the title's kicker links back to the shelf
# (packages/client/src/run/Title.tsx), and runs are sent to `runlog` beside the page, which the site's server forwards
# to the run log service (packages/client/src/main.tsx).
export VITE_YARD_HOME=/roguelike/ VITE_YARD_HOME_LABEL="HYPERDRAFT / ROGUELIKE" VITE_YARD_RUNLOG=runlog

for ID in "$@"; do
  PIN="yard/games/${ID}/release.json"
  if [[ ! "${ID}" =~ ^[a-z0-9][a-z0-9-]*$ ]] || ! RELEASE="$(git -C "${ROOT}" show "${REF}:${PIN}" 2>/dev/null)"; then
    echo "ERROR: ${ID} has no release pin at ${REF} (yard/games/<id>/release.json)" >&2
    exit 1
  fi
  if [ -e "${OUT}/${ID}" ]; then
    echo "ERROR: ${OUT}/${ID} is there already" >&2
    exit 1
  fi
  { read -r COMMIT; read -r ART; read -r SAID; } < <(node -e '
    const p = JSON.parse(process.argv[1]);
    console.log(`${p.commit ?? ""}\n${p.art ?? ""}\n${JSON.stringify({ art: p.art ?? null, note: p.note ?? null, news: p.news ?? null }).slice(1)}`);
  ' "${RELEASE}")
  if [ -z "${COMMIT}" ] || ! THE_COMMIT="$(git -C "${ROOT}" show -s --abbrev=8 --format='%H %h %cI' "${COMMIT}^{commit}" 2>/dev/null)"; then
    echo "ERROR: ${PIN} names commit '${COMMIT}', which this repository does not hold (git fetch origin)" >&2
    exit 1
  fi
  read -r FULL SHORT DATE <<< "${THE_COMMIT}"
  mkdir "${OUT}/${ID}"
  printf '{"id":"%s","commit":"%s","date":"%s",%s\n' "${ID}" "${SHORT}" "${DATE}" "${SAID}" > "${OUT}/${ID}/pin.json"
  KEY="$(printf '%s\n' "${FULL}" "${ART}" "${VITE_YARD_HOME}" "${VITE_YARD_HOME_LABEL}" "${VITE_YARD_RUNLOG}" "${YARD_MUSIC}" "$(git hash-object "${PRESS}")" | git hash-object --stdin)"
  KEPT="${KEEP}/${ID}-${SHORT}-${KEY:0:12}"
  if [ "${KEEP}" != off ] && [ -d "${KEPT}" ]; then
    echo ">> ${ID}: ${SHORT} as it was built before"
    touch "${KEPT}"
    ln -s "${KEPT}" "${OUT}/${ID}/build"
    continue
  fi
  echo ">> ${ID}: building ${SHORT}"
  G="${WORK}/game-${ID}"
  mkdir -p "${G}"
  git -C "${ROOT}" archive "${COMMIT}" -- yard docs/yard | tar -x -C "${G}"
  CLIENT="$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).client ?? ""' "${G}/yard/games/${ID}/game.json")"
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
    # The commit every run this build records names (vite.config.ts): a copy out of git has no .git to ask. A shell game's
    # build makes its music itself and reads the cache by its name, so a fresh copy downloads no track again.
    VITE_YARD_COMMIT="${SHORT}" YARD_AUDIO_CACHE="${CACHE}" pnpm -s shelf:build --game "${ID}" --out "${OUT}/${ID}/build"
  )
  if [ -n "${CLIENT}" ] && [ -f "${G}/${CLIENT}/src/audio/beds.ts" ]; then
    node "${ROOT}/scripts/roguelike/yard-beds-built.mjs" "${G}/${CLIENT}" "${YARD_MUSIC}"
  fi
  node "${PRESS}" "${OUT}/${ID}/build"
  if [ "${KEEP}" != off ]; then
    # Named in one step, and only by the first of two that built it at once.
    PART="$(mktemp -d "${KEEP}/.part-XXXXXX")"
    cp -Rp "${OUT}/${ID}/build" "${PART}/build"
    perl -e 'exit !rename($ARGV[0], $ARGV[1])' "${PART}/build" "${KEPT}" || [ -d "${KEPT}" ]
    rm -rf "${PART}"
  fi
  rm -rf "${G}"
done
[ "${KEEP}" = off ] || find "${KEEP}" -mindepth 1 -maxdepth 1 -mtime +14 -exec rm -rf {} +

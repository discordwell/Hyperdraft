#!/bin/bash
# Build the roguelikes' run log service from a committed ref into OUT, for the site's image (docs/yard/site/DESIGN.md 4):
#
#   scripts/roguelike/build-runlog.sh <ref> <out-dir>
#
# OUT gets server.mjs (yard/tools/play-server/hosted.ts and what it uses, as one file for the image's Node, which cannot
# run TypeScript) and service.json, the run log formats it reads, which a publish checks a game's client against
# (published.py). It changes seldom, so it is kept beside the games' builds (YARD_SHELF_CACHE, build-yard.sh), by what
# it is made of. Needs git; to build it anew, node 25 and pnpm as well.
set -euo pipefail
REF="${1:?usage: build-runlog.sh <ref> <out-dir>}"
OUT="${2:?usage: build-runlog.sh <ref> <out-dir>}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "${WORK}"' EXIT
mkdir -p "${OUT}"
OUT="$(cd "${OUT}" && pwd)"

git -C "${ROOT}" cat-file -e "${REF}:yard/tools/play-server"
KEY="$(git -C "${ROOT}" ls-tree "${REF}" -- yard/tools/play-server yard/packages/protocol yard/packages/core yard/pnpm-lock.yaml | git hash-object --stdin)"
KEEP="${YARD_SHELF_CACHE:-$(git -C "${ROOT}" rev-parse --path-format=absolute --git-common-dir)/yard/shelf}"
KEPT="${KEEP}/_runlog-${KEY:0:12}"
if [ "${KEEP}" = off ] || [ ! -d "${KEPT}" ]; then
  git -C "${ROOT}" archive "${REF}" -- yard | tar -x -C "${WORK}"
  (cd "${WORK}/yard" && pnpm install --frozen-lockfile --silent && pnpm -s runlog:bundle --out "${WORK}/made")
  if [ "${KEEP}" = off ]; then
    KEPT="${WORK}/made"
  else
    mkdir -p "${KEEP}"
    PART="$(mktemp -d "${KEEP}/.part-XXXXXX")"
    cp -R "${WORK}/made" "${PART}/made"
    perl -e 'exit !rename($ARGV[0], $ARGV[1])' "${PART}/made" "${KEPT}" || [ -d "${KEPT}" ]
    rm -rf "${PART}"
  fi
fi
touch "${KEPT}"
cp "${KEPT}/server.mjs" "${KEPT}/service.json" "${OUT}/"

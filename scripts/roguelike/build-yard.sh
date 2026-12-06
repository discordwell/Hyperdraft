#!/bin/bash
# Build the roguelike shelf's games (the YARD browser client, Four Dollars) on the deploying
# machine, from a committed ref, into OUT (one folder per game, served by src/server/roguelike.py).
#
#   scripts/roguelike/build-yard.sh <ref> <out-dir>
#
# Why here and not in the Dockerfile (2026-12-06): the production host is a shared 96 GB disk
# that was full; a Node 25 + ffmpeg build stage there needed about 2 GB more than it had, and two
# deploys failed with "No space left on device" while the old container kept serving. The image
# now only copies the built files. Needs on this machine: git, node 25, pnpm (the version in
# yard/package.json), ffmpeg and unzip (music beds; tools/audio/music.ts).
#
# Music beds are downloaded once and kept in YARD_AUDIO_CACHE (default: this checkout's own
# yard/packages/client/node_modules/.cache/yard-audio). YARD_MUSIC=optional ships without a bed
# that could not be downloaded; by default a missing bed fails the build.
set -euo pipefail
REF="${1:?usage: build-yard.sh <ref> <out-dir>}"
OUT="${2:?usage: build-yard.sh <ref> <out-dir>}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
YARD_MUSIC="${YARD_MUSIC:-required}"
CACHE="${YARD_AUDIO_CACHE:-${ROOT}/yard/packages/client/node_modules/.cache/yard-audio}"
WORK="$(mktemp -d)"
trap 'rm -rf "${WORK}"' EXIT

git -C "${ROOT}" archive "${REF}" -- yard docs/yard scripts/roguelike | tar -x -C "${WORK}"
cd "${WORK}/yard"
pnpm install --frozen-lockfile --silent
mkdir -p "${CACHE}" packages/client/node_modules/.cache
ln -s "${CACHE}" packages/client/node_modules/.cache/yard-audio
# VITE_YARD_HOME turns the title's "HYPERDRAFT YARD" kicker into the link back to the shelf
# (yard/packages/client/src/run/Title.tsx); the client's own builds leave it unset.
export VITE_YARD_HOME=/roguelike/ VITE_YARD_HOME_LABEL="HYPERDRAFT / ROGUELIKE"
pnpm -s wiki:build
pnpm -s client:build
test -f packages/client/dist/index.html
test -f packages/client/dist/wiki/index.html
test -f packages/client/dist/save-format.json
node "${WORK}/scripts/roguelike/yard-beds-built.mjs" packages/client "${YARD_MUSIC}"
rm -rf "${OUT}/four-dollars"
mkdir -p "${OUT}"
cp -R packages/client/dist "${OUT}/four-dollars"
echo "built four-dollars from ${REF} into ${OUT}/four-dollars ($(du -sh "${OUT}/four-dollars" | cut -f1))"

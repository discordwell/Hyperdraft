#!/bin/bash
# The production site on this machine, for the roguelike shelf's tests (docs/yard/site/DESIGN.md 7): a committed ref
# staged as deploy.sh stages it, every roguelike it pins published into the stage by publish.sh, and
# docker-compose.prod.yml started as the compose project yard-site-test by deploy.sh's own step 5 (scripts/deploy/compose-up.sh, from the stage), with its port
# published on 127.0.0.1:${YARD_SITE_PORT:-8130}. The art folders are empty, or YARD_SITE_ART_RUNS names an art-runs
# folder to mount read-only as the host's. Nothing is deployed and no host is reached.
#
#   scripts/roguelike/local-site.sh up [REF]          stage REF (default HEAD), build, start, check (check-shelf.py)
#   scripts/roguelike/local-site.sh publish <id>...   publish.sh to the running site, from REF's pins (YARD_SITE_REF, default HEAD)
#   scripts/roguelike/local-site.sh start             start the staged images without building (`up --no-build`), check
#   scripts/roguelike/local-site.sh check             check-shelf.py against the running site
#   scripts/roguelike/local-site.sh down [--volumes]  stop it; --volumes also deletes its run store and its images
#
# COMPOSE_BUILD_TIMEOUT and COMPOSE_UP_TIMEOUT limit step 5 as on the host. On the maintainer's Mac the Colima daemon
# never answers a build that uses node:20-slim, though it exports and names the images (docs/yard/site/site2-main.notes.md):
# `up` then stops at the build's limit with the old containers untouched, and `start` runs the images it named.
#
# The run store is the project's own volume (yard-site-test_hyperdraft-yard-runs); copy it with
#   YARD_SITE_PROJECT=yard-site-test scripts/roguelike/fetch-runs.sh --local DIR   (run from the stage: see below)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PROJECT=yard-site-test
PORT="${YARD_SITE_PORT:-8130}"
STATE="${TMPDIR:-/tmp}/yard-site-test.stage"

FILES=(-f docker-compose.prod.yml -f .local-site.yml -p "${PROJECT}")

# Runs a command in the stage with the settings the host's .env would give compose, less the art.
in_stage() {
  local stage
  stage="$(cat "${STATE}")"
  (cd "${stage}" && HYPERDRAFT_CARD_ART_PATH="${stage}/.empty/card_art" HYPERDRAFT_SCP_ART_PATH="${stage}/.empty/scp-art" \
    HYPERDRAFT_YARD_ART_RUNS_PATH="${YARD_SITE_ART_RUNS:-${stage}/.empty/art-runs}" "$@")
}

compose() { in_stage docker compose "${FILES[@]}" "$@"; }

publish() { PUBLISH_TO="$(cat "${STATE}")/storage/roguelike" YARD_MUSIC="${YARD_MUSIC:-optional}" "${ROOT}/scripts/roguelike/publish.sh" "$@"; }

started() {
  for _ in $(seq 1 90); do
    curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/api/health" 2>/dev/null && break
    sleep 2
  done
  check
  echo "site: http://127.0.0.1:${PORT}/roguelike   stage: $(cat "${STATE}")"
}

check() {
  python3 "${ROOT}/scripts/roguelike/check-shelf.py" "http://127.0.0.1:${PORT}" | tee "${TMPDIR:-/tmp}/yard-site-test.check"
  local run
  run="$(sed -n 's/^CHECK-RUN \(r-deploy-check-[0-9]*\)$/\1/p' "${TMPDIR:-/tmp}/yard-site-test.check")"
  [ -z "${run}" ] || compose exec -T runlog rm -f "/app/runs/runlogs/${run}.jsonl"
}

case "${1:-}" in
  up)
    REF="${2:-HEAD}"
    STAGE="$(mktemp -d)"
    echo "${STAGE}" > "${STATE}"
    # As deploy.sh stages a ref, less the art the compose file binds from elsewhere (empty here).
    git -C "${ROOT}" archive "${REF}" -- . ':(exclude)art-runs' ':(exclude)assets/card_art' ':(exclude)frontend/public/scp-art' | tar -x -C "${STAGE}"
    mkdir -p "${STAGE}/.empty/card_art" "${STAGE}/.empty/scp-art" "${STAGE}/.empty/art-runs"
    cat > "${STAGE}/.local-site.yml" <<YML
services:
  hyperdraft:
    ports: !override
      - "127.0.0.1:${PORT}:8030"
YML
    "${ROOT}/scripts/roguelike/build-runlog.sh" "${REF}" "${STAGE}/roguelike/_runlog"
    mkdir -p "${STAGE}/storage/roguelike"
    PUBLISH_REF="${REF}" PUBLISH_SITE=none publish --all
    COMPOSE_SITE="http://127.0.0.1:${PORT}" in_stage bash scripts/deploy/compose-up.sh "${FILES[@]}"
    started
    ;;
  start)
    [ -f "${STATE}" ] || { echo "no local site is staged: local-site.sh up first"; exit 1; }
    compose up -d --no-build
    started
    ;;
  check) check ;;
  publish)
    shift
    PUBLISH_REF="${YARD_SITE_REF:-HEAD}" PUBLISH_SITE="http://127.0.0.1:${PORT}" publish "$@"
    ;;
  down)
    [ -f "${STATE}" ] || { echo "no local site is up"; exit 0; }
    if [ "${2:-}" = "--volumes" ]; then compose down --volumes --rmi local; else compose down; fi
    rm -rf "$(cat "${STATE}")" "${STATE}"
    ;;
  *)
    echo "usage: local-site.sh up [REF] | publish <id>... | start | check | down [--volumes]" >&2
    exit 2
    ;;
esac

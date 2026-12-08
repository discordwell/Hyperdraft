#!/bin/bash
# The production site on this machine, for the roguelike shelf's tests (docs/yard/site/DESIGN.md 7): a committed ref
# staged as deploy.sh stages it, the shelf built by build-yard.sh, and docker-compose.prod.yml started as the compose
# project yard-site-test, with its port published on 127.0.0.1:${YARD_SITE_PORT:-8130} and empty art folders mounted.
# Nothing is deployed and no host is reached.
#
#   scripts/roguelike/local-site.sh up [REF]          stage REF (default HEAD), build, start, check (check-shelf.py)
#   scripts/roguelike/local-site.sh check             check-shelf.py against the running site
#   scripts/roguelike/local-site.sh down [--volumes]  stop it; --volumes also deletes its run store
#
# The run store is the project's own volume (yard-site-test_hyperdraft-yard-runs); copy it with
#   YARD_SITE_PROJECT=yard-site-test scripts/roguelike/fetch-runs.sh --local DIR   (run from the stage: see below)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PROJECT=yard-site-test
PORT="${YARD_SITE_PORT:-8130}"
STATE="${TMPDIR:-/tmp}/yard-site-test.stage"

compose() {
  local stage
  stage="$(cat "${STATE}")"
  (cd "${stage}" && HYPERDRAFT_CARD_ART_PATH="${stage}/.empty/card_art" HYPERDRAFT_SCP_ART_PATH="${stage}/.empty/scp-art" \
    HYPERDRAFT_YARD_ART_RUNS_PATH="${stage}/.empty/art-runs" \
    docker compose -f docker-compose.prod.yml -f .local-site.yml -p "${PROJECT}" "$@")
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
    YARD_MUSIC="${YARD_MUSIC:-optional}" "${ROOT}/scripts/roguelike/build-yard.sh" "${REF}" "${STAGE}/roguelike"
    compose up -d --build
    for _ in $(seq 1 90); do
      curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/api/health" 2>/dev/null && break
      sleep 2
    done
    check
    echo "site: http://127.0.0.1:${PORT}/roguelike   stage: ${STAGE}"
    ;;
  check) check ;;
  down)
    [ -f "${STATE}" ] || { echo "no local site is up"; exit 0; }
    if [ "${2:-}" = "--volumes" ]; then compose down --volumes --rmi local; else compose down; fi
    rm -rf "$(cat "${STATE}")" "${STATE}"
    ;;
  *)
    echo "usage: local-site.sh up [REF] | check | down [--volumes]" >&2
    exit 2
    ;;
esac

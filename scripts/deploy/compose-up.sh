#!/usr/bin/env bash
# deploy.sh's step 5 on the machine that runs the site: build the images, then replace the containers, each under a
# time limit, and say plainly what runs afterwards. scripts/roguelike/local-site.sh runs the same script, so its path
# is proved on this machine before a deploy.
#
#   bash scripts/deploy/compose-up.sh <compose args...>      e.g. -f docker-compose.prod.yml -p hyperdraft
#
# Building first, apart from `up`: a build that fails or runs out of time replaces nothing, so the old site is still
# up and the message says so. `up --no-build` then only swaps containers. On this machine `up -d --build` hung twice
# after both images were built (docs/yard/site/CHECK.md), leaving the maintainer to guess what ran; whatever stops
# here, the last lines say which site container runs: the old one, a new one, or none.
#
# Settings (environment): COMPOSE_BUILD_TIMEOUT (seconds, default 1800), COMPOSE_UP_TIMEOUT (default 300),
# DOCKER_BUILD_FRESH=1 (build with --pull), COMPOSE_SERVICE (the site's service, default hyperdraft).
set -euo pipefail
[ $# -gt 0 ] || { echo "usage: compose-up.sh <compose args...>" >&2; exit 2; }
BUILD_TIMEOUT="${COMPOSE_BUILD_TIMEOUT:-1800}"
UP_TIMEOUT="${COMPOSE_UP_TIMEOUT:-300}"
SERVICE="${COMPOSE_SERVICE:-hyperdraft}"
DOCKER="${DOCKER:-docker}"

# Runs a command for at most SECONDS: SIGTERM, then SIGKILL 10 s later. Exit 124 when the time ran out. Perl, not
# coreutils' timeout, so the same script runs on the host and on a Mac.
limit() {
  perl -MPOSIX=:sys_wait_h -e '
    my $secs = shift;
    my $pid = fork() // die "fork: $!";
    if ($pid == 0) { exec @ARGV or die "exec $ARGV[0]: $!" }
    local $SIG{ALRM} = sub {
      kill "TERM", $pid;
      for (1 .. 20) { exit 124 if waitpid($pid, WNOHANG) > 0; select(undef, undef, undef, 0.5) }
      kill "KILL", $pid;
      waitpid($pid, 0);
      exit 124;
    };
    alarm $secs;
    waitpid($pid, 0);
    exit($? & 127 ? 128 + ($? & 127) : $? >> 8);
  ' "$@"
}

site() { "${DOCKER}" compose "$@" ps -q "${SERVICE}" 2>/dev/null | head -1; }

# What runs now, against the container that ran before: the old site, a new one, or none.
report() {
  local before="$1" now running
  now="$(site "${ARGS[@]}")"
  running=""
  [ -n "${now}" ] && running="$("${DOCKER}" inspect -f '{{.State.Running}}' "${now}" 2>/dev/null || true)"
  if [ -n "${now}" ] && [ "${running}" = "true" ] && [ "${now}" = "${before}" ]; then
    echo "  The old site is still up: its container (${now:0:12}) was not replaced."
  elif [ -n "${now}" ] && [ "${running}" = "true" ]; then
    echo "  A new site container (${now:0:12}) is running in place of the old one."
  else
    echo "  No site container is running: the site is down. Start it with: docker compose ${ARGS[*]} up -d --no-build"
  fi
  "${DOCKER}" compose "${ARGS[@]}" ps --format '  {{.Service}}: {{.State}} ({{.Status}}), created {{.CreatedAt}}' 2>/dev/null || true
}

ARGS=("$@")
BEFORE="$(site "${ARGS[@]}")"
PULL=()
[ "${DOCKER_BUILD_FRESH:-0}" = "1" ] && PULL=(--pull)

echo "  Building the images (at most ${BUILD_TIMEOUT} s)..."
status=0
limit "${BUILD_TIMEOUT}" "${DOCKER}" compose "${ARGS[@]}" build "${PULL[@]+"${PULL[@]}"}" || status=$?
if [ "${status}" -ne 0 ]; then
  if [ "${status}" -eq 124 ]; then
    echo "ERROR: the image build did not finish in ${BUILD_TIMEOUT} s and was stopped. Nothing was replaced."
  else
    echo "ERROR: the image build failed (exit ${status}). Nothing was replaced."
  fi
  report "${BEFORE}"
  exit 1
fi

echo "  Starting the new containers (at most ${UP_TIMEOUT} s)..."
status=0
limit "${UP_TIMEOUT}" "${DOCKER}" compose "${ARGS[@]}" up -d --no-build || status=$?
if [ "${status}" -ne 0 ]; then
  if [ "${status}" -eq 124 ]; then
    echo "ERROR: docker compose up did not finish in ${UP_TIMEOUT} s and was stopped."
  else
    echo "ERROR: docker compose up failed (exit ${status})."
  fi
  report "${BEFORE}"
  exit 1
fi
report "${BEFORE}"

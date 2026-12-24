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
# Before anything is built it checks that the roguelikes stay up: the new container serves the folder storage/roguelike
# and has no games of its own, so that folder must hold every game the site shows now (scripts/roguelike/published.py
# `ready`). deploy.sh asks the same earlier. It is asked here too because this file comes with the tree that is
# deployed: a deploy started from an older checkout, whose deploy.sh knows nothing of it, stops here.
#
# Asking which container runs (`compose ps`, `inspect`) is limited too: a daemon that does not answer stops the step
# before anything is built, with a message that says so (the site2 check, 2026-12-08: unlimited, it hung for good and
# printed nothing).
#
# It clears the images this site's earlier deploys left before it builds, and ends with the room left on the disk (room.sh).
#
# Settings (environment): COMPOSE_BUILD_TIMEOUT (seconds, default 1800), COMPOSE_UP_TIMEOUT (default 300),
# COMPOSE_PS_TIMEOUT (default 30), DOCKER_BUILD_FRESH=1 (build with --pull), COMPOSE_SERVICE (the site's service,
# default hyperdraft), COMPOSE_SITE (where the site answers on this machine, default http://127.0.0.1:8030).
set -euo pipefail
[ $# -gt 0 ] || { echo "usage: compose-up.sh <compose args...>" >&2; exit 2; }
BUILD_TIMEOUT="${COMPOSE_BUILD_TIMEOUT:-1800}"
UP_TIMEOUT="${COMPOSE_UP_TIMEOUT:-300}"
PS_TIMEOUT="${COMPOSE_PS_TIMEOUT:-30}"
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

# The site's container id (empty: none), or "?" when docker did not answer in PS_TIMEOUT seconds.
site() {
  local out status=0
  out="$(limit "${PS_TIMEOUT}" "${DOCKER}" compose "$@" ps -q "${SERVICE}" 2>/dev/null)" || status=$?
  if [ "${status}" -eq 124 ]; then echo "?"; else printf '%s\n' "${out}" | head -1; fi
}

# What runs now, against the container that ran before: the old site, a new one, or none.
report() {
  local before="$1" now running
  now="$(site "${ARGS[@]}")"
  if [ "${now}" = "?" ]; then
    echo "  docker did not answer in ${PS_TIMEOUT} s, so which site container runs is not known. Look with: docker compose ${ARGS[*]} ps"
    return 0
  fi
  running=""
  [ -n "${now}" ] && running="$(limit "${PS_TIMEOUT}" "${DOCKER}" inspect -f '{{.State.Running}}' "${now}" 2>/dev/null || true)"
  if [ -n "${now}" ] && [ "${running}" = "true" ] && [ "${now}" = "${before}" ]; then
    echo "  The old site is still up: its container (${now:0:12}) was not replaced."
  elif [ -n "${now}" ] && [ "${running}" = "true" ]; then
    echo "  A new site container (${now:0:12}) is running in place of the old one."
  else
    echo "  No site container is running: the site is down. Start it with: docker compose ${ARGS[*]} up -d --no-build"
  fi
  limit "${PS_TIMEOUT}" "${DOCKER}" compose "${ARGS[@]}" ps --format '  {{.Service}}: {{.State}} ({{.Status}}), created {{.CreatedAt}}' 2>/dev/null || true
}

if ! python3 scripts/roguelike/published.py ready storage/roguelike "${COMPOSE_SITE:-http://127.0.0.1:8030}" > /dev/null; then
  echo "ERROR: the new site would lose a roguelike or set it back (above). Nothing was built or replaced: the site runs as it did before this step."
  echo "  Run scripts/roguelike/first-switch.sh from an up-to-date checkout, then deploy again."
  exit 1
fi

ARGS=("$@")
BEFORE="$(site "${ARGS[@]}")"
if [ "${BEFORE}" = "?" ]; then
  echo "ERROR: docker did not answer (compose ps) in ${PS_TIMEOUT} s. Nothing was built or replaced: the site runs as it did before this step."
  exit 1
fi
PULL=()
[ "${DOCKER_BUILD_FRESH:-0}" = "1" ] && PULL=(--pull)

# A deploy takes the names from the images of the one before it, and those stay on the disk without a name. This site's
# own, known by the project compose writes on what it builds, go before the next build; no other project's are touched,
# and none that a container runs (2026-12-24: the host had under 2 GB left, and the last check of a deploy failed on it).
PROJECT=hyperdraft
for ((i = 0; i < ${#ARGS[@]} - 1; i++)); do [ "${ARGS[i]}" = -p ] && PROJECT="${ARGS[i + 1]}"; done
echo "  Clearing the images earlier deploys of ${PROJECT} left behind..."
{ limit 120 "${DOCKER}" image prune -f --filter "label=com.docker.compose.project=${PROJECT}" 2>/dev/null || true; } | tail -1 | sed 's/^/  /'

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
bash scripts/deploy/room.sh || true

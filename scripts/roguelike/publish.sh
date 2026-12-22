#!/bin/bash
# Publish roguelikes on the site: seconds, no deploy, no restart, and nobody's game is touched.
#
#   scripts/roguelike/publish.sh <id>...        each game as main's pin names it (yard/games/<id>/release.json)
#   scripts/roguelike/publish.sh --all          every pinned game
#   scripts/roguelike/publish.sh --back <id>    the version before is live again (twice: the later one again)
#   scripts/roguelike/publish.sh --off <id>     the game leaves the shelf
#   scripts/roguelike/publish.sh --live         what is live
#
# For each game: its build, made here or taken from the cache (build-yard.sh); a copy of it beside the live one on the
# host, of which only the files that changed travel; one step that checks the copy whole and names it live
# (published.py); then the page, its scripts, its wiki and its questions, read back from the site as a visitor gets
# them. A page a player has open goes on: the version it came from stays for some days (src/server/shelf.py).
# One game that fails leaves the others to go on, and what was live of it live.
#
# The host and its folder are deploy.sh's own (its SSH_HOST=, REMOTE_DIR= and SITE_NAME= lines, which DEPLOY_SSH_HOST
# and DEPLOY_REMOTE_PATH override as for a deploy), so no host is written anywhere else. Other settings:
#   PUBLISH_REF    whose pins (default origin/main, fetched first)
#   PUBLISH_TO     the published folder: host:/folder, or a folder on this machine (the tests, local-site.sh)
#   PUBLISH_SITE   where to read it back; "none" does not
#   and build-yard.sh's YARD_MUSIC and YARD_SHELF_CACHE
#
# The first game's client reads its pictures from the host's art-runs. When its pin names a folder that is not whole
# there, this seeds it first (make seed-yard-art); YARD_ART=optional publishes without.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HERE="${ROOT}/scripts/roguelike"
eval "$(grep -E '^(SSH_HOST|REMOTE_DIR|SITE_NAME)=' "${ROOT}/deploy.sh")"
REF="${PUBLISH_REF:-origin/main}"
TO="${PUBLISH_TO:-${SSH_HOST}:${REMOTE_DIR}/storage/roguelike}"
SITE="${PUBLISH_SITE:-https://${SITE_NAME}}"
HOST=""
SHELF="$(case "${TO}" in /*) echo "${TO}" ;; *) echo "${PWD}/${TO}" ;; esac)"
if [[ "${TO}" =~ ^([^/:]+):(/.*)$ ]]; then
  HOST="${BASH_REMATCH[1]}"
  SHELF="${BASH_REMATCH[2]}"
fi

WORK="$(mktemp -d "${TMPDIR:-/tmp}/yard-publish.XXXXXX")"
# One ssh connection for the whole run. Its socket's path must be short, which TMPDIR's on a Mac is not.
PIPE="$(mktemp -d /tmp/yp.XXXXXX)"
SSH="ssh -o BatchMode=yes -o ConnectTimeout=10 -o ControlMaster=auto -o ControlPath=${PIPE}/c -o ControlPersist=60"
trap '[ -z "${HOST}" ] || ${SSH} -O exit "${HOST}" >/dev/null 2>&1 || true; rm -rf "${WORK}" "${PIPE}"' EXIT

# A command on the machine that holds the published folder. The arguments are ids, versions and paths of our own.
there() { if [ -n "${HOST}" ]; then ${SSH} "${HOST}" "$(printf '%q ' "$@")"; else "$@"; fi; }
step() { there python3 - "$@" < "${HERE}/published.py"; }

fetch() {
  case "${REF}" in
    origin/*) git -C "${ROOT}" fetch --quiet origin "${REF#origin/}" || { echo "ERROR: main could not be fetched, so its pins are not known (PUBLISH_REF=<ref> publishes a ref of this repository's)" >&2; return 1; } ;;
  esac
  FETCHED="${SECONDS}"
  # The commit REF names now: another session's fetch moves origin/main in every worktree, at any moment.
  AT="$(git -C "${ROOT}" rev-parse "${REF}^{commit}")"
}
pin() { git -C "${ROOT}" show "${AT}:yard/games/$1/release.json" 2>/dev/null || true; }

# The pinned games in the order their pins were first committed, so a new shelf's No. 01 is the first released.
pinned() {
  { git -C "${ROOT}" log --reverse --no-renames --diff-filter=A --format= --name-only "${AT}" -- 'yard/games/*/release.json'
    git -C "${ROOT}" ls-tree -r --name-only "${AT}" -- yard/games; } |
    sed -nE 's,^yard/games/([a-z0-9][a-z0-9-]*)/release\.json$,\1,p' | awk '!seen[$0]++' |
    while read -r id; do if git -C "${ROOT}" cat-file -e "${AT}:yard/games/${id}/release.json" 2>/dev/null; then echo "${id}"; fi; done
}

# The art folder the client of $1 reads as it starts, whole on the host before the version that names it is live.
art() {
  local folder files
  folder="$(python3 -c 'import json, sys; print((json.load(open(sys.argv[1]))["row"]["art"] or {}).get("folder", ""))' "${WORK}/$1/version.json")"
  if [ -z "${folder}" ] || [ -z "${HOST}" ]; then return 0; fi
  files="$(git -C "${ROOT}" ls-tree -r --name-only "${AT}" -- "${folder}" | wc -l | tr -d ' ')"
  there sh -s -- "${REMOTE_DIR}" "${folder}" "${files}" < "${HERE}/check-art.sh" && return 0
  [ "${YARD_ART:-required}" != optional ] || return 0
  make -s -C "${ROOT}" seed-yard-art YARD_ART_REF="${AT}" YARD_ART_DIRS="${folder}" SSH_HOST="${HOST}" REMOTE_DIR="${REMOTE_DIR}"
  there sh -s -- "${REMOTE_DIR}" "${folder}" "${files}" < "${HERE}/check-art.sh"
}

publish() {
  local id="$1" began="${SECONDS}" from version begun copy base
  from="$(pin "${id}")"
  "${HERE}/build-yard.sh" "${AT}" "${WORK}" "${id}"
  version="$(python3 "${HERE}/published.py" describe "${WORK}/${id}/build" "${WORK}/${id}/pin.json" "${WORK}/${id}")"
  art "${id}"
  begun="$(step begin "${SHELF}" "${id}" "${version}")"
  copy="-"
  if [ "${begun}" != have ]; then
    read -r _ copy base <<< "${begun}"
    # By content, not by time: a file the live version has under the same name is linked to it, not sent.
    rsync -rLz --checksum --exclude=/pin.json ${HOST:+-e "${SSH}"} $([ "${base}" = - ] || echo "--link-dest=${base}/") \
      "${WORK}/${id}/" "${HOST:+${HOST}:}${copy}/"
  fi
  # A build can take minutes. If main's pin moved meanwhile, a publish of the later one may be live already.
  if [ $((SECONDS - FETCHED)) -gt 20 ]; then
    fetch
    if [ "$(pin "${id}")" != "${from}" ]; then
      echo "ERROR: main's pin of ${id} moved while this was on its way: nothing was switched. Publish it again." >&2
      return 1
    fi
  fi
  step take "${SHELF}" "${id}" "${version}" "${copy}" "${REMOTE_DIR}/roguelike/_runlog/service.json"
  echo "   live: ${id} ${version}"
  if [ "${SITE}" != none ]; then
    python3 "${HERE}/published.py" prove "${SITE}" "${WORK}/${id}" | sed 's/^/   proved: /'
  fi
  echo "   ${id} took $((SECONDS - began)) s"
}

usage() { sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }
case "${1:-}" in
  --back)
    [ $# -eq 2 ] || usage
    VERSION="$(step back "${SHELF}" "$2")"
    if [ "${SITE}" != none ]; then python3 "${HERE}/published.py" shown "${SITE}" "$2" "${VERSION}"; fi
    step state "${SHELF}"
    echo "main's pin did not move: the next publish of $2 makes the pinned version live again"
    exit 0 ;;
  --off)
    [ $# -eq 2 ] || usage
    step off "${SHELF}" "$2"
    step state "${SHELF}"
    exit 0 ;;
  --live) step state "${SHELF}"; exit 0 ;;
  --all) [ $# -eq 1 ] || usage; fetch; IDS="$(pinned)" ;;
  "" | -*) usage ;;
  *) fetch; IDS="$*" ;;
esac

FAILED=""
for ID in ${IDS}; do
  # Its own shell, so that the first step that fails ends this game's publish and not the others'.
  set +e
  (set -e; publish "${ID}")
  [ $? -eq 0 ] || FAILED="${FAILED} ${ID}"
  set -e
done
step state "${SHELF}"
if [ -n "${FAILED}" ]; then
  echo "ERROR: not published, or not proved:${FAILED} (above)" >&2
  exit 1
fi

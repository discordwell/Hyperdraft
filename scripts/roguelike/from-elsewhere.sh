#!/bin/bash
# A game's files from a second, faster place, while its page stays on the site (from-elsewhere.mjs says why and how):
#
#   scripts/roguelike/from-elsewhere.sh pack <id>...           lays out what is to be sent there: a folder a game, named below
#   scripts/roguelike/from-elsewhere.sh in   <id> <address>    proves that the files are there and has the live page take them there
#   scripts/roguelike/from-elsewhere.sh out  <id>              the live page takes everything from the site again
#   scripts/roguelike/from-elsewhere.sh live                   which games take their files from where
#
# In between, whoever holds the login of the other place sends the folder `pack` names there, whole; nothing here signs in to
# anything. <address> is the project's: https://<project>/. A game is published as always, and `pack`, sending and `in` follow:
# each new version of a game begins with a page that takes everything from the site.
#
# All of it is about the version that is live, whatever main's pin says meanwhile. `in` publishes that same build once more with
# three files changed (index.html, build.json, importmap.json), as a version of its own: seconds, no restart, no build, and the
# files that did not change are linked and not sent. `out` names the version before it live again; so does publish.sh --back,
# straight after an `in`. Neither touches a page a player has open.
#
# Which host and folder: there.sh. Other settings:
#   ELSEWHERE          where `pack` lays the folders (default: yard/elsewhere in the git folder every worktree shares)
#   ELSEWHERE_KEEP     how many builds of a game stay there, for the pages still open on them (20)
#   PUBLISH_SITE       where to read the page back; "none" does not
#   YARD_SHELF_CACHE   build-yard.sh's: a file of the live build that lies there is not fetched from the host
set -euo pipefail
. "$(dirname "$0")/there.sh"
MJS="${HERE}/from-elsewhere.mjs"
COMMON="$(git -C "${ROOT}" rev-parse --path-format=absolute --git-common-dir)/yard"
OUT="${ELSEWHERE:-${COMMON}/elsewhere}"
CACHE="${YARD_SHELF_CACHE:-${COMMON}/shelf}"

usage() { sed -n '4,7p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }

# The versions of $1 on the host: the live one, then those before it, newest first; each with where its page takes its files.
# --all: the live one of every game.
versions() {
  there python3 -c '
import json, re, sys
from pathlib import Path
shelf, asked = Path(sys.argv[1]), sys.argv[2]
for g in json.loads((shelf / "live.json").read_text(encoding="utf-8"))["games"]:
    if asked not in (g["id"], "--all"):
        continue
    for v in [g] if asked == "--all" else [g, *g.get("was", [])]:
        try:
            page = str(json.loads((shelf / v["id"] / v["version"] / "build" / "build.json").read_text(encoding="utf-8")).get("page"))
        except (OSError, ValueError):
            page = ""
        at = re.match(r"(https?://.+/)assets/", page)
        print(v["id"], v["version"], at.group(1) if at else "-")
' "${SHELF}" "$1"
}

# "<version> <where its page takes its files, or ->" of the live version of $1.
live() {
  local version from
  read -r _ version from <<< "$(versions "$1" | head -1)"
  [ -n "${version}" ] || { echo "ERROR: $1 is not on the shelf" >&2; return 1; }
  echo "${version} ${from}"
}

# Version $2 of $1, whole, in ${WORK}/$1: of its files only those travel that no build in the cache has.
fetch() {
  local id="$1" version="$2" at="${WORK}/$1" kept near=()
  mkdir -p "${at}/build"
  there cat "${SHELF}/${id}/${version}/version.json" > "${at}/version.json"
  while read -r kept; do near+=("${kept}"); done < <(ls -dt "${CACHE}/${id}-"*/ 2>/dev/null || true)
  node "${MJS}" gather "${at}/version.json" "${at}/build" ${near[@]+"${near[@]}"} > "${at}/missing"
  if [ -s "${at}/missing" ]; then
    echo "   ${id} ${version}: $(wc -l < "${at}/missing" | tr -d ' ') of its files come from the host"
    there tar -C "${SHELF}/${id}/${version}/build" -czf - -T - < "${at}/missing" | tar -C "${at}/build" -xzf -
    node "${MJS}" gather "${at}/version.json" "${at}/build" > "${at}/missing"
    [ ! -s "${at}/missing" ] || { echo "ERROR: ${id} ${version} did not come whole: $(head -1 "${at}/missing")" >&2; return 1; }
  fi
}

pack() {
  local id="$1" version from
  read -r version from <<< "$(live "${id}")"
  [ -n "${version}" ] || return 1
  fetch "${id}" "${version}"
  mkdir -p "${OUT}"
  node "${MJS}" pack "${WORK}/${id}/build" "${OUT}/${id}" --keep "${ELSEWHERE_KEEP:-20}"
}

put_in() {
  local id="$1" address="${2%/}/" began="${SECONDS}" version from second begun copy base
  read -r version from <<< "$(live "${id}")"
  [ -n "${version}" ] || return 1
  if [ "${from}" = "${address}" ]; then echo "   ${id} ${version} takes its files from ${address} already"; return 0; fi
  [ "${from}" = - ] || { echo "ERROR: ${id} takes its files from ${from}: take that out first" >&2; return 1; }
  fetch "${id}" "${version}"
  mkdir -p "${OUT}"
  node "${MJS}" prove "${WORK}/${id}/build" "${address}" --known "${OUT}/${id}.proved.json"
  node "${MJS}" page "${WORK}/${id}/build" "${address}" "${WORK}/${id}/build"
  # Its row is the live one's but for the version, which is named by what it holds.
  python3 -c '
import json, sys
row = json.load(open(sys.argv[1], encoding="utf-8"))["row"]
pin = {k: row.get(k) for k in ("id", "commit", "note", "news", "date")}
pin["art"] = (row.get("art") or {}).get("folder")
json.dump(pin, open(sys.argv[2], "w", encoding="utf-8"))
' "${WORK}/${id}/version.json" "${WORK}/${id}/pin.json"
  read -r second _ <<< "$(python3 "${HERE}/published.py" describe "${WORK}/${id}/build" "${WORK}/${id}/pin.json" "${WORK}/${id}")"
  [ -n "${second}" ] || return 1
  begun="$(step begin "${SHELF}" "${id}" "${second}")"
  copy="-"
  if [ "${begun}" != have ]; then
    read -r _ copy base <<< "${begun}"
    # shellcheck disable=SC2046
    rsync -rLz --checksum --exclude=/pin.json --exclude=/missing ${HOST:+-e "${SSH}"} $([ "${base}" = - ] || echo "--link-dest=${base}/") \
      "${WORK}/${id}/" "${HOST:+${HOST}:}${copy}/"
  fi
  # Another publish may have come meanwhile: its page is not this one's.
  if [ "$(live "${id}")" != "${version} -" ]; then
    echo "ERROR: ${id} was published while this was on its way: nothing was switched. Pack, send and take that one in." >&2
    return 1
  fi
  if [ "${HYPERDRAFT_YARD_DICTIONARIES:-on}" != off ]; then
    there python3 - "${SHELF}" "${id}" "${second}" "${copy}" < "${HERE}/differences.py" 2>&1 | sed 's/^/   /' || echo "   WARNING: no differences (above)"
  fi
  step take "${SHELF}" "${id}" "${second}" "${copy}" "${REMOTE_DIR}/roguelike/_runlog/service.json"
  echo "   live: ${id} ${second}, whose files come from ${address}"
  if [ "${SITE}" != none ]; then python3 "${HERE}/published.py" prove "${SITE}" "${WORK}/${id}" | sed 's/^/   proved: /'; fi
  echo "   ${id} took $((SECONDS - began)) s"
}

take_out() {
  local id="$1" version from first
  read -r version from <<< "$(live "${id}")"
  [ -n "${version}" ] || return 1
  if [ "${from}" = - ]; then echo "   ${id} ${version} takes everything from the site already"; return 0; fi
  # The newest before it whose page names no other place, which is of the same build: the page before the last `in`.
  first="$(versions "${id}" | awk 'NR > 1 && $3 == "-" { print $2; exit }')"
  if [ -z "${first}" ] || [ "${first%-*}" != "${version%-*}" ]; then
    echo "ERROR: no version of ${id} at ${version%-*} is left whose page takes everything from the site: publish it anew (publish.sh ${id})" >&2
    return 1
  fi
  step take "${SHELF}" "${id}" "${first}" - "${REMOTE_DIR}/roguelike/_runlog/service.json"
  echo "   live: ${id} ${first}, all of it from the site"
  if [ "${SITE}" != none ]; then python3 "${HERE}/published.py" shown "${SITE}" "${id}" "${first}"; fi
}

STEP="${1:-}"
[ $# -eq 0 ] || shift
case "${STEP}" in
  live)
    [ $# -eq 0 ] || usage
    versions --all | awk '{ printf "%-14s %s  %s\n", $1, $2, $3 == "-" ? "all from the site" : $3 }' ;;
  pack)
    [ $# -ge 1 ] || usage
    for ID in "$@"; do pack "${ID}"; done ;;
  "in")
    [ $# -eq 2 ] || usage
    [[ "$2" =~ ^https?://[A-Za-z0-9.:-]+(/[A-Za-z0-9._/-]*)?$ ]] || { echo "ERROR: $2 is no address of a place (https://<project>/)" >&2; exit 2; }
    put_in "$@" ;;
  out)
    [ $# -eq 1 ] || usage
    take_out "$1" ;;
  *) usage ;;
esac

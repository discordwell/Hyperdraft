#!/bin/bash
# Copies the site's recorded runs from the run log service's volume to this machine (docs/yard/site/DESIGN.md 6):
#
#   scripts/roguelike/fetch-runs.sh [DIR]                       from the production host
#   scripts/roguelike/fetch-runs.sh --local [DIR]               from the compose project on this machine
#   scripts/roguelike/fetch-runs.sh --from-archive FILE [DIR]   from an archive already fetched
#
# DIR defaults to $YARD_HOSTED_RUNS, else ~/.yard/hosted-runs (outside any checkout: the repository is public). The
# host and its folder are deploy.sh's own (its SSH_HOST= and REMOTE_DIR= lines, which DEPLOY_SSH_HOST and
# DEPLOY_REMOTE_PATH override as for a deploy), so no host is written anywhere else. YARD_SITE_PROJECT names the compose
# project (default hyperdraft; scripts/roguelike/local-site.sh uses yard-site-test).
#
# One archive of runlogs/, builds.jsonl and today.json comes over. It is refused whole if any entry is anything else.
# A run is copied in when it is new, or when the copy here is the start of it (it grew); a host copy that differs
# otherwise is kept beside as <run>.jsonl.host and named. Nothing here is deleted. Then: read them with
#   cd yard && pnpm yard runs --from DIR/runlogs
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
MODE=host
ARCHIVE_IN=""
case "${1:-}" in
  --local) MODE=local; shift ;;
  --from-archive) MODE=archive; ARCHIVE_IN="${2:?--from-archive takes a file}"; shift 2 ;;
esac
DIR="${1:-${YARD_HOSTED_RUNS:-${HOME}/.yard/hosted-runs}}"
PROJECT="${YARD_SITE_PROJECT:-hyperdraft}"
CAP="${RUNLOG_MAX_BYTES:-2147483648}"
WORK="$(mktemp -d)"
trap 'rm -rf "${WORK}"' EXIT
ARCHIVE="${WORK}/runs.tgz"
PACK="docker compose -f docker-compose.prod.yml -p ${PROJECT} exec -T runlog sh -c 'cd /app/runs && tar -czf - \$(ls -d runlogs builds.jsonl today.json 2>/dev/null)'"

case "${MODE}" in
  local) (cd "${ROOT}" && eval "${PACK}") > "${ARCHIVE}" ;;
  archive) cp "${ARCHIVE_IN}" "${ARCHIVE}" ;;
  host)
    eval "$(grep -E '^(SSH_HOST|REMOTE_DIR)=' "${ROOT}/deploy.sh")"
    ssh -o BatchMode=yes "${SSH_HOST}" "cd ${REMOTE_DIR} && ${PACK}" > "${ARCHIVE}"
    ;;
esac

# Every entry must be one of the service's own files, a regular file (or the runlogs folder itself). A run file is named
# by any id the service takes (@yard/protocol ID_PATTERN: 8 to 64 letters, digits or dashes), not only a browser's
# r-<uuid>: one forged chunk under another id once made every fetch refuse the whole archive (site2 check, 2026-12-08).
BAD="$(tar -tvzf "${ARCHIVE}" | awk '{ type = substr($1, 1, 1); name = $NF; print type " " name }' \
  | grep -vE '^d runlogs/?$|^- runlogs/[A-Za-z0-9-]{8,64}\.jsonl$|^- builds\.jsonl$|^- today\.json$' || true)"
if [ -n "${BAD}" ]; then
  echo "ERROR: the archive holds something other than the run store's files; nothing was copied:" >&2
  printf '  %s\n' "${BAD}" >&2
  exit 1
fi
mkdir -p "${WORK}/x"
tar -xzf "${ARCHIVE}" -C "${WORK}/x"
chmod -R u+rwX "${WORK}/x"

mkdir -p "${DIR}/runlogs"
NEW=0; GREW=0; SAME=0; DIFFER=""; FETCHED=0; HOST_BYTES=0
for f in "${WORK}/x/runlogs"/*.jsonl; do
  [ -e "${f}" ] || continue
  FETCHED=$((FETCHED + 1))
  size="$(wc -c < "${f}" | tr -d ' ')"
  HOST_BYTES=$((HOST_BYTES + size))
  name="$(basename "${f}")"
  here="${DIR}/runlogs/${name}"
  if [ ! -e "${here}" ]; then
    cp "${f}" "${here}"; NEW=$((NEW + 1))
  elif cmp -s "${f}" "${here}"; then
    SAME=$((SAME + 1))
  elif held="$(wc -c < "${here}" | tr -d ' ')" && [ "${held}" -lt "${size}" ] && head -c "${held}" "${f}" | cmp -s - "${here}"; then
    cp "${f}" "${here}"; GREW=$((GREW + 1))
  else
    cp "${f}" "${here}.host"; DIFFER="${DIFFER} ${name}"
  fi
done
for f in builds.jsonl today.json; do
  [ -f "${WORK}/x/${f}" ] && cp "${WORK}/x/${f}" "${DIR}/${f}"
done

TOTAL="$(find "${DIR}/runlogs" -name '*.jsonl' | wc -l | tr -d ' ')"
echo "fetched ${FETCHED} runs: ${NEW} new, ${GREW} grown, ${SAME} unchanged; ${TOTAL} runs in ${DIR}/runlogs"
if [ -n "${DIFFER}" ]; then
  echo "WARN: the host's copy differs from the one here, kept beside as <run>.jsonl.host:${DIFFER}"
fi
USE=$((HOST_BYTES * 100 / CAP))
echo "the host's run store: ${HOST_BYTES} bytes, ${USE}% of its cap (${CAP})"
if [ "${USE}" -ge 75 ]; then
  echo "WARN: the host's run store is past 75% of its cap; at the cap new runs are refused (raise RUNLOG_MAX_BYTES or move old runs off)"
fi
if [ -f "${DIR}/today.json" ]; then
  echo "today on the host: $(cat "${DIR}/today.json")"
fi
echo "read them: cd yard && pnpm yard runs --from ${DIR}/runlogs"

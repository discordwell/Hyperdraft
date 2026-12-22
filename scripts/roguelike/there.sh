# Sourced by publish.sh and first-switch.sh: where the published folder is, and how a command runs there.
#
# The host and its folder are deploy.sh's own (its SSH_HOST=, REMOTE_DIR= and SITE_NAME= lines, which DEPLOY_SSH_HOST
# and DEPLOY_REMOTE_PATH override as for a deploy), so no host is written anywhere else. PUBLISH_TO names another
# folder, host:/folder or one on this machine (the tests, local-site.sh). Sets ROOT, HERE, REMOTE_DIR, SHELF, SITE,
# WORK (a scratch folder, removed at the end), and HOST and SSH, empty on this machine.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HERE="${ROOT}/scripts/roguelike"
eval "$(grep -E '^(SSH_HOST|REMOTE_DIR|SITE_NAME)=' "${ROOT}/deploy.sh")"
SITE="${PUBLISH_SITE:-https://${SITE_NAME}}"
TO="${PUBLISH_TO:-${SSH_HOST}:${REMOTE_DIR}/storage/roguelike}"
if [[ "${TO}" =~ ^([^/:]+):(/.*)$ ]]; then
  HOST="${BASH_REMATCH[1]}"
  SHELF="${BASH_REMATCH[2]}"
else
  HOST=""
  case "${TO}" in /*) SHELF="${TO}" ;; *) SHELF="${PWD}/${TO}" ;; esac
fi

WORK="$(mktemp -d "${TMPDIR:-/tmp}/yard-publish.XXXXXX")"
# One ssh connection for the whole run. Its socket's path must be short, which TMPDIR's on a Mac is not.
PIPE="$(mktemp -d /tmp/yp.XXXXXX)"
SSH=""
[ -z "${HOST}" ] || SSH="ssh -o BatchMode=yes -o ConnectTimeout=10 -o ControlMaster=auto -o ControlPath=${PIPE}/c -o ControlPersist=60"
trap '[ -z "${HOST}" ] || ${SSH} -O exit "${HOST}" >/dev/null 2>&1 || true; rm -rf "${WORK}" "${PIPE}"' EXIT

# A command on the machine that holds the published folder. The arguments are ids, versions and paths of our own.
there() { if [ -n "${HOST}" ]; then ${SSH} "${HOST}" "$(printf '%q ' "$@")"; else "$@"; fi; }
# One of published.py's steps there. The file goes along, so the host's copy of it is never an older one.
step() { there python3 - "$@" < "${HERE}/published.py"; }

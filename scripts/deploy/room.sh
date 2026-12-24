#!/usr/bin/env bash
# How much room is left on the disks the site lives on, and where that is short, what takes it. It deletes nothing.
#
#   cd /opt/hyperdraft && bash scripts/deploy/room.sh
#
# Below 2 GB the run log store refuses every run (507, which fails a deploy's last check: 2026-12-24) and the card
# games keep no positions, only moves. compose-up.sh ends with it, and deploy.sh says it again after a failed check.
#
# Settings (environment): ROOM_SHORT_GB (what counts as short, default 10), DOCKER.
set -uo pipefail
SHORT="${ROOM_SHORT_GB:-10}"
DOCKER="${DOCKER:-docker}"
DOCKER_DIR="${DOCKER_DIR:-/var/lib/docker}"

# At most SECONDS for one question, on Linux and on a Mac: a slow disk or a daemon that does not answer holds up no deploy.
within() { perl -e 'alarm shift; exec @ARGV or exit 127' "$@" 2>/dev/null; }

gb() { df -Pk "$1" 2>/dev/null | awk 'NR == 2 { print int($4 / 1048576) }'; }

here="$(gb .)" docker_has="$(gb "${DOCKER_DIR}")"
echo "  Room: ${here:-?} GB free where the site lies, ${docker_has:-?} GB where docker keeps its images."
[ "${here:-0}" -lt "${SHORT}" ] || [ "${docker_has:-${SHORT}}" -lt "${SHORT}" ] || exit 0
echo "  That is short (under ${SHORT} GB). What takes it:"
within 30 "${DOCKER}" system df | sed 's/^/    /'
within 60 "${DOCKER}" system df -v --format '{{range .Volumes}}{{.Size}} volume {{.Name}}{{"\n"}}{{end}}' | sort -rh | head -5 | sed 's/^/    /'
for d in storage/roguelike art-runs assets/card_art frontend/public/scp-art; do [ -d "$d" ] && within 40 du -sh "$d" | sed 's/^/    /'; done
exit 0

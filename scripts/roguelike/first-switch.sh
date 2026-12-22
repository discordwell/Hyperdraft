#!/bin/bash
# The one switch of the site from roguelikes in its image to roguelikes in the published folder. Run it once, from this
# machine, before the first deploy that carries src/server/shelf.py; that deploy refuses to start without it.
#
#   scripts/roguelike/first-switch.sh           fill the published folder from the running site; restarts nothing
#   ./deploy.sh                                 the new server, which reads the folder
#   scripts/roguelike/publish.sh --live         what is live now; from here on publish.sh <id> is the way
#
#   scripts/roguelike/first-switch.sh --undo    the images from before run again, with the games they held
#
# Every game goes over as the running container holds it, byte for byte and in the shelf's order, so the switch itself
# changes no game. Run again it takes only what changed, which is what to do when somebody deployed the old way in
# between. Nothing outside the site's own folder, images and containers is read or written. Which host: there.sh.
set -euo pipefail
. "$(dirname "$0")/there.sh"
CONTAINERS="hyperdraft-hyperdraft-1 hyperdraft-runlog-1"

if [ "${1:-}" = "--undo" ]; then
  for C in ${CONTAINERS}; do
    IMAGE="$(there docker inspect -f '{{.Config.Image}}' "${C}")"
    there docker tag "${IMAGE%%:*}:before-shelf" "${IMAGE%%:*}:latest"
  done
  there docker compose --project-directory "${REMOTE_DIR}" -f "${REMOTE_DIR}/docker-compose.prod.yml" -p hyperdraft up -d --no-build
  there sh -c 'for _ in $(seq 1 60); do curl -fsS -o /dev/null http://127.0.0.1:8030/api/health 2>/dev/null && exit 0; sleep 1; done; echo "ERROR: the site does not answer after 60 s" >&2; exit 1'
  echo "The images from before the switch run again, each game as it was then. What was published since stays in ${SHELF}."
  exit 0
fi
[ $# -eq 0 ] || { sed -n '5,9p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }

echo ">> [1/4] What the host needs"
there python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' || { echo "ERROR: the host needs python3, 3.9 or later" >&2; exit 1; }
there rsync --version > /dev/null || { echo "ERROR: the host needs rsync" >&2; exit 1; }
there docker exec hyperdraft-hyperdraft-1 true || { echo "ERROR: the site's container does not run, so its games cannot be read" >&2; exit 1; }
if ! there docker exec hyperdraft-hyperdraft-1 test -f /app/roguelike/games.json; then
  echo "The running site holds no roguelikes in its image: it was switched already."
  step state "${SHELF}"
  exit 0
fi

echo ">> [2/4] The published folder"
there sh -c "mkdir -p '${SHELF}' 2>/dev/null && [ -w '${SHELF}' ] || { sudo mkdir -p '${SHELF}' && sudo chown \"\$(id -un):\$(id -gn)\" '${SHELF}'; }"
there mkdir -p "${SHELF}/.incoming"
there df -h "${SHELF}" | sed 's/^/  /'

echo ">> [3/4] The games of the running site"
there rm -rf "${SHELF}/.incoming/from-image"
there docker cp hyperdraft-hyperdraft-1:/app/roguelike "${SHELF}/.incoming/from-image"
step adopt "${SHELF}" "${SHELF}/.incoming/from-image"
there rm -rf "${SHELF}/.incoming/from-image"
step state "${SHELF}" | sed 's/^/  /'
step ready "${SHELF}" "${PUBLISH_LOCAL_SITE:-http://127.0.0.1:8030}" > /dev/null

echo ">> [4/4] The images that run now, kept as before-shelf for --undo"
for C in ${CONTAINERS}; do
  IMAGE="$(there docker inspect -f '{{.Config.Image}}' "${C}")"
  there docker tag "$(there docker inspect -f '{{.Image}}' "${C}")" "${IMAGE%%:*}:before-shelf"
done

echo "Every game the site shows is in the published folder. Next: ./deploy.sh"

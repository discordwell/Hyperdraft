#!/bin/bash
# heavy.sh COMMAND...   At most three heavy things at a time on this machine (a browser, a build, a run of tests, a count of matches): waits for a
# place, first come, first served, then runs the command. The place is free when the command has ended, however it ended; a server it leaves
# running does not keep it. Inside a heavy thing it takes no second place.
#   HEAVY=2        other than three places
#   HEAVY_LONG=1   for a count of whole matches: it never takes the last place, so that what is short always finds one
[ $# -gt 0 ] || { sed -n '2,6s/^# //p' "$0"; exit 2; }
[ -z "${HEAVY_IN:-}" ] || exec "$@"
export HEAVY_IN=1
at=${TMPDIR:-/tmp}/heavy-$UID places=${HEAVY:-3}
mkdir -p "$at"
if [ -n "${HEAVY_LONG:-}" ]; then [ "$places" -gt 1 ] && places=$((places - 1)); else exec 8> "$at/queue"; flock 8; fi
while :; do
  for i in $(seq "$places" -1 1); do
    exec 9> "$at/$i"
    if flock -n 9; then exec 8>&-; "$@" 9>&-; exit $?; fi
  done
  sleep 1
done

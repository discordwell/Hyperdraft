#!/bin/bash
# round.sh "<size seed deck foe>"...: build there, restart my server there, then those matches, three at a time
cd ~/wt/pokemon
F="$HOME/coordinator/bin/far -w 3"; rm -f /tmp/pkm/play-*-*.log
$F bash -c 'cd frontend && npx tsc --noEmit -p . && npx vite build 2>&1 | tail -1' || exit 1
$F bash -c 'pkill -f "[u]vicorn src.server.main:socket_app --host 127.0.0.1 --port 8281"; sleep 1; echo stopped'
$F -k serve 8281; sleep 6
$F bash -c 'curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8281/api/table/games' 
i=0
for a in "$@"; do set -- $a; i=$((i+1))
 (timeout 900 $F env SLOW=${SLOW:-} node /tmp/pkmp/play.mjs pokemon $1 8281 120 $2 $3 $4 > /tmp/pkm/play-$i-$1.log 2>&1) & [ $((i%3)) = 0 ] && wait
done; wait; echo all done

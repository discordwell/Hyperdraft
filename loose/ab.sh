#!/bin/bash
# ab.sh game...  : old (door, 8871) and new (server-look-2, 8872) turn and turn about
. ~/venv/bin/activate
for x in "door 8871" "server-look-2 8872"; do read w p <<< "$x"; curl -sfm3 -o /dev/null http://127.0.0.1:$p/api/table/games || (cd ~/wt/$w; mkdir -p /tmp/ab-$w; HYPERDRAFT_TABLE_DIR=/tmp/ab-$w setsid nohup uvicorn src.server.main:socket_app --host 127.0.0.1 --port $p --log-level warning > /tmp/ab-$w.log 2>&1 &); done
for i in $(seq 40); do curl -sfm3 -o /dev/null http://127.0.0.1:8871/api/table/games && curl -sfm3 -o /dev/null http://127.0.0.1:8872/api/table/games && break; sleep 1; done
for r in ${R:-1 2}; do for g in "$@"; do for x in "old 8871" "new 8872"; do read n p <<< "$x"; echo "$n $(cd ~/lab && timeout 60 node ~/tools/fps.mjs $p $g 2>&1 | tail -1 | cut -c1-420)"; done; done; done

#!/bin/bash
# the same Pokemon match (seed 7, desk) on the page from before ends-13 (9315) and on the one after it (9314), in one place of `heavy`
. ~/venv/bin/activate; export PATH=$LEAD/bin:$PATH HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures
O=~/lab/ends13/control; mkdir -p $O/shots
one() { # name folder port
  cd "$2" || return; (cd frontend && npx vite build 2>&1 | tail -1)
  HYPERDRAFT_TABLE_DIR=/tmp/hd-table-$3 setsid uvicorn src.server.main:socket_app --host 127.0.0.1 --port "$3" --log-level warning > /tmp/ends13-control-$3.log 2>&1 9>&- &
  for i in $(seq 90); do curl -sfm3 -o /dev/null http://127.0.0.1:$3/api/table/games && break; sleep 1; done
  cd $O; WHY=1 timeout 900 node ~/tools/play.mjs pokemon desk $3 60 7 > $O/$1.said 2>&1; pkill -f "[p]ort $3( |\$)"
  echo "$1:"; grep -E "press alone|second touch|\"moves\"|\"turns\"" $O/$1.said; }
one before ~/lab/ends13/before 9315
one after ~/wt/mend2-pokemon 9314

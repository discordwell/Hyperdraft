#!/bin/bash
# serve.sh NAME   that tree served on the worker at 8271 (my own server there is stopped first, by its pid file)
. /tmp/sdepths/lib.sh; n=$1
$SSH $H "[ -f $L/server.pid ] && kill \$(cat $L/server.pid) 2>/dev/null; sleep 2; . ~/venv/bin/activate; cd $L/c-$n; export HYPERDRAFT_GUEST_THINKERS=2 HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8271; setsid nohup uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8271 --log-level warning > $L/out/serve.log 2>&1 < /dev/null & echo \$! > $L/server.pid; for i in $(seq 40); do sleep 1; curl -s -o /dev/null http://127.0.0.1:8271/api/table && { echo up after $i s; break; }; done; tail -2 $L/out/serve.log"

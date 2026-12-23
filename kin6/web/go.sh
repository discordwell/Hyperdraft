#!/bin/bash
# go.sh: starts the server on this machine, or restarts it
P=${1:-8397}; pkill -f "[k]in5/web/app.py $P"; sleep 1; setsid nohup bash /tmp/kin6/web/serve.sh $P > /tmp/kin6-serve.log 2>&1 < /dev/null &
for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:$P/api/table/games && { echo up; exit 0; }; sleep 1; done; tail -5 /tmp/kin6-serve.log

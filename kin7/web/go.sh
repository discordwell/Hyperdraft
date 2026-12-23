#!/bin/bash
# go.sh: starts the server on this machine, or restarts it
P=${1:-8411}; pkill -f "[k]in7/web/app.py $P"; sleep 1; setsid nohup bash /tmp/kin7/web/serve.sh $P > /tmp/kin7-serve.log 2>&1 < /dev/null &
for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:$P/api/table/games && { echo up; exit 0; }; sleep 1; done; tail -5 /tmp/kin7-serve.log

#!/bin/bash
# restart.sh <tree> <data>
pkill -f "uvicorn.*8178"; while pgrep -f "uvicorn.*8178" >/dev/null; do sleep 0.3; done
(setsid /tmp/look-keep-scratch/serve.sh $1 $2 &)
for i in $(seq 60); do curl -s -m2 localhost:8178/api/health >/dev/null && exit 0; sleep 0.5; done; exit 1

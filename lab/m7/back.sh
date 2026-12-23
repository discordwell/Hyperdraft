#!/bin/bash
# back.sh <copy of the table's folder> : my test server (7498) again, from that state
kill $(cat /tmp/m7-server.pid); sleep 1.5
d=/tmp/hd-table-m7-$(date +%s); cp -r "$1" $d
cd ~/wt/mend2-draft; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=$d PYTHONPATH=~/lab/m7:.
setsid nohup python -m uvicorn laidall:socket_app --port 7498 --log-level warning > /tmp/m7-server.log 2>&1 < /dev/null &
for i in $(seq 1 60); do sleep .5; p=$(ss -ltnp | grep 127.0.0.1:7498 | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2); [ -n "$p" ] && break; done; echo $p > /tmp/m7-server.pid; echo "$d $p"

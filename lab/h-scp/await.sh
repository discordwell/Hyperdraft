#!/bin/bash
# await.sh   until a new point is there or the players have ended, nine minutes at most
end=$((SECONDS + 420))
until [ -e ~/hands/scp.done ] || python3 ~/wt/h-scp/scripts/table/hands/list.py scp --new | grep -qE '^[DWP][0-9]+ ' || [ $SECONDS -gt $end ]; do sleep 60; done
python3 ~/wt/h-scp/scripts/table/hands/list.py scp --new | cut -c1-1200
ls ~/hands/scp.done 2>&1 | tail -1
for p in desk wiki phone; do tail -1 ~/hands/scp-$p.lead/log.jsonl | grep -oE '"at":"[^"]*"|"n":[0-9]+' | tr '\n' ' '; done; date -u +%H:%M

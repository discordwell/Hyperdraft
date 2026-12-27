#!/bin/bash
# again.sh: over there, the scene server anew (Python has changed)
pkill -f "[p]ort 8717( |\$)"; sleep 1
setsid nohup timeout 5h bash ~/lab/clankers17/scenes.sh 8717 > /tmp/clk17-serve.log 2>&1 < /dev/null &
for i in $(seq 20); do sleep 1; curl -sm2 -o /dev/null http://127.0.0.1:8717/api/table/games && echo up $i && break; done

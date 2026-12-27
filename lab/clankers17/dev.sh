#!/bin/bash
# dev.sh: over there, the scene server on 8717 and vite's own server on 3717 (what far sends is on the page at once)
pkill -f "[p]ort 8717( |\$)"; pkill -f "[p]ort 3717( |\$)"; sleep 1
setsid nohup timeout 5h bash ~/lab/clankers17/scenes.sh 8717 > /tmp/clk17-serve.log 2>&1 < /dev/null 9>&- &
cd ~/wt/clankers/frontend; VITE_BACKEND_TARGET=http://127.0.0.1:8717 setsid nohup timeout 5h npx vite --host 127.0.0.1 --port 3717 --strictPort > /tmp/clk17-vite.log 2>&1 < /dev/null 9>&- &
sleep 9; tail -n3 /tmp/clk17-serve.log; tail -n3 /tmp/clk17-vite.log; curl -sm5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8717/api/table/games

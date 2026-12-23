#!/bin/bash
# run on the machine: the page's dev server (8742) and the replayer (8743) before the backend (8741)
cd /tmp/pk4; pkill -f '[r]eplay.mjs 8743'; setsid nohup node replay.mjs 8743 8741 > replay.log 2>&1 < /dev/null &
curl -sfm2 -o /dev/null http://127.0.0.1:8742/ || (cd ~/wt/mend2-pokemon/frontend; export VITE_BACKEND_TARGET=http://127.0.0.1:8743; setsid nohup npx vite --host 127.0.0.1 --port 8742 --strictPort > /tmp/pk4/vite.log 2>&1 < /dev/null &)
sleep 5; tail -3 /tmp/pk4/vite.log; cat /tmp/pk4/replay.log

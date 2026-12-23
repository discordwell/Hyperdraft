#!/bin/bash
# here: backend 8751, page's dev server 8752, replayer 8753
cd ~/wt/mend2-pokemon; (setsid nohup $LEAD/bin/serve 8751 > /tmp/pk7/back.log 2>&1 < /dev/null &)
cd /tmp/pk7; (setsid nohup node replay.mjs 8753 8751 > replay.log 2>&1 < /dev/null &)
cd ~/wt/mend2-pokemon/frontend; export VITE_BACKEND_TARGET=http://127.0.0.1:8753; (setsid nohup npx vite --host 127.0.0.1 --port 8752 --strictPort > /tmp/pk7/vite.log 2>&1 < /dev/null &)
sleep 9; tail -3 /tmp/pk7/*.log

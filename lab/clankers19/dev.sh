#!/bin/bash
# dev.sh: over there, the scene server on 8719 and vite's own server on 3719 (what far sends is on the page at once)
[ "$(hostname)" = "$(cat ~/lab/clankers19/worker.name)" ] || { echo 'only on the worker'; exit 1; }
for p in 8719 $([ "$1" = py ] || echo 3719); do pid=$(ss -ltnp | sed -n "s/.*:$p .*pid=\([0-9]*\).*/\1/p" | head -1); [ -n "$pid" ] && kill $pid; done; sleep 1
setsid nohup timeout 6h bash ~/lab/clankers19/scenes.sh 8719 > /tmp/clk19-serve.log 2>&1 < /dev/null 9>&- &
[ "$1" = py ] || { cd ~/wt/clankers/frontend; VITE_BACKEND_TARGET=http://127.0.0.1:8719 setsid nohup timeout 6h npx vite --host 127.0.0.1 --port 3719 --strictPort > /tmp/clk19-vite.log 2>&1 < /dev/null 9>&- & }
for i in $(seq 40); do sleep 1; curl -sm2 -o /dev/null http://127.0.0.1:8719/api/table/games && echo up $i && break; done; tail -n3 /tmp/clk19-serve.log /tmp/clk19-vite.log

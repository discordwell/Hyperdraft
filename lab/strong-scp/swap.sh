#!/bin/bash
# swap.sh TREE   (on the machine) my series and my server stop, the server of TREE starts on 8272
for p in $(pgrep -f "ai_series.py scp --deck .* --at http://127.0.0.1:8272"); do kill $p; done
for p in $(pgrep -f "uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8272"); do case "$(readlink /proc/$p/cwd)" in /tmp/strong-scp/*) kill $p;; esac; done
sleep 3; pgrep -af "claude -p Take the seat" | cut -c1-100
setsid nohup bash ~/lab/strong-scp/live.sh $1 8272 > $1.log 2>&1 < /dev/null &
sleep 14; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8272/
for p in $(pgrep -f "uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8272"); do echo $p $(readlink /proc/$p/cwd); done

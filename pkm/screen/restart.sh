#!/bin/bash
pid=$(ss -ltnp 2>/dev/null | grep '127.0.0.1:8281 ' | grep -o 'pid=[0-9]*' | cut -d= -f2 | head -1)
[ -n "$pid" ] && kill $pid && while kill -0 $pid 2>/dev/null; do sleep 0.3; done
cd ~/wt/pokemon
(nohup nice -n 5 $LEAD/bin/serve 8281 > /tmp/pkm/serve.log 2>&1 &)
for i in $(seq 60); do c=$(curl -s -m5 -o /dev/null -w '%{http_code}' http://127.0.0.1:8281/api/table/games); [ "$c" = 200 ] && break; sleep 2; done; echo "server $c"

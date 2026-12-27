#!/bin/bash
# my own server on 8420, started anew
pid=$(ss -ltnp | grep ':8420 ' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
[ -n "$pid" ] && kill "$pid" && sleep 2
cd ~/wt/h-pokemon
setsid nohup $LEAD/bin/serve 8420 > ~/lab/h-pokemon/serve.log 2>&1 &
for i in $(seq 40); do curl -s -o /dev/null http://127.0.0.1:8420/draft/pokemon && break; sleep 0.5; done
echo up

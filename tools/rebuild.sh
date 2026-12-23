#!/bin/bash
# rebuild.sh NAME: builds ~/w/foes and serves it on 47953 in place of my last page server.
cd ~/w/${TREE:-foes}/yard && npx tsc --noEmit -p games/mothlight/client | head; pnpm client:build --game mothlight > /tmp/b.txt 2>&1 || tail -20 /tmp/b.txt
rm -rf ~/dist-$1; cp -r packages/shell/dist/mothlight ~/dist-$1
p=$(ss -ltnp | grep ":47953 " | grep -o "pid=[0-9]*" | cut -d= -f2 | head -1); [ -n "$p" ] && kill $p; sleep 1
cd ~; FRESH=1 SHOTS=~/moth-tools/shots STATES=~/moth-tools/states setsid nohup node ~/moth-tools/server.mjs 47953 ~/dist-$1 47954 > /tmp/srv.log 2>&1 < /dev/null &
sleep 4; echo served $1

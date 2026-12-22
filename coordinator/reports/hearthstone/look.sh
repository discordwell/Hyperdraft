#!/bin/bash
# look.sh PORT [moves] : build the client, serve, play a match at both sizes, pictures into $LEAD/reports/hearthstone/shots
cd ~/wt/hearthstone/frontend && npx tsc --noEmit -p . && npx vite build > /tmp/hs-build.txt 2>&1 || { tail -20 /tmp/hs-build.txt; exit 1; }
cd ~/wt/hearthstone; $LEAD/bin/serve $1 > /tmp/hs-serve-$1.txt 2>&1 & s=$!
for i in $(seq 60); do curl -s -o /dev/null http://127.0.0.1:$1/api/table && break; sleep 1; done
cd $LEAD/reports/hearthstone
timeout 400 node ./play.mjs hearthstone desk $1 ${2:-40} 7 Hunter Mage
timeout 400 node ./play.mjs hearthstone phone $1 ${2:-40} 8 Shaman Warrior
kill $s

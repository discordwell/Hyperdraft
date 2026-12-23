#!/bin/sh
# up.sh PORT DIST SITEPORT: (re)starts the browser driver on PORT for the build in DIST. YARD picks the checkout, SHOTS the picture folder.
P=${1:-47871}; T=~/moth-tools
pkill -f "moth-tools/server.mjs $P"; sleep 1; cd $T; setsid nohup node $T/server.mjs $P $2 $3 > $T/server-$P.log 2>&1 &
sleep 4; cat ~/moth-tools/server-${1:-47871}.log
